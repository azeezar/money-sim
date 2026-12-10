import { shuffle } from '../lib/format';
import type { ScamCard } from '../data/scams';

export const ROUND = 8;
/** Right answers needed for the bonus stars. */
export const GOOD_SCORE = 6;
/** How far a card must be dragged (px) to count as a swipe. */
export const SWIPE_PX = 80;

/** A round: `n` cards in random order, always with at least two safe ones so "scam" every time doesn't win. */
export function deal(cards: ScamCard[], n = ROUND, mix: <T>(xs: T[]) => T[] = shuffle): ScamCard[] {
  const safe = mix(cards.filter((c) => !c.scam)).slice(0, 2);
  const rest = mix(cards.filter((c) => !safe.includes(c))).slice(0, n - safe.length);
  return mix([...safe, ...rest]);
}

/** A drag of `dx` pixels: left is "scam", right is "safe", too short is nothing. */
export const swipeChoice = (dx: number): 'scam' | 'safe' | null => (dx <= -SWIPE_PX ? 'scam' : dx >= SWIPE_PX ? 'safe' : null);
export const isRight = (c: ScamCard, choice: 'scam' | 'safe'): boolean => c.scam === (choice === 'scam');
