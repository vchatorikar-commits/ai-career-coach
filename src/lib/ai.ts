import { supabase } from './supabase';
import type { LearnerContext } from '../data/course-planner';
import { validFeedback, validPlan, validReply, validRoles, validVisualLesson } from '../../supabase/functions/generate-career-plan/contract';

export type LessonTask = { week: number; title: string; outcome: string; projectOutcome: string; earlierWeeks: string[]; message?: string };

async function request(mode: 'roles' | 'plan' | 'lesson' | 'coach' | 'feedback', profile: LearnerContext, task?: LessonTask) {
  const { role, location, goal, resumeText, extraContext, targetRole, hours } = profile;
  const { data, error } = await supabase.functions.invoke('generate-career-plan', {
    body: { mode, learner: {
      role, location, goal, resumeText: resumeText.slice(0, 9000), extraContext,
      ...(mode !== 'roles' ? { selectedRole: targetRole.trim(), hours } : {}),
    }, task },
    timeout: 45000,
  });
  if (error) throw error;
  return data;
}

export async function suggestRoles(profile: LearnerContext) {
  const data = await request('roles', profile);
  const roles: unknown = data?.suggestedRoles;
  if (!validRoles(roles)) throw new Error('Incomplete suggestions');
  return roles.map(({ portfolioProject, ...role }) => ({ ...role, project: portfolioProject }));
}

export async function generateAiCareerPlan(profile: LearnerContext) {
  const data = await request('plan', profile);
  const plan: unknown = data?.plan;
  if (!validPlan(plan, profile.targetRole)) throw new Error('Incomplete plan');
  return plan;
}

export async function generateLesson(profile: LearnerContext, task: LessonTask) {
  const lesson: unknown = (await request('lesson', profile, task))?.lesson;
  if (!validVisualLesson(lesson)) throw new Error('Incomplete lesson');
  return lesson;
}

export async function requestCoachReply(profile: LearnerContext, task: LessonTask) {
  const reply: unknown = (await request('coach', profile, task))?.reply;
  if (!validReply(reply)) throw new Error('Incomplete reply');
  return reply;
}

export async function requestFeedback(profile: LearnerContext, task: LessonTask) {
  const feedback: unknown = (await request('feedback', profile, task))?.feedback;
  if (!validFeedback(feedback)) throw new Error('Incomplete feedback');
  return feedback;
}
