import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { validLesson, validPlan, validVisualLesson, type Feedback, type LessonContent } from '../../supabase/functions/generate-career-plan/contract';
import { supabase } from '../lib/supabase';
import { generateLesson, requestCoachReply, requestFeedback, type LessonTask } from '../lib/ai';
import { lessons as standardLessons, type Lesson } from '../data/curriculum';
import { buildLearningPlan, type LearningPlan } from '../data/course-planner';
import { useAuth } from './auth';

type Profile = { name: string; role: string; location: string; goal: string; targetRole: string; hours: string; resumeText: string; extraContext: string };
type PracticeResult = { answer: string; feedback: Feedback; at: string };
export type ChatMessage = { from: 'me' | 'coach'; text: string };
type CoachContextValue = { profile: Profile; plan: LearningPlan; lessons: Lesson[]; answers: Record<string, string>; practice: Record<string, PracticeResult>; isPersonalised: (id: string) => boolean; personaliseLesson: (id: string) => Promise<void>; askCoach: (id: string, message: string, chat: ChatMessage[]) => Promise<string>; submitPractice: (id: string, answer: string) => Promise<void>; completedLessons: string[]; completedCheckpoints: string[]; completeCheckpoint: (id: string, answer: string) => Promise<void>; isLessonUnlocked: (id: string) => boolean; assessmentDone: boolean; finishAssessment: (profile: Profile, plan: LearningPlan) => Promise<void> };
const CoachContext = createContext<CoachContextValue | undefined>(undefined);
const defaultProfile: Profile = { name: '', role: '', location: '', goal: 'Grow in my current role', targetRole: '', hours: '4–6 hours / week', resumeText: '', extraContext: '' };
type LessonProgress = { checkpoints: string[]; lessons: string[] };
type SavedContext = { lessonProgress?: LessonProgress; plan?: LearningPlan; lessonContent?: Record<string, LessonContent>; answers?: Record<string, string>; practice?: Record<string, PracticeResult>; [key: string]: unknown };
const emptyProgress: LessonProgress = { checkpoints: [], lessons: [] };

export function CoachProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <ActivityIndicator />;
  return <Account key={user?.id ?? 'guest'} userId={user?.id}>{children}</Account>;
}

