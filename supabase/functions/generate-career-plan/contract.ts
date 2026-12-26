type Week = { week: number; title: string; outcome: string };
export type Plan = { title: string; destinationRole: string; outcome: string; rationale: string; weeks: Week[] };
export type Suggestion = { title: string; whyItFits: string; whatTheyDo: string; portfolioProject: string };

// Pictures the app can draw. The AI must choose from this list.
export const iconNames = ['home', 'food', 'coffee', 'bag', 'book', 'toy', 'plant', 'bike', 'car', 'person', 'people', 'child', 'help', 'talk', 'phone', 'computer', 'email', 'calendar', 'clock', 'list', 'page', 'folder', 'chart', 'growth', 'money', 'shop', 'shopping', 'box', 'truck', 'tools', 'build', 'clean', 'health', 'search', 'write', 'type', 'ai', 'idea', 'question', 'check', 'warning', 'lock', 'heart', 'happy', 'tired', 'star', 'target', 'repeat', 'compare', 'measure', 'share', 'camera', 'music', 'gift', 'look', 'path', 'win', 'practice', 'steps'] as const;
export type IconName = typeof iconNames[number];
export type Picture = { icon: IconName; text: string };
export type LessonStep = { icon: IconName; title: string; how: string; type?: string };
export type LessonContent = {
  title: string;
  why: string;
  story: Picture[];
  idea: string;
  remember: string;
  before: string;
  after: string;
  gains: Picture[];
  learnTask: string;
  learnExample: string;
  tool: string;
  makes: string;
  steps: LessonStep[];
  doTask: string;
};
export type Feedback = { score: number; headline: string; strength: string; improve: string; nextStep: string };

function line(value: unknown, limit = 800): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= limit && !/https?:\/\//i.test(value);
}

export function validRoles(value: unknown): value is Suggestion[] {
  return Array.isArray(value) && [2, 3].includes(value.length)
    && value.every(r => r && line(r.title) && r.title.length <= 160
      && line(r.whyItFits) && line(r.whatTheyDo) && line(r.portfolioProject))
    && new Set(value.map(r => r.title.trim().toLowerCase())).size === value.length;
}

export function validPlan(value: unknown, target: string): value is Plan {
  const p = value as Partial<Plan> | null;
  return !!p && line(p.title) && line(p.outcome) && line(p.rationale)
    && line(p.destinationRole) && p.destinationRole.trim() === target.trim()
    && Array.isArray(p.weeks) && p.weeks.length === 8
    && p.weeks.every((w, i) => w && w.week === i + 1 && line(w.title) && line(w.outcome));
}

function pictures(value: unknown, least: number, most: number): value is Picture[] {
  return Array.isArray(value) && value.length >= least && value.length <= most
    && value.every(p => p && iconNames.includes(p.icon) && line(p.text, 200));
}

export function validLesson(value: unknown): value is LessonContent {
  const l = value as Partial<LessonContent> | null;
  return !!l && line(l.title, 80) && line(l.why, 600) && pictures(l.story, 3, 5) && line(l.idea, 700) && line(l.remember, 160)
    && line(l.before, 300) && line(l.after, 300) && pictures(l.gains, 2, 4)
    && line(l.learnTask, 300) && line(l.learnExample, 300) && line(l.tool, 80) && line(l.makes, 100) && line(l.doTask, 300)
    && Array.isArray(l.steps) && l.steps.length >= 3 && l.steps.length <= 5
    && l.steps.every(s => s && iconNames.includes(s.icon) && line(s.title, 100) && line(s.how, 400) && (!s.type || line(s.type, 400)));
}

const hardWords = /\b(workflows?|optimi[sz]\w*|leverag\w*|prompts?|inputs?|outputs?|stakeholders?|process(es)?|automat\w+|implement\w*|utili[sz]\w*|efficien\w+|repetitive|relevant|criteria|evaluat\w+|identif\w+|enhanc\w+|streamlin\w+|deliverables?|portfolio|evidence|executive|strateg\w+)\b/gi;

// Says what makes a lesson hard to read, or nothing when it is easy enough.
export function hardToRead(lesson: LessonContent): string {
  const { title, why, story, idea, remember, before, after, gains, learnTask, learnExample, makes, steps, doTask } = lesson;
  const all = [title, why, ...story.map(p => p.text), idea, remember, before, after, ...gains.map(p => p.text), learnTask, learnExample, makes, ...steps.flatMap(s => [s.title, s.how]), doTask];
  const words = [...new Set(all.join(' ').toLowerCase().match(hardWords) ?? [])];
  const long = all.flatMap(text => text.split(/[.!?:]+/)).filter(sentence => sentence.trim().split(/\s+/).length > 14);
  return [words.length ? `Hard words used: ${words.join(', ')}.` : '', long.length > 1 ? `Sentences that are too long: ${long.slice(0, 5).map(s => `"${s.trim()}"`).join('; ')}.` : ''].filter(Boolean).join(' ');
}

export function validReply(value: unknown): value is string {
  return line(value, 2500);
}

export function validFeedback(value: unknown): value is Feedback {
  const f = value as Partial<Feedback> | null;
  return !!f && Number.isInteger(f.score) && f.score! >= 0 && f.score! <= 100
    && line(f.headline, 160) && line(f.strength) && line(f.improve) && line(f.nextStep);
}
