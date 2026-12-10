import { TIPS } from '../data/minute';
import type { State } from '../state/types';
import { summarise } from './budget';
import { dayKey } from './format';

/** Monday's day key for the week containing today. */
export const weekStart = (d = new Date()): string => dayKey((d.getDay() + 6) % 7);

/** Count lessons or XP towards this week's recap, starting afresh each Monday. */
export function bumpWeek(s: State, field: 'lessons' | 'xp', n: number): void {
  const start = weekStart();
  if (s.week?.start !== start) s.week = { start, lessons: 0, xp: 0 };
  s.week[field] += n;
}

export interface Recap {
  lessons: number;
  xp: number;
  streak: number;
  /** Positive: left in this month's plan; negative: over it. Null before a budget is set up. */
  left: number | null;
  tip: string;
}

/** This week's numbers. Nothing personal: no name, goal name or notes, so it is safe to share. */
export function recap(s: State): Recap {
  const w = s.week?.start === weekStart() ? s.week : { lessons: 0, xp: 0 };
  const left = s.budget.income > 0 ? summarise(s.budget, s.monthly).left : null;
  const n = Math.floor(new Date(weekStart() + 'T12:00').getTime() / 6048e5);
  return { lessons: w.lessons, xp: w.xp, streak: s.streak, left, tip: TIPS[n % TIPS.length] };
}

/** Offer to copy the backup code once the app has been used for a week, until it is copied or dismissed. */
export const BACKUP_AFTER_DAYS = 7;
export function backupDue(s: State, today = dayKey()): boolean {
  if (!s.onboarded || !s.since || s.seen.backupTip) return false;
  return (new Date(today + 'T12:00').getTime() - new Date(s.since + 'T12:00').getTime()) / 864e5 >= BACKUP_AFTER_DAYS;
}

/** The lines on the shareable recap image. Counts only: no name, goal, amounts or notes. */
export function recapLines(r: Recap): string[] {
  return [
    `${r.lessons} ${r.lessons === 1 ? 'lesson' : 'lessons'} finished`,
    `${r.xp} XP earned`,
    `${r.streak}-day streak`,
    r.left === null ? 'Budget not set up yet' : r.left >= 0 ? 'Budget on plan' : 'Budget over plan',
  ];
}
