import { describe, expect, it } from 'vitest';
import { freshAccount } from '../state/store';
import { breadth, points, ranked, SAMPLES, spreadScore } from './leaderboard';
import { priceAt } from './market';

const T = Date.UTC(2026, 10, 11, 12);
/** An account holding £`v` of each symbol. */
const hold = (v: Record<string, number>) => {
  const a = freshAccount(0);
  for (const [sym, x] of Object.entries(v)) a.positions[sym] = { qty: x / priceAt(sym, T), avg: 1 };
  return a;
};

describe('spread score', () => {
  it('is 0 for nothing or a single share, and rises as money is spread', () => {
    expect(spreadScore(freshAccount(1000), T)).toBe(0);
    expect(spreadScore(hold({ NOVA: 1000 }), T)).toBe(0);
    expect(spreadScore(hold({ NOVA: 500, ORBT: 500 }), T)).toBe(50);
    expect(spreadScore(hold({ NOVA: 900, ORBT: 100 }), T)).toBe(18);
  });
  it('counts a broad fund as many holdings, a sector fund as fewer', () => {
    expect(breadth('WRLD')).toBe(10);
    expect(breadth('BOND')).toBe(5);
    expect(breadth('TECH')).toBe(3);
    expect(breadth('NOVA')).toBe(1);
    expect(spreadScore(hold({ WRLD: 1000 }), T)).toBe(90);
    expect(spreadScore(hold({ TECH: 1000 }), T)).toBe(67);
  });
  it('ignores profit: the same split scores the same whatever was paid', () => {
    const a = hold({ NOVA: 500, ORBT: 500 });
    a.positions.NOVA.avg = 1e6;
    expect(spreadScore(a, T)).toBe(50);
  });
});

describe('ranking', () => {
  it('ranks by 10 points a lesson plus the spread score, ties to more lessons', () => {
    const me = { name: 'You', mascot: 'cat' as const, lessons: 20, spread: 100, you: true as const };
    const out = ranked([...SAMPLES, me]);
    expect(out.slice(0, 3).map((p) => [p.name, points(p)])).toEqual([['Tom', 341], ['Asha', 328], ['You', 300]]);
    const tie = { ...me, lessons: 25, spread: 78 }; // 328, like Asha, with more lessons
    expect(ranked([...SAMPLES, tie]).slice(1, 3).map((p) => p.name)).toEqual(['You', 'Asha']);
  });
});
