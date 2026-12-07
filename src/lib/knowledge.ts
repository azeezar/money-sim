import { FORMS, type Form, type Topic } from '../data/knowledge';
import type { CheckResult, State } from '../state/types';

/** Completed lessons needed after the first check before the second one is offered. */
export const POST_AFTER_LESSONS = 5;

export const lessonsDone = (s: State): number => Object.keys(s.done).length;

/** Which check is due now, or null. The first is due once; the second after 5 more lessons. */
export function checkDue(s: State): 'pre' | 'post' | null {
  if (!s.checks.pre) return 'pre';
  if (!s.checks.post && lessonsDone(s) >= s.checks.pre.lessons + POST_AFTER_LESSONS) return 'post';
  return null;
}

/** The second check uses the other form, so nobody sees the same questions twice. */
export const formFor = (s: State, which: 'pre' | 'post'): Form => (which === 'pre' ? 'A' : s.checks.pre?.form === 'A' ? 'B' : 'A');

/** `answers[i]` is the chosen option's index in the form's own order, where 0 is correct. */
export function score(form: Form, answers: number[]): { total: number; byTopic: Record<Topic, [number, number]> } {
  const byTopic = {} as Record<Topic, [number, number]>;
  let total = 0;
  FORMS[form].forEach((q, i) => {
    const t = (byTopic[q.topic] ??= [0, 0]);
    t[1]++;
    if (answers[i] === 0) (t[0]++, total++);
  });
  return { total, byTopic };
}

export function makeResult(s: State, form: Form, answers: number[], confidence: number): CheckResult {
  return { form, answers, score: score(form, answers).total, confidence, at: new Date().toISOString(), lessons: lessonsDone(s) };
}
