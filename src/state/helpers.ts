import { dayKey } from '../lib/format';
import { bumpWeek } from '../lib/daily';
import { longFreeze } from '../lib/perks';
import { toast } from '../ui/toast';
import type { State } from './types';

/** All XP counts towards tiers (lifetime) and is also spendable on minigames (wallet). */
export function addXP(s: State, n: number): void {
  s.xp += n;
  s.wallet += n;
  if (n > 0) bumpWeek(s, 'xp', n);
}

/** Call when the user does something worth a streak day. */
export function touchDay(s: State): void {
  const t = dayKey();
  if (s.lastDay === t) return;
  if (s.lastDay === dayKey(1)) s.streak++;
  else if ((s.lastDay === dayKey(2) && s.freezes > 0 && s.streak > 0) || longFreeze(s)) {
    // Exactly one day was missed and a freeze is in hand: spend it and carry on.
    s.freezes--;
    s.streak++;
    toast('❄️ Streak freeze used. Your streak is safe.');
  } else s.streak = 1;
  s.lastDay = t;
  s.active = [...s.active, t].slice(-14);
}
