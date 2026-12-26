export type LearnerContext = {
  name: string;
  role: string;
  location: string;
  goal: string;
  targetRole: string;
  hours: string;
  resumeText: string;
  extraContext: string;
};

export type PlanWeek = { week: number; title: string; outcome: string };
export type LearningPlan = { title: string; destinationRole: string; outcome: string; rationale: string; weeks: PlanWeek[] };

export function buildLearningPlan(learner: LearnerContext): LearningPlan {
  const role = learner.role.trim() || 'your current role';
  const destinationRole = learner.targetRole.trim() || (learner.goal === 'Move into an AI role' ? 'Junior AI Operations Analyst' : learner.goal === 'Build AI for my business' ? 'AI Workflow Consultant' : `AI-Enabled ${role}`);
  const switcher = learner.goal === 'Move into an AI role';
  const business = learner.goal === 'Build AI for my business';
  const title = `Your path to ${destinationRole}`;
  const outcome = switcher ? 'One real project you made with AI, and a short story to tell in job talks.' : business ? 'One safe way to use AI in your business, from start to finish.' : 'One job at work that AI helps you do faster, with real numbers to show.';
  const focus = switcher ? 'career change' : business ? 'business impact' : 'your current work';
  const notes = learner.extraContext.trim() ? ' Your notes were included when choosing the examples and project.' : '';
  return {
    title,
    destinationRole,
    outcome,
    rationale: `This plan starts with the experience you already have in ${role}. It builds toward ${destinationRole} through real work, not theory, with a focus on ${focus}.${notes}`,
    weeks: [
      { week: 1, title: 'Find one job for AI', outcome: 'Pick one small job that AI can help with.' },
      { week: 2, title: 'You check, AI helps', outcome: 'Decide what AI does and what you check.' },
      { week: 3, title: 'Tell AI what you want', outcome: 'Write one clear ask you can use again.' },
      { week: 4, title: 'Did AI really help?', outcome: 'Count the time before and after AI.' },
      { week: 5, title: 'Fix one small thing', outcome: 'Find one problem and fix it.' },
      { week: 6, title: 'Put the steps together', outcome: 'Put all your steps on one page.' },
      { week: 7, title: 'Tell people why', outcome: 'Write what you check and why.' },
      { week: 8, title: 'Share your story', outcome: 'Tell your story: before, what you did, after.' },
    ],
  };
}
