import { supabase } from './supabase';
import type { LearnerContext } from '../data/course-planner';
import { validPlan, validRoles } from '../../supabase/functions/generate-career-plan/contract';

async function request(mode: 'roles' | 'plan', profile: LearnerContext) {
  const { role, location, goal, resumeText, extraContext, targetRole, hours } = profile;
  const { data, error } = await supabase.functions.invoke('generate-career-plan', {
    body: { mode, learner: {
      role, location, goal, resumeText: resumeText.slice(0, 9000), extraContext,
      ...(mode === 'plan' ? { selectedRole: targetRole.trim(), hours } : {}),
    } },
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

