import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { validPlan } from '../../supabase/functions/generate-career-plan/contract';
import { supabase } from '../lib/supabase';
import { lessons } from '../data/curriculum';
import { buildLearningPlan, type LearningPlan } from '../data/course-planner';
import { useAuth } from './auth';

type Profile = { name: string; role: string; location: string; goal: string; targetRole: string; hours: string; resumeText: string; extraContext: string };
type CoachContextValue = { profile: Profile; plan: LearningPlan; completedLessons: string[]; completedCheckpoints: string[]; completeCheckpoint: (id: string) => Promise<void>; isLessonUnlocked: (id: string) => boolean; assessmentDone: boolean; finishAssessment: (profile: Profile, plan: LearningPlan) => Promise<void> };
const CoachContext = createContext<CoachContextValue | undefined>(undefined);
const defaultProfile: Profile = { name: '', role: '', location: '', goal: 'Grow in my current role', targetRole: '', hours: '4–6 hours / week', resumeText: '', extraContext: '' };
type LessonProgress = { checkpoints: string[]; lessons: string[] };
const emptyProgress: LessonProgress = { checkpoints: [], lessons: [] };

export function CoachProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <ActivityIndicator />;
  return <Account key={user?.id ?? 'guest'} userId={user?.id}>{children}</Account>;
}

function Account({ children, userId }: { children: ReactNode; userId?: string }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [context, setContext] = useState<Record<string, unknown>>({});
  const [progress, setProgress] = useState(emptyProgress);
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
        setContext(saved);
        setProfile({
          name: data.full_name ?? '', role: data.job_title ?? '', location: data.location ?? '',
          goal: saved.goal ?? defaultProfile.goal, targetRole: saved.targetRole ?? '',
          hours: saved.hours ?? ({2:'2–3 hours / week', 4:'4–6 hours / week', 7:'7+ hours / week'} as Record<number,string>)[data.weekly_learning_hours] ?? defaultProfile.hours,
          resumeText: saved.resumeText ?? '', extraContext: saved.extraContext ?? '',
        });
        setProgress(saved.lessonProgress ?? emptyProgress);
        setAssessmentDone(!!data.onboarding_completed);
        setStatus('ready');
      });
    return () => { active = false; };
  }, [userId, status]);

  if (status === 'loading') return <ActivityIndicator />;
  if (status === 'error') return <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}>
    <Text onPress={() => setStatus('loading')}>We couldn’t load your profile. Tap to try again.</Text>
  </View>;

  const completeCheckpoint = async (id: string) => {
    if (!userId) throw new Error('Sign in first.');
    const checkpoints = Array.from(new Set([...progress.checkpoints, id]));
    const next = { checkpoints, lessons: lessons.filter(l =>
      checkpoints.includes(l.id + ':human') && checkpoints.includes(l.id + ':tool')
    ).map(l => l.id) };
    const updated = { ...context, lessonProgress: next };
    const { error } = await supabase.from('profiles').update({ career_context: updated }).eq('id', userId).select('id').single();
    if (error) throw error;
    setContext(updated);
    setProgress(next);
  };

  const finishAssessment = async (profile: Profile, plan: LearningPlan) => {
    if (!userId) throw new Error('Please sign in before saving your career path.');
    const weeklyHours = Number.parseFloat(profile.hours) || null;
    const careerContext = { ...context, goal: profile.goal, targetRole: profile.targetRole.trim(),
      hours: profile.hours, resumeText: profile.resumeText.trim(), extraContext: profile.extraContext.trim(),
      lessonProgress: progress, plan };
    const { data: existingGoal, error: goalLookupError } = await supabase.from('career_goals').select('id').eq('user_id', userId).eq('is_active', true).limit(1).maybeSingle();
    if (goalLookupError) throw goalLookupError;
    const goalChange = { title: profile.goal, target_role: profile.targetRole.trim(), motivation: `Current role: ${profile.role.trim() || 'Not provided'}`, is_active: true };
    const { error: goalError } = existingGoal ? await supabase.from('career_goals').update(goalChange).eq('id', existingGoal.id) : await supabase.from('career_goals').insert({ ...goalChange, user_id: userId });
    if (goalError) throw goalError;
    const { error } = await supabase.from('profiles').update({
      full_name: profile.name.trim(), job_title: profile.role.trim(), location: profile.location.trim() || null,
      weekly_learning_hours: weeklyHours, career_context: careerContext, onboarding_completed: true,
    }).eq('id', userId).select('id').single();
    if (error) throw error;
    setProfile(profile);
    setContext(careerContext);
    setAssessmentDone(true);
  };
  const value: CoachContextValue = {
    profile,
    plan: validPlan(context.plan, profile.targetRole) ? context.plan : buildLearningPlan(profile),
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
