import { supabase } from './supabase';
import type { LearnerContext, LearningPlan } from '../data/course-planner';

export type SuggestedRole = {
  title: string;
  whyItFits: string;
  whatTheyDo: string;
  skillsToBuild: string[];
  portfolioProject: string;
  marketNote: string;
};

export type AiCareerPlan = {
  suggestedRoles: SuggestedRole[];
  recommendedRole: string;
  plan: LearningPlan & { destinationRole: string };
};

// This invokes Supabase, which holds the OpenAI key. No AI key is ever present
// in the app bundle or sent to Vercel.
export async function generateAiCareerPlan(
  learner: LearnerContext & { location?: string; selectedRole?: string },
): Promise<AiCareerPlan> {
  const { data, error } = await supabase.functions.invoke('generate-career-plan', {
    body: { learner },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data as AiCareerPlan;
}

