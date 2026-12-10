import { gbp } from './format';
import { LESSONS } from '../data/lessons';
import { reviewSteps } from './review';
import { isUnlocked } from './progress';
import { LADDER } from './config';
import { byPath } from './knowledge';
import type { State } from '../state/types';

export interface Forecast {
  remaining: number;
  /** Whole months to reach the goal at this saving, ignoring growth. 0 when reached, null when nothing is being saved. */
  months: number | null;
  /** The month it would be reached. */
  date: Date | null;
}

export function forecast(target: number, saved: number, monthly: number, from = new Date()): Forecast {
  const remaining = Math.max(0, target - saved);
  if (remaining === 0) return { remaining, months: 0, date: from };
  if (!(monthly > 0)) return { remaining, months: null, date: null };
  const months = Math.ceil(remaining / monthly);
  const date = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return { remaining, months, date };
}

export const monthYear = (d: Date): string => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

export type NextStep = { kind: 'lesson'; id: string; label: string } | { kind: 'review'; label: string } | { kind: 'budget'; label: string };

/**
 * The one thing worth doing next: an unfinished My plan lesson, then mistakes due for review,
 * then logging this month's spending, then the next lesson in the curriculum, then closing the month.
 */
/** The smart next step: due reviews first (they fade fastest), then My plan, a budget that isn't set up, the next lesson, then budget upkeep. */
export function nextStep(s: State): NextStep {
  const due = reviewSteps(s).steps.length;
  if (due) return { kind: 'review', label: `Review ${due} ${due === 1 ? 'mistake' : 'mistakes'}` };
  const plan = LESSONS.plan.find((l) => !s.done[l.id]);
  if (plan) return { kind: 'lesson', id: plan.id, label: `My plan: ${plan.title}` };
  if (s.budget.income <= 0) return { kind: 'budget', label: 'Set up My budget' };
  if (!s.budget.txns.length) return { kind: 'budget', label: 'Log this month’s spending' };
  for (const t of byPath(s, LADDER)) {
    if (!isUnlocked(t.id, s.xp)) continue;
    const l = LESSONS[t.id].find((x) => !s.done[x.id]);
    if (l) return { kind: 'lesson', id: l.id, label: `Next lesson: ${l.num ? l.num + ' ' : ''}${l.title}` };
  }
  return { kind: 'budget', label: 'Close this month in My budget' };
}

/** Yearly growth rates for the "what could it become" range. Illustrations, not predictions. */
export const GROWTH = { low: 0.01, mid: 0.04, high: 0.07 } as const;
export const HORIZONS = [5, 10, 20] as const;

/** What `monthly` paid in at the start of each month grows to after `years`, compounding monthly at `rate` a year. */
export function grow(monthly: number, years: number, rate: number): number {
  const n = years * 12;
  const i = rate / 12;
  return i === 0 ? monthly * n : monthly * (((1 + i) ** n - 1) / i) * (1 + i);
}

/** One line about the user's own plan, for the tour. */
export function planLine(s: State, from = new Date()): string {
  const g = s.goal;
  const name = g.name || 'your goal';
  if (g.target <= 0) return 'You have not set a goal yet. Set one in My budget, and My plan will show when you could reach it.';
  if (g.target > 0 && g.saved >= g.target) return `You have already reached ${name}. Set a new goal in My budget.`;
  const f = forecast(g.target, g.saved, s.monthly, from);
  return f.date ? `Saving ${gbp(s.monthly)} a month, you could reach ${name} (${gbp(g.target)}) by ${monthYear(f.date)}.` : `Your goal is ${name} (${gbp(g.target)}). Set a monthly saving in My budget to see a date.`;
}
