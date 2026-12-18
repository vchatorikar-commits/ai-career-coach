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
  const outcome = switcher ? `A portfolio project and clear story for ${destinationRole} job conversations.` : business ? `One safe, useful AI workflow you can use to begin as an ${destinationRole}.` : `A useful AI workflow and proof of skill for an ${destinationRole} path.`;
  const focus = switcher ? 'career change' : business ? 'business impact' : 'your current work';
  const notes = learner.extraContext.trim() ? ' Your notes were included when choosing the examples and project.' : '';
  return {
    title,
    destinationRole,
    outcome,
    rationale: `This plan starts with the experience you already have in ${role}. It builds toward ${destinationRole} through real work, not theory, with a focus on ${focus}.${notes}`,
    weeks: [
      { week: 1, title: 'Find the right problem', outcome: 'Choose one repeated task where AI could help.' },
      { week: 2, title: 'Plan a safe workflow', outcome: 'Decide what AI does and where you stay in control.' },
      { week: 3, title: 'Write clear instructions', outcome: 'Make a prompt you can reuse for real work.' },
      { week: 4, title: 'Check the result', outcome: 'Measure whether AI saved time or improved quality.' },
      { week: 5, title: 'Improve the workflow', outcome: 'Make the process more reliable and easier to repeat.' },
      { week: 6, title: 'Build one useful system', outcome: 'Create a small end-to-end AI workflow.' },
      { week: 7, title: 'Show your judgment', outcome: 'Document your checks, choices, and results.' },
      { week: 8, title: 'Share your AI value', outcome: 'Finish a portfolio-ready case study or work outcome.' },
    ],
  };
}
