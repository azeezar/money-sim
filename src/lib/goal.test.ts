import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { defaultState } from '../state/store';
import { forecast, nextStep, grow, GROWTH, planLine } from './goal';
import { dayKey } from './format';

const from = new Date(2026, 11, 8);

describe('goal forecast', () => {
  it('rounds up to whole months and names the month', () => {
    const f = forecast(5000, 1000, 300, from);
    expect(f.months).toBe(14); // 4000 / 300 = 13.3
    expect([f.date!.getFullYear(), f.date!.getMonth()]).toEqual([2028, 1]); // February 2028
  });
  it('saving more brings the date forward', () => {
    expect(forecast(5000, 1000, 400, from).months).toBe(10);
  });
  it('handles a reached goal and no saving', () => {
    expect(forecast(1000, 1200, 100, from).months).toBe(0);
    expect(forecast(1000, 0, 0, from)).toEqual({ remaining: 1000, months: null, date: null });
  });
});

describe('next step', () => {
  const s = () => ({ ...defaultState(), onboarded: true });
  const allPlan = () => Object.fromEntries(LESSONS.plan.map((l) => [l.id, true as const]));

  it('starts with an unfinished My plan lesson', () => {
    expect(nextStep(s())).toMatchObject({ kind: 'lesson', id: LESSONS.plan[0].id });
  });
  it('then mistakes due for review, then logging spending, then the next curriculum lesson', () => {
    const st = { ...s(), done: allPlan() };
    const k = `l1.1|${(LESSONS.novice[0].steps({} as never).find((x) => x.k === 'mc') as { q: string }).q}`;
    expect(nextStep({ ...st, missed: [{ k, due: dayKey(), stage: 0 }] }).kind).toBe('review');
    expect(nextStep(st).kind).toBe('budget');
    const logged = { ...st, budget: { ...st.budget, txns: [{ id: 'a', cat: 'food', amount: 5, note: '' }] } };
    expect(nextStep(logged)).toMatchObject({ kind: 'lesson', id: 'l1.1' });
  });
  it('asks to close the month once every open lesson is done', () => {
    const done = { ...allPlan(), ...Object.fromEntries(LESSONS.novice.map((l) => [l.id, true as const])) };
    const st = { ...s(), done, budget: { income: 1000, cats: [], txns: [{ id: 'a', cat: 'food', amount: 5, note: '' }], history: [] } };
    expect(nextStep(st)).toMatchObject({ kind: 'budget', label: expect.stringMatching(/Close/) });
  });
});

describe('grow', () => {
  it('with no growth it is just what was paid in', () => {
    expect(grow(100, 5, 0)).toBe(6000);
  });
  it('matches the annuity-due formula and rises with rate and time', () => {
    expect(grow(100, 10, 0.04)).toBeCloseTo(14774.06, 1);
    expect(grow(100, 10, GROWTH.low)).toBeLessThan(grow(100, 10, GROWTH.mid));
    expect(grow(100, 20, GROWTH.mid)).toBeGreaterThan(grow(100, 10, GROWTH.mid) * 2);
  });
});

describe('planLine', () => {
  const at = new Date(2026, 11, 10);
  const s = (saved: number, monthly: number) => ({ ...defaultState(), monthly, goal: { name: 'Holiday', target: 5000, saved } });
  it('asks for a goal when there is none', () => {
    expect(planLine({ ...defaultState(), goal: { name: '', target: 0, saved: 0 } })).toMatch(/not set a goal/);
  });
  it('uses the user’s own goal, monthly saving and date', () => {
    expect(planLine(s(1400, 250), at)).toBe('Saving £250 a month, you could reach Holiday (£5,000) by March 2028.');
  });
  it('covers no saving yet and a goal already reached', () => {
    expect(planLine(s(0, 0), at)).toMatch(/Set a monthly saving/);
    expect(planLine(s(5000, 250), at)).toMatch(/already reached Holiday/);
  });
});
