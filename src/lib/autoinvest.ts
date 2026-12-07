import { priceAt } from './market';
import { execute, valueOf } from './trading';
import type { State } from '../state/types';

/** A monthly plan: pay `amount` of new virtual money into the portfolio and split it across holdings by percentage. */
export interface Plan {
  amount: number;
  split: { sym: string; pct: number }[];
  /** Day of the month it runs (1 to 28, so every month has it). */
  dom: number;
  /** When it next runs, on the portfolio's clock (ms). */
  next: number;
}

export interface Invest {
  plan: Plan | null;
  /** New money paid in by the plan, on top of the starting balance. */
  paidIn: number;
  /** After each monthly run: total paid in (start included) and the portfolio's value. */
  points: { t: number; paidIn: number; value: number }[];
  /** As things were before the first fast-forward, for "Back to today". */
  saved?: Omit<Invest, 'saved'>;
}

export const freshInvest = (): Invest => ({ plan: null, paidIn: 0, points: [] });

export const PLAN_MIN = 1;
export const PLAN_MAX = 5000;
export const MAX_PICKS = 5;
const MAX_RUNS = 600; // 50 years: a ceiling for a clock jumped far ahead

/** Why a plan cannot be saved, or null when it can. */
export function planError(amount: number, split: Plan['split']): string | null {
  if (!(amount >= PLAN_MIN && amount <= PLAN_MAX)) return `Choose an amount from £${PLAN_MIN} to £${PLAN_MAX.toLocaleString('en-GB')} a month.`;
  if (!split.length) return 'Pick at least one fund or share.';
  if (split.length > MAX_PICKS) return `Pick up to ${MAX_PICKS}.`;
  if (new Set(split.map((x) => x.sym)).size !== split.length) return 'Each fund or share can appear once.';
  if (split.some((x) => !(x.pct > 0) || !Number.isInteger(x.pct))) return 'Each share of the split must be a whole percentage above 0.';
  const total = split.reduce((a, x) => a + x.pct, 0);
  return total === 100 ? null : `The split adds up to ${total}%. It needs to be 100%.`;
}

/** The same time on day `dom` of the following month. */
export function nextMonth(t: number, dom: number): number {
  const d = new Date(t);
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  d.setDate(dom);
  return d.getTime();
}

/**
 * Run every monthly payment that is due by `now` on the portfolio's clock: add the money as cash, buy the split at
 * that day's prices (the portfolio has no fees), then note what has been paid in against the value. Returns the runs made.
 */
export function runPlan(s: State, now: number): number {
  const plan = s.invest.plan;
  if (!plan) return 0;
  const a = s.portfolio;
  let runs = 0;
  while (plan.next <= now && runs < MAX_RUNS) {
    const t = plan.next;
    a.cash += plan.amount;
    s.invest.paidIn += plan.amount;
    for (const { sym, pct } of plan.split) {
      const px = priceAt(sym, t);
      const qty = Math.floor(((plan.amount * pct) / 100 / px) * 1e6) / 1e6;
      if (qty > 0) execute(a, sym, 'buy', qty, px, 0, t, 'Auto-invest');
    }
    s.invest.points.push({ t, paidIn: s.portfolioStart + s.invest.paidIn, value: valueOf(a, t).value });
    plan.next = nextMonth(t, plan.dom);
    runs++;
  }
  if (s.invest.points.length > 240) s.invest.points.splice(0, s.invest.points.length - 240);
  return runs;
}
