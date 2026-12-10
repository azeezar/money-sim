import { ITEMS } from '../components/wardrobe';
import type { State } from '../state/types';

const fans = new Set<() => void>();
/** Mascots on screen listen for this and celebrate. */
export const onCheer = (f: () => void) => (fans.add(f), () => void fans.delete(f));
export const celebrate = (): void => fans.forEach((f) => f());

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 365];

/** Did this change earn a mascot celebration? A streak milestone, the saving goal reached, a wardrobe unlock or new item, or a new saved outfit. */
export function cheerFor(a: State, b: State): boolean {
  if (b.streak > a.streak && STREAK_MILESTONES.includes(b.streak)) return true;
  const t = b.goal.target;
  if (t > 0 && a.goal.saved < t && b.goal.saved >= t) return true;
  if (ITEMS.some((i) => !i.stars && !i.badge && i.xp > a.xp && i.xp <= b.xp)) return true;
  return b.owned.length > a.owned.length || b.outfits.length > a.outfits.length;
}
