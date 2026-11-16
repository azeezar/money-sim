import { describe, expect, it } from 'vitest';
import type { Budget } from '../state/types';
import { insights, makeCats, replan, spentIn, summarise } from './budget';

describe('starter budget', () => {
  it('splits what is left after saving across the categories', () => {
    const cats = makeCats(2000, 400);
    const total = cats.reduce((a, c) => a + c.planned, 0);
    expect(Math.abs(total - 1600)).toBeLessThanOrEqual(cats.length); // rounding only
    expect(cats.some((c) => c.kind === 'need')).toBe(true);
    expect(cats.some((c) => c.kind === 'want')).toBe(true);
  });
  it('never plans negative money when saving exceeds income', () => {
    expect(makeCats(100, 500).every((c) => c.planned === 0)).toBe(true);
  });
});

describe('budget summary', () => {
  const budget = (spend: number[]): Budget => ({
    income: 2000,
    cats: makeCats(2000, 300),
    txns: spend.map((amount, i) => ({ id: String(i), cat: i % 2 ? 'fun' : 'rent', amount, note: '' })),
    history: [],
  });

  it('is on track while spending stays within income minus the savings target', () => {
    const s = summarise(budget([900, 400]), 300);
    expect(s.available).toBe(1700);
    expect(s.left).toBe(400);
    expect(s.saved).toBe(700);
    expect(s.onTrack).toBe(true);
  });
  it('flags the goal at risk once spending passes the allowance', () => {
    const s = summarise(budget([1500, 400]), 300);
    expect(s.left).toBe(-200);
    expect(s.onTrack).toBe(false);
    expect(s.saved).toBe(100);
  });
  it('sums spending per category', () => {
    const b = budget([100, 50, 25]);
    expect(spentIn(b.txns, 'rent')).toBe(125);
    expect(spentIn(b.txns, 'fun')).toBe(50);
  });
});

describe('own categories', () => {
  it('auto-plan keeps a customised set and scales it to fit', () => {
    const cats = [...makeCats(2000, 400), { id: 'gym', name: 'Gym', kind: 'want' as const, planned: 400 }];
    const out = replan(cats, 1000, 200);
    expect(out.map((c) => c.id)).toContain('gym');
    expect(Math.abs(out.reduce((a, c) => a + c.planned, 0) - 800)).toBeLessThanOrEqual(out.length);
  });
  it('auto-plan splits evenly when nothing is planned, and resets the untouched starter set', () => {
    const blank = [{ id: 'a', name: 'A', kind: 'need' as const, planned: 0 }, { id: 'b', name: 'B', kind: 'want' as const, planned: 0 }];
    expect(replan(blank, 1000, 0).map((c) => c.planned)).toEqual([500, 500]);
    expect(replan(makeCats(1, 0), 2000, 400)).toEqual(makeCats(2000, 400));
  });
});

describe('insights', () => {
  it('splits income into needs, wants and what is left, and sizes the cushion', () => {
    const b: Budget = { income: 2000, cats: makeCats(2000, 400), txns: [{ id: '1', cat: 'rent', amount: 800, note: '' }, { id: '2', cat: 'fun', amount: 200, note: '' }], history: [] };
    const i = insights(b, 1840);
    expect(i.needs).toBeCloseTo(0.4);
    expect(i.wants).toBeCloseTo(0.1);
    expect(i.saving).toBeCloseTo(0.5);
    expect(i.top).toEqual({ name: 'Housing', spent: 800 });
    expect(i.cushion).toBeCloseTo(1840 / 1040); // planned needs: 480 + 160 + 240 + 160
  });
  it('copes with no income, no spends and no planned needs', () => {
    const i = insights({ income: 0, cats: [], txns: [], history: [] }, 500);
    expect(i).toEqual({ needs: 0, wants: 0, saving: 0, top: null, cushion: null });
  });
});
