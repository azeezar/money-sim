import { BY_SYM, priceAt } from './market';
import type { Account, MascotId, State } from '../state/types';

/**
 * How many separate holdings a fund is treated as, because one fund already spreads across many companies.
 * A whole-market index fund counts most; a narrow sector fund less. A single share counts as one.
 */
export function breadth(sym: string): number {
  const i = BY_SYM[sym];
  if (i?.kind !== 'fund') return 1;
  return i.sector === 'Index fund' ? 10 : i.sector === 'Bonds' ? 5 : 3;
}

/**
 * Spread score, 0 to 100, for the long-term portfolio (cash left out).
 * Each holding's share of the value is split across its breadth, then the "effective number of holdings" is
 * 1 ÷ the sum of the squared shares. Score = 100 × (1 − 1 ÷ that number): one share scores 0, two equal shares 50,
 * ten equal shares 90. Profit plays no part.
 */
export function spreadScore(a: Account, now: number): number {
  const parts = Object.entries(a.positions).map(([sym, p]) => ({ v: p.qty * priceAt(sym, now), n: breadth(sym) }));
  const total = parts.reduce((x, p) => x + p.v, 0);
  if (!(total > 0)) return 0;
  const hhi = parts.reduce((x, p) => x + p.n * (p.v / total / p.n) ** 2, 0);
  return Math.round(100 * (1 - hhi));
}

export interface Player {
  name: string;
  mascot: MascotId;
  lessons: number;
  spread: number;
  you?: true;
}

/** Points for the ranking: 10 for each lesson completed, plus the spread score. */
export const points = (p: Player): number => p.lessons * 10 + p.spread;

/** Made-up players for the demo. They never change and are always labelled as samples on screen. */
export const SAMPLES: Player[] = [
  { name: 'Asha', mascot: 'panda', lessons: 24, spread: 88 },
  { name: 'Tom', mascot: 'robot', lessons: 30, spread: 41 },
  { name: 'Mei', mascot: 'frog', lessons: 17, spread: 92 },
  { name: 'Kwame', mascot: 'fox', lessons: 12, spread: 75 },
  { name: 'Sophie', mascot: 'cat', lessons: 9, spread: 60 },
  { name: 'Leo', mascot: 'penguin', lessons: 6, spread: 0 },
  { name: 'Priya', mascot: 'robot', lessons: 4, spread: 50 },
  { name: 'Finn', mascot: 'fox', lessons: 2, spread: 20 },
];

export function you(s: State, now: number): Player {
  return { name: 'You', mascot: s.mascot, lessons: Object.keys(s.done).length, spread: spreadScore(s.portfolio, now), you: true };
}

/** Highest points first; ties go to more lessons, then alphabetical. */
export function ranked(players: Player[]): Player[] {
  return [...players].sort((a, b) => points(b) - points(a) || b.lessons - a.lessons || a.name.localeCompare(b.name));
}
