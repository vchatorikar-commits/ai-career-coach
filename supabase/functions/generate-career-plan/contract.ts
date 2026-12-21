type Week = { week: number; title: string; outcome: string };
export type Plan = { title: string; destinationRole: string; outcome: string; rationale: string; weeks: Week[] };
export type Suggestion = { title: string; whyItFits: string; whatTheyDo: string; portfolioProject: string };

function line(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= 800 && !/https?:\/\//i.test(value);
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
