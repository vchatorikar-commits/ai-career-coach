type Week = { week: number; title: string; outcome: string };
export type Plan = { title: string; destinationRole: string; outcome: string; rationale: string; weeks: Week[] };
export type Suggestion = { title: string; whyItFits: string; whatTheyDo: string; portfolioProject: string };

export type Picture = { emoji: string; text: string };
export type LessonContent = {
  title: string; summary: string; example: string;
  // Lessons saved before picture stories existed have no story or icons.
  story?: Picture[];
  humanSkill: { title: string; principle: string; assignment: string };
  technicalSkill: { tool: string; title: string; steps: string[]; icons?: string[]; assignment: string };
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

export function validLesson(value: unknown): value is LessonContent {
  const l = value as Partial<LessonContent> | null;
  const h = l?.humanSkill;
  const t = l?.technicalSkill;
  return !!l && line(l.title, 160) && line(l.summary) && line(l.example)
    && !!h && line(h.title) && line(h.principle, 1500) && line(h.assignment)
    && !!t && line(t.tool, 160) && line(t.title) && line(t.assignment)
    && Array.isArray(t.steps) && t.steps.length >= 3 && t.steps.length <= 5 && t.steps.every(step => line(step));
}

const emoji = (value: unknown) => line(value, 16) && /[\p{Extended_Pictographic}\u20E3]/u.test(value);

// New lessons must teach with pictures and short sentences.
export function validVisualLesson(value: unknown): value is LessonContent {
  if (!validLesson(value)) return false;
  const { story, humanSkill: h, technicalSkill: t } = value;
  return Array.isArray(story) && story.length >= 3 && story.length <= 4
    && story.every(p => p && emoji(p.emoji) && line(p.text, 140))
    && Array.isArray(t.icons) && t.icons.length === t.steps.length && t.icons.every(emoji)
    && h.principle.length <= 300 && h.assignment.length <= 300 && t.assignment.length <= 300
    && t.steps.every(step => step.length <= 200);
}

export function validReply(value: unknown): value is string {
  return line(value, 2500);
}

export function validFeedback(value: unknown): value is Feedback {
  const f = value as Partial<Feedback> | null;
  return !!f && Number.isInteger(f.score) && f.score! >= 0 && f.score! <= 100
    && line(f.headline, 160) && line(f.strength) && line(f.improve) && line(f.nextStep);
}
