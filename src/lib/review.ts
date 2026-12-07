import { findLesson, type Step } from '../data/lessons';
import type { Miss, State } from '../state/types';
import { dayKey } from './format';
import { planCtx } from './plan';

/** The lesson id of the "practise your mistakes" session. It is built from the save, not the curriculum. */
export const REVIEW_ID = 'review';
export const missKey = (lessonId: string, q: string): string => `${lessonId}|${q}`;

/** Days until a missed question comes back: 1 day after the mistake, then 3, then 7 after each right answer. */
export const GAPS = [1, 3, 7];

/** Day key `n` days from today. */
export const inDays = (n: number): string => dayKey(-n);

/** Wrong (in a lesson or a review): back to the start, due tomorrow. */
export const missed = (k: string): Miss => ({ k, due: inDays(GAPS[0]), stage: 0 });

/** Right in a review: book the next gap, or null when all three are passed and it is learned. */
export function passed(m: Miss): Miss | null {
  const stage = m.stage + 1;
  return stage >= GAPS.length ? null : { k: m.k, due: inDays(GAPS[stage]), stage };
}

export const isDue = (m: Miss, today = dayKey()): boolean => m.due <= today;

/**
 * The missed questions due today or earlier, oldest first, as lesson steps.
 * `stale` lists keys whose question no longer exists (My plan questions change with the user's numbers).
 */
export function reviewSteps(s: State, max = 8): { steps: (Step & { key: string })[]; stale: string[] } {
  const ctx = planCtx(s);
  const steps: (Step & { key: string })[] = [];
  const stale: string[] = [];
  for (const { k: key, due } of s.missed) {
    const cut = key.indexOf('|');
    const q = key.slice(cut + 1);
    const st = findLesson(key.slice(0, cut))?.lesson.steps(ctx).find((x) => (x.k === 'mc' || x.k === 'tf') && x.q === q);
    if (!st) stale.push(key);
    else if (due <= dayKey() && steps.length < max) steps.push({ ...st, key });
  }
  return { steps, stale };
}