function Account({ children, userId }: { children: ReactNode; userId?: string }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [context, setContext] = useState<SavedContext>({});
  const latest = useRef<SavedContext>({});
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(new Map<string, Promise<void>>());
  const [assessmentDone, setAssessmentDone] = useState(false);
  const [status, setStatus] = useState(userId ? 'loading' : 'ready');

  useEffect(() => {
    if (!userId || status !== 'loading') return;
    let active = true;
    supabase.from('profiles').select('full_name,job_title,location,weekly_learning_hours,career_context,onboarding_completed')
      .eq('id', userId).single().then(({ data, error }) => {
        if (!active) return;
        if (error || !data) return setStatus('error');
        const saved = data.career_context ?? {};
        latest.current = saved;
        setContext(saved);
        setProfile({
          name: data.full_name ?? '', role: data.job_title ?? '', location: data.location ?? '',
          goal: saved.goal ?? defaultProfile.goal, targetRole: saved.targetRole ?? '',
          hours: saved.hours ?? ({2:'2–3 hours / week', 4:'4–6 hours / week', 7:'7+ hours / week'} as Record<number,string>)[data.weekly_learning_hours] ?? defaultProfile.hours,
          resumeText: saved.resumeText ?? '', extraContext: saved.extraContext ?? '',
        });
        setAssessmentDone(!!data.onboarding_completed);
        setStatus('ready');
      });
    return () => { active = false; };
  }, [userId, status]);

  if (status === 'loading') return <ActivityIndicator />;
  if (status === 'error') return <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}>
    <Text onPress={() => setStatus('loading')}>We couldn’t load your profile. Tap to try again.</Text>
  </View>;

  const save = (change: (current: SavedContext) => Partial<SavedContext>, columns: Record<string, unknown> = {}) => {
    // Saves run one at a time so a slow AI result cannot overwrite newer progress.
    const run = queue.current.then(async () => {
      if (!userId) throw new Error('Sign in first.');
      const updated = { ...latest.current, ...change(latest.current) };
      const { error } = await supabase.from('profiles').update({ ...columns, career_context: updated }).eq('id', userId).select('id').single();
      if (error) throw error;
      latest.current = updated;
      setContext(updated);
    });
    queue.current = run.catch(() => {});
    return run;
  };

  const progress = context.lessonProgress ?? emptyProgress;
  const plan = validPlan(context.plan, profile.targetRole) ? context.plan : buildLearningPlan(profile);
  const lessons: Lesson[] = standardLessons.map((lesson, index) => {
    const content = context.lessonContent?.[lesson.id];
    return validLesson(content) ? { ...lesson, ...content } : { ...lesson, title: plan.weeks[index].title };
  });

  const completeCheckpoint = (id: string, answer: string) => save(current => {
    const checkpoints = Array.from(new Set([...(current.lessonProgress ?? emptyProgress).checkpoints, id]));
    return {
      answers: { ...current.answers, [id]: answer },
      lessonProgress: { checkpoints, lessons: standardLessons.filter(l =>
        checkpoints.includes(l.id + ':human') && checkpoints.includes(l.id + ':tool')
      ).map(l => l.id) },
    };
  });

  const lessonTask = (id: string): LessonTask => {
    const index = standardLessons.findIndex(lesson => lesson.id === id);
    const week = plan.weeks[index];
    return { week: week.week, title: week.title, outcome: week.outcome, projectOutcome: plan.outcome,
      earlierWeeks: plan.weeks.slice(0, index).map(item => item.title) };
  };

  const personaliseLesson = (id: string) => {
    // Reopening a lesson while it is being written must not pay for it twice.
    const running = pending.current.get(id);
    if (running) return running;
    const forPlan = latest.current.plan;
    const run = generateLesson({ ...profile, targetRole: plan.destinationRole }, lessonTask(id)).then(content =>
      save(current => current.plan === forPlan ? { lessonContent: { ...current.lessonContent, [id]: content } } : {})
    ).finally(() => pending.current.delete(id));
    pending.current.set(id, run);
    return run;
  };

  const askCoach = (id: string, message: string, chat: ChatMessage[]) => {
    // The AI keeps no memory, so each question carries the lesson and the last few messages.
    const { title, humanSkill: h, technicalSkill: t } = lessons.find(lesson => lesson.id === id) ?? lessons[0];
    const onScreen = `Lesson on screen: ${title}. Idea: ${h.principle} Task 1: ${h.assignment} Steps: ${t.steps.join(' ')} Task 2: ${t.assignment}`.slice(0, 1400);
    const earlier = chat.slice(-4).map(item => `${item.from === 'coach' ? 'Coach' : 'Learner'}: ${item.text.slice(0, 350)}`).join('\n');
    return requestCoachReply({ ...profile, targetRole: plan.destinationRole },
      { ...lessonTask(id), message: `${onScreen}\n\nEarlier chat:\n${earlier || 'None'}\n\nNew message: ${message.slice(0, 1000)}` });
  };

  const submitPractice = async (id: string, answer: string) => {
    const feedback = await requestFeedback({ ...profile, targetRole: plan.destinationRole }, { ...lessonTask(id), message: answer });
    await save(current => ({ practice: { ...current.practice, [id]: { answer, feedback, at: new Date().toISOString() } } }));
  };

  const finishAssessment = async (profile: Profile, plan: LearningPlan) => {
    if (!userId) throw new Error('Please sign in before saving your career path.');
    const weeklyHours = Number.parseFloat(profile.hours) || null;
    const careerContext = { goal: profile.goal, targetRole: profile.targetRole.trim(),
      hours: profile.hours, resumeText: profile.resumeText.trim(), extraContext: profile.extraContext.trim(),
      plan, lessonContent: {} };
    const { data: existingGoal, error: goalLookupError } = await supabase.from('career_goals').select('id').eq('user_id', userId).eq('is_active', true).limit(1).maybeSingle();
    if (goalLookupError) throw goalLookupError;
    const goalChange = { title: profile.goal, target_role: profile.targetRole.trim(), motivation: `Current role: ${profile.role.trim() || 'Not provided'}`, is_active: true };
    const { error: goalError } = existingGoal ? await supabase.from('career_goals').update(goalChange).eq('id', existingGoal.id) : await supabase.from('career_goals').insert({ ...goalChange, user_id: userId });
    if (goalError) throw goalError;
    await save(() => careerContext, {
      full_name: profile.name.trim(), job_title: profile.role.trim(), location: profile.location.trim() || null,
      weekly_learning_hours: weeklyHours, onboarding_completed: true,
    });
    setProfile(profile);
    setAssessmentDone(true);
  };
  const value: CoachContextValue = {
    profile,
    plan,
    lessons,
    answers: context.answers ?? {},
    practice: context.practice ?? {},
    isPersonalised: id => validVisualLesson(context.lessonContent?.[id]),
    personaliseLesson,
    askCoach,
    submitPractice,
    completedLessons: progress.lessons,
    completedCheckpoints: progress.checkpoints,
    completeCheckpoint,
    isLessonUnlocked: (id: string) => {
      const lessonIndex = lessons.findIndex(lesson => lesson.id === id);
      return lessonIndex <= 0 || progress.lessons.includes(lessons[lessonIndex - 1].id);
    },
    assessmentDone,
    finishAssessment,
  };
  return <CoachContext.Provider value={value}>{children}</CoachContext.Provider>;
}

export function useCoach() {
  const context = useContext(CoachContext);
  if (!context) throw new Error('useCoach must be used inside CoachProvider');
  return context;
}
