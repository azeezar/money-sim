import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { makeCats } from '../lib/budget';
import { FREEZE_COST } from '../lib/config';
import { dayKey } from '../lib/format';
import { planCtx } from '../lib/plan';
import { reviewSteps } from '../lib/review';
import { addTxn, buyFreeze, clearMiss, closeMonth, finishLesson, noteMiss } from './actions';
import { touchDay } from './helpers';
import { defaultState, getState, update } from './store';

describe('streak freeze', () => {
  it('saves the streak across one missed day, and only one', () => {
    const s = { ...defaultState(), streak: 5, lastDay: dayKey(2), freezes: 1 };
    touchDay(s);
    expect([s.streak, s.freezes, s.active]).toEqual([6, 0, [dayKey()]]);
    const gone = { ...defaultState(), streak: 5, lastDay: dayKey(3), freezes: 1 };
    touchDay(gone);
    expect([gone.streak, gone.freezes]).toEqual([1, 1]);
  });
  it('costs stars and is refused without them', () => {
    update((s) => void (s.stars = FREEZE_COST));
    expect(buyFreeze()).toBe(true);
    expect(buyFreeze()).toBe(false);
    expect([getState().freezes, getState().stars]).toEqual([1, 0]);
  });
});

describe('mistake practice', () => {
  const l = LESSONS.novice[0];
  const q = l.steps(planCtx(getState())).find((x) => x.k === 'mc' || x.k === 'tf') as { q: string };
  it('queues a missed question once, drops stale ones, and clears it when put right', () => {
    noteMiss(l.id, q.q);
    noteMiss(l.id, q.q);
    noteMiss(l.id, 'a question that no longer exists');
    const r = reviewSteps(getState());
    expect(r.steps.map((x) => x.key)).toEqual([`${l.id}|${q.q}`]);
    expect(r.stale).toHaveLength(1);
    clearMiss([r.steps[0].key, ...r.stale]);
    expect(getState().missed).toEqual([]);
  });
  it('pays replay XP without counting as a finished lesson', () => {
    const before = Object.keys(getState().done).length;
    expect(finishLesson('review', 0, true).gain).toBeGreaterThan(0);
    expect(Object.keys(getState().done).length).toBe(before);
  });
});

describe('repeating spends', () => {
  it('carry into the next month; one-off spends do not', () => {
    update((s) => void (s.budget = { income: 1000, cats: makeCats(1000, 100), txns: [], history: [] }));
    addTxn('rent', 300, 'Rent', true);
    addTxn('fun', 20, 'Cinema');
    closeMonth();
    const t = getState().budget.txns;
    expect(t.map((x) => [x.cat, x.amount, x.rec])).toEqual([['rent', 300, true]]);
  });
});
