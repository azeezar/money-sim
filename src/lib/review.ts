import { findLesson, type Step } from '../data/lessons';
import type { State } from '../state/types';
import { planCtx } from './plan';

/** The lesson id of the "practise your mistakes" session. It is built from the save, not the curriculum. */
export const REVIEW_ID = 'review';
export const missKey = (lessonId: string, q: string): string => `${lessonId}|${q}`;

/**
 * The questions the user got wrong, oldest first, as lesson steps.
 * `stale` lists keys whose question no longer exists (My plan questions change with the user's numbers).
 */
export function reviewSteps(s: State, max = 8): { steps: (Step & { key: string })[]; stale: string[] } {
  const ctx = planCtx(s);
  const steps: (Step & { key: string })[] = [];
  const stale: string[] = [];
  for (const key of s.missed) {
    const cut = key.indexOf('|');
    const q = key.slice(cut + 1);
    const st = findLesson(key.slice(0, cut))?.lesson.steps(ctx).find((x) => (x.k === 'mc' || x.k === 'tf') && x.q === q);
    if (!st) stale.push(key);
    else if (steps.length < max) steps.push({ ...st, key });
  }
  return { steps, stale };
}
