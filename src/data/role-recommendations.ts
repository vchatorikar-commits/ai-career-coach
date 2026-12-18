export type CareerDirection = 'Grow in my current role' | 'Move into an AI role' | 'Build AI for my business';

export type RoleSuggestion = {
  title: string;
  whatTheyDo: string;
  whyItFits: string;
  project: string;
};

type Learner = { role: string; resumeText: string; goal: string };

const contains = (text: string, words: string[]) => words.some(word => text.includes(word));

export function roleSuggestions({ role, resumeText, goal }: Learner): RoleSuggestion[] {
  const background = `${role} ${resumeText}`.toLowerCase();

  if (goal === 'Build AI for my business') {
    return [
      { title: 'AI Workflow Consultant', whatTheyDo: 'Help a small team save time by improving one real work process with AI.', whyItFits: 'You can begin with the work you already understand.', project: 'Create a simple AI workflow for a real business task and explain how it is checked.' },
      { title: 'AI Automation Service Builder', whatTheyDo: 'Build small, useful AI systems for repeated business work.', whyItFits: 'This path focuses on useful results, not complex technology.', project: 'Build a safe first-draft and review process for a common request.' },
      { title: 'AI-Enabled Operations Partner', whatTheyDo: 'Find slow work inside a business and make it clearer, faster, and safer.', whyItFits: 'Good business knowledge is as important as the AI tool.', project: 'Map one process, improve it with AI, and measure the time saved.' },
    ];
  }

  if (goal === 'Move into an AI role') {
    return [
      { title: 'Junior AI Operations Analyst', whatTheyDo: 'Help a team use AI well in everyday work and check that it is reliable.', whyItFits: 'It builds on practical work knowledge and clear thinking.', project: 'Create and test an AI-supported workflow for a real business task.' },
      { title: 'AI Workflow Specialist', whatTheyDo: 'Turn repeated work into clear steps that people and AI can complete together.', whyItFits: 'You do not need to be a software engineer to start this path.', project: 'Document a repeatable AI workflow with a quality-check list.' },
      { title: 'AI Data and Insights Assistant', whatTheyDo: 'Use AI carefully to organise information, find patterns, and prepare useful summaries.', whyItFits: 'This is a realistic step into AI work for many office roles.', project: 'Create a short insights report from a small, safe sample of business data.' },
    ];
  }

  if (contains(background, ['finance', 'account', 'tally', 'bookkeep', 'audit', 'tax', 'invoice'])) {
    return [
      { title: 'AI-Enabled Finance Analyst', whatTheyDo: 'Use AI to prepare, check, and explain finance information while keeping human review in control.', whyItFits: 'Your finance knowledge helps you judge whether an AI result is correct.', project: 'Build a monthly-report helper with checks for totals, exceptions, and plain-English notes.' },
      { title: 'Finance Automation Specialist', whatTheyDo: 'Improve repeated finance work such as invoice checks, report drafts, and follow-up messages.', whyItFits: 'It turns the finance work you already know into safer, faster processes.', project: 'Map one finance process and create an AI-assisted draft-and-review workflow.' },
      { title: 'AI Finance Consultant', whatTheyDo: 'Help finance teams choose useful AI workflows and use them responsibly.', whyItFits: 'This path combines finance experience, process thinking, and practical AI use.', project: 'Create a proposal for one safe AI improvement in a finance team.' },
    ];
  }

  if (contains(background, ['market', 'brand', 'content', 'campaign', 'social media'])) {
    return [
      { title: 'AI-Powered Marketing Specialist', whatTheyDo: 'Use AI to plan, draft, test, and improve marketing work while protecting brand quality.', whyItFits: 'Your marketing judgment tells you what is useful and what needs fixing.', project: 'Build an AI-assisted campaign brief, content plan, and review checklist.' },
      { title: 'Marketing Automation Coordinator', whatTheyDo: 'Make repeated campaign work faster and more consistent with clear AI workflows.', whyItFits: 'It uses your existing campaign and audience knowledge.', project: 'Create a repeatable workflow for campaign summaries and first-draft content.' },
      { title: 'AI Content Operations Specialist', whatTheyDo: 'Help a content team create quality work at scale without losing human review.', whyItFits: 'This is a practical next step for content and marketing backgrounds.', project: 'Design a content workflow with brand rules and a human approval step.' },
    ];
  }

  if (contains(background, ['hr', 'recruit', 'talent', 'people', 'human resources'])) {
    return [
      { title: 'AI-Enabled HR Operations Specialist', whatTheyDo: 'Use AI to improve HR documents, employee support, and repeatable people processes.', whyItFits: 'Your understanding of people and policy remains essential.', project: 'Build a safe first-draft workflow for a common HR question with a review checklist.' },
      { title: 'People Analytics Assistant', whatTheyDo: 'Prepare clear people-data summaries and help teams spot useful patterns carefully.', whyItFits: 'It connects HR knowledge with practical analysis.', project: 'Create a simple, privacy-aware HR insights report from sample data.' },
      { title: 'Talent Process Automation Coordinator', whatTheyDo: 'Improve repeated hiring and onboarding tasks with AI and human checks.', whyItFits: 'It builds on real recruitment or HR process knowledge.', project: 'Map an onboarding workflow and create an AI-assisted first-draft process.' },
    ];
  }

  const currentRole = role.trim() || 'your current field';
  return [
    { title: `AI-Enabled ${currentRole}`, whatTheyDo: 'Use AI to improve real work in their existing field while checking every important result.', whyItFits: 'It starts with the knowledge you already have.', project: 'Improve one repeated work task with AI and show the result.' },
    { title: 'AI Workflow Specialist', whatTheyDo: 'Turn repeated work into clear steps that people and AI can complete together.', whyItFits: 'This is a practical role that suits many backgrounds.', project: 'Create a repeatable AI workflow with a quality-check list.' },
    { title: 'AI Operations Analyst', whatTheyDo: 'Help a team choose, test, and improve useful AI workflows.', whyItFits: 'It values business knowledge, care, and clear thinking.', project: 'Create a short case study showing an AI workflow from problem to result.' },
  ];
}

