import type { Budget, BudgetCat, Txn } from '../state/types';

/** Starter categories. Weights sum to 1 and split whatever is left after the savings target. */
const STARTER: [string, string, 'need' | 'want', number][] = [
  ['rent', 'Housing', 'need', 0.3],
  ['bills', 'Bills', 'need', 0.1],
  ['food', 'Food', 'need', 0.15],
  ['travel', 'Transport', 'need', 0.1],
  ['out', 'Eating out', 'want', 0.08],
  ['subs', 'Subscriptions', 'want', 0.05],
  ['fun', 'Fun', 'want', 0.12],
  ['shop', 'Shopping', 'want', 0.1],
];

export function makeCats(income: number, monthly: number): BudgetCat[] {
  const avail = Math.max(0, income - monthly);
  return STARTER.map(([id, name, kind, w]) => ({ id, name, kind, planned: Math.round(avail * w) }));
}

export const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

export const spentIn = (txns: Txn[], catId: string): number =>
  sum(txns.filter((t) => t.cat === catId).map((t) => t.amount));

export interface BudgetSummary {
  /** Spent so far this month. */
  spent: number;
  /** What the plan lets you spend after setting the savings target aside. */
  available: number;
  /** Planned spending across all categories. */
  plannedTotal: number;
  /** available - spent. Negative means the savings goal is at risk. */
  left: number;
  /** income - spent: what you would bank if the month ended now. */
  saved: number;
  /** available - plannedTotal. Negative means the plan itself overspends. */
  planGap: number;
  onTrack: boolean;
}

export function summarise(b: Budget, target: number): BudgetSummary {
  const spent = sum(b.txns.map((t) => t.amount));
  const available = b.income - target;
  const plannedTotal = sum(b.cats.map((c) => c.planned));
  const left = available - spent;
  return { spent, available, plannedTotal, left, saved: b.income - spent, planGap: available - plannedTotal, onTrack: left >= 0 };
}

/**
 * Re-split a plan to fit income minus the savings target. The untouched starter set goes back to its
 * recommended weights; a customised set keeps its own proportions (or splits evenly when nothing is planned yet).
 */
export function replan(cats: BudgetCat[], income: number, monthly: number): BudgetCat[] {
  const starter = cats.length === STARTER.length && cats.every((c, i) => c.id === STARTER[i][0]);
  if (starter || !cats.length) return makeCats(income, monthly);
  const avail = Math.max(0, income - monthly);
  const total = sum(cats.map((c) => c.planned));
  return cats.map((c) => ({ ...c, planned: Math.round(total > 0 ? (c.planned / total) * avail : avail / cats.length) }));
}

export interface Insights {
  /** Share of income (0 to 1) spent on needs and wants so far, and left over as savings. */
  needs: number;
  wants: number;
  saving: number;
  /** The category with the most spent this month, if any. */
  top: { name: string; spent: number } | null;
  /** Months of planned essentials the pot would cover. Null when no essentials are planned. */
  cushion: number | null;
}

/** The 50/30/20 guide: half of income on needs, 30% on wants, 20% saved. */
export const GUIDE = { needs: 0.5, wants: 0.3, saving: 0.2 };

export function insights(b: Budget, pot: number): Insights {
  const by = (kind: 'need' | 'want') => sum(b.cats.filter((c) => c.kind === kind).map((c) => spentIn(b.txns, c.id)));
  const inc = b.income > 0 ? b.income : 0;
  const share = (n: number) => (inc ? n / inc : 0);
  const needs = by('need');
  const wants = by('want');
  const top = b.cats.map((c) => ({ name: c.name, spent: spentIn(b.txns, c.id) })).sort((x, y) => y.spent - x.spent)[0];
  const essentials = sum(b.cats.filter((c) => c.kind === 'need').map((c) => c.planned));
  return {
    needs: share(needs),
    wants: share(wants),
    saving: Math.max(0, share(inc - needs - wants)),
    top: top && top.spent > 0 ? top : null,
    cushion: essentials > 0 ? pot / essentials : null,
  };
}

export interface Afford {
  /** Left to spend this month before and after buying it. */
  leftNow: number;
  leftAfter: number;
  /** What the category still has planned after buying it. */
  catLeft: number;
  kind: 'need' | 'want';
  /** The part that would come out of this month's saving. */
  fromSaving: number;
  /** Weeks later the goal would be reached; null when nothing is being saved each month. */
  delayWeeks: number | null;
}

/** "Can I afford it?": what a purchase does to this month and to the savings goal, at the current saving rate. */
export function afford(b: Budget, monthly: number, goal: { target: number; saved: number }, price: number, catId: string): Afford {
  const { left } = summarise(b, monthly);
  const cat = b.cats.find((c) => c.id === catId) ?? b.cats[0];
  const fromSaving = Math.min(price, Math.max(0, price - Math.max(0, left)));
  const goalLeft = Math.max(0, goal.target - goal.saved);
  const delayWeeks = fromSaving === 0 || goalLeft === 0 ? 0 : monthly > 0 ? Math.ceil(fromSaving / ((monthly * 12) / 52)) : null;
  return { leftNow: left, leftAfter: left - price, catLeft: (cat?.planned ?? 0) - spentIn(b.txns, cat?.id ?? '') - price, kind: cat?.kind ?? 'want', fromSaving, delayWeeks };
}
