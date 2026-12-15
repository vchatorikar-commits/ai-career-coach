import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { lessons } from '../data/curriculum';
import { buildLearningPlan, type LearningPlan } from '../data/course-planner';
import { useAuth } from './auth';

type Profile = { name: string; role: string; goal: string; hours: string; resumeText: string; extraContext: string };
type CoachContextValue = { profile: Profile; updateProfile: (next: Partial<Profile>) => void; plan: LearningPlan; completedLessons: string[]; completeLesson: (id: string) => void; completedCheckpoints: string[]; completeCheckpoint: (id: string) => void; isLessonUnlocked: (id: string) => boolean; assessmentDone: boolean; finishAssessment: () => Promise<void> };
const CoachContext = createContext<CoachContextValue | undefined>(undefined);
const defaultProfile: Profile = { name: '', role: '', goal: 'Grow in my current role', hours: '4–6 hours / week', resumeText: '', extraContext: '' };

export function CoachProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [completedCheckpoints, setCompletedCheckpoints] = useState<string[]>([]);
  const [assessmentDone, setAssessmentDone] = useState(false);
  useEffect(() => {
    if (!user) { setProfile(defaultProfile); setAssessmentDone(false); return; }
    supabase.from('profiles').select('full_name, job_title, weekly_learning_hours, career_context, onboarding_completed').eq('id', user.id).maybeSingle().then(({ data }) => {
      if (!data) return;
      const context = (data.career_context ?? {}) as { goal?: string; resumeText?: string; extraContext?: string };
      setProfile({ name: data.full_name ?? '', role: data.job_title ?? '', goal: context.goal ?? defaultProfile.goal, hours: data.weekly_learning_hours ? `${data.weekly_learning_hours} hours / week` : defaultProfile.hours, resumeText: context.resumeText ?? '', extraContext: context.extraContext ?? '' });
      setAssessmentDone(data.onboarding_completed ?? false);
    });
  }, [user]);
  const finishAssessment = async () => {
    if (!user) throw new Error('Please sign in before saving your career path.');
    const weeklyHours = Number.parseFloat(profile.hours) || null;
    const { error: profileError } = await supabase.from('profiles').update({ full_name: profile.name.trim(), job_title: profile.role.trim(), weekly_learning_hours: weeklyHours, career_context: { goal: profile.goal, resumeText: profile.resumeText.trim(), extraContext: profile.extraContext.trim() }, onboarding_completed: true }).eq('id', user.id);
    if (profileError) throw profileError;
    const { data: existingGoal, error: goalLookupError } = await supabase.from('career_goals').select('id').eq('user_id', user.id).eq('is_active', true).limit(1).maybeSingle();
    if (goalLookupError) throw goalLookupError;
    const goalChange = { title: profile.goal, target_role: profile.goal === 'Move into an AI role' ? 'AI-focused role' : null, motivation: `Current role: ${profile.role.trim() || 'Not provided'}`, is_active: true };
    const { error: goalError } = existingGoal ? await supabase.from('career_goals').update(goalChange).eq('id', existingGoal.id) : await supabase.from('career_goals').insert({ ...goalChange, user_id: user.id });
    if (goalError) throw goalError;
    setAssessmentDone(true);
  };
  const value = useMemo(() => ({
    profile,
    updateProfile: (next: Partial<Profile>) => setProfile(current => ({ ...current, ...next })),
    plan: buildLearningPlan(profile),
    completedLessons,
    completeLesson: (id: string) => setCompletedLessons(current => current.includes(id) ? current : [...current, id]),
    completedCheckpoints,
    completeCheckpoint: (id: string) => setCompletedCheckpoints(current => current.includes(id) ? current : [...current, id]),
    isLessonUnlocked: (id: string) => {
      const lessonIndex = lessons.findIndex(lesson => lesson.id === id);
      return lessonIndex <= 0 || completedLessons.includes(lessons[lessonIndex - 1].id);
    },
    assessmentDone,
    finishAssessment,
  }), [profile, completedLessons, completedCheckpoints, assessmentDone, user]);
  return <CoachContext.Provider value={value}>{children}</CoachContext.Provider>;
}

export function useCoach() {
  const context = useContext(CoachContext);
  if (!context) throw new Error('useCoach must be used inside CoachProvider');
  return context;
}
