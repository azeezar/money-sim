import { FORMS, LEGACY_TOPICS, type Form, type Path, type Topic } from '../data/knowledge';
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

/** "How much do you know about investing?" at sign-up: "new" (or no answer) is Starter, "some" or "good" is Confident. */
export const pathFromQuiz = (know: string | undefined): Path => (!know || know === 'new' ? 'starter' : 'confident');

/** The check's path. The second check always follows the first, so the two scores stay comparable. Results from before paths existed count as Confident, the closest match. */
export const checkPath = (s: State): Path => (s.checks.pre ? (s.checks.pre.path ?? 'confident') : pathFromQuiz(s.quiz.know));

/** The second check uses the other form, so nobody sees the same questions twice. */
export const formFor = (s: State, which: 'pre' | 'post'): Form => (which === 'pre' ? 'A' : s.checks.pre?.form === 'A' ? 'B' : 'A');

/** The topic of each question a result answered. */
export const topicsOf = (r: { path?: Path; form: Form }): Topic[] => (r.path ? FORMS[r.path][r.form].map((q) => q.topic) : LEGACY_TOPICS);

/** `answers[i]` is the chosen option's index in the form's own order, where 0 is correct (NOT_SURE and anything else is wrong). */
export function score(r: { path?: Path; form: Form }, answers: number[]): { total: number; byTopic: Partial<Record<Topic, [number, number]>> } {
  const byTopic: Partial<Record<Topic, [number, number]>> = {};
  let total = 0;
  topicsOf(r).forEach((topic, i) => {
    const t = (byTopic[topic] ??= [0, 0]);
    t[1]++;
    if (answers[i] === 0) (t[0]++, total++);
  });
  return { total, byTopic };
}

export function makeResult(s: State, path: Path, form: Form, answers: number[], confidence: number): CheckResult {
  return { path, form, answers, score: score({ path, form }, answers).total, confidence, at: new Date().toISOString(), lessons: lessonsDone(s) };
}

/** The path for lessons: the user's own choice, else the sign-up answer. Never changes the check's path. */
export const lessonPath = (s: State): Path => s.learnPath ?? pathFromQuiz(s.quiz.know);

/** A very high Starter score or a very low Confident one suggests the other path for lessons. */
export const HIGH = 9;
export const LOW = 3;
export function switchOffer(s: State, r: CheckResult): Path | null {
  const now = lessonPath(s);
  if (r.path === 'starter' && r.score >= HIGH && now === 'starter') return 'confident';
  if (r.path === 'confident' && r.score <= LOW && now === 'confident') return 'starter';
  return null;
}

/** Tiers in the order Learn should suggest them: Confident skips past Novice first, Starter begins there. */
export const byPath = <T extends { id: string }>(s: State, tiers: T[]): T[] =>
  lessonPath(s) === 'confident' ? [...tiers.filter((t) => t.id !== 'novice'), ...tiers.filter((t) => t.id === 'novice')] : tiers;
