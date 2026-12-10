import { beforeEach, describe, expect, it } from 'vitest';
import { makeCats } from './budget';
import { EVENTS, choices, eventById, gapDays, roll } from './life';
import { chooseLife, joinResearch, rollLife, setLifeOn } from '../state/actions';
import { defaultState, getState, hydrate, replaceState, update } from '../state/store';
import type { State } from '../state/types';

const fresh = (): State => ({ ...defaultState(), onboarded: true, dob: '1990-01-01', monthly: 200, goal: { name: 'Holiday', target: 3000, saved: 500 }, budget: { income: 2000, cats: makeCats(2000, 200), txns: [], history: [] } });
const pend = (id: string) => update((s) => void (s.life.pending = id));

describe('life events', () => {
  beforeEach(() => replaceState(fresh()));

  it('schedules the first one 7 to 13 days out, then deals one when due', () => {
    const s = fresh();
    roll(s, '2026-01-01', () => 0);
    expect(s.life.pending).toBeNull();
    expect(s.life.next).not.toBeNull();
    roll(s, '2000-01-01');
    expect(s.life.pending).toBeNull();
    roll(s, '2999-01-01', () => 0);
    expect(s.life.pending).toBe(EVENTS[0].id);
    expect(gapDays(() => 0)).toBe(7);
    expect(gapDays(() => 0.999)).toBe(13);
  });

  it('never deals one when switched off, and switching off clears a waiting one', () => {
    pend('phone');
    setLifeOn(false);
    expect(getState().life.pending).toBeNull();
    update((s) => void (s.life.next = '2000-01-01'));
    rollLife();
    expect(getState().life.pending).toBeNull();
  });

  it('a cost can come from the fund, the pot or this month, never from money that is not there', () => {
    pend('phone');
    expect(chooseLife('fund')).toBe(false); // fund is empty
    expect(chooseLife('pot')).toBe(true);
    expect(getState().goal.saved).toBe(380);
    expect(getState().life.pending).toBeNull();
    pend('phone');
    expect(chooseLife('month')).toBe(true);
    expect(getState().budget.txns.at(-1)).toMatchObject({ amount: 120, note: 'Cracked phone screen' });
    expect(getState().goal.saved).toBe(380);
  });

  it('a windfall can build the emergency fund, which then pays for the next surprise', () => {
    pend('shift');
    chooseLife('fund');
    pend('payback');
    chooseLife('fund');
    expect(getState().life.fund).toBe(130);
    pend('taxi');
    chooseLife('fund');
    expect(getState().life.fund).toBe(95);
  });

  it('a rent rise raises the rent line and is paid by trimming a want or saving less', () => {
    const rent0 = getState().budget.cats.find((c) => c.id === 'rent')!.planned;
    pend('rent');
    const c = choices(getState(), eventById('rent')!);
    expect(c.map((x) => x.id)).toEqual(['trim', 'saveless', 'later']);
    chooseLife('saveless');
    expect(getState().monthly).toBe(150);
    expect(getState().budget.cats.find((c) => c.id === 'rent')!.planned).toBe(rent0 + 50);
  });

  it('is logged in research mode only', () => {
    joinResearch();
    pend('shift');
    chooseLife('treat');
    expect(getState().research.log.at(-1)).toMatchObject({ type: 'life_event', data: { event: 'shift', choice: 'treat' } });
  });

  it('older saves get it switched on with an empty fund', () => {
    expect(hydrate({}).life).toEqual({ on: true, fund: 0, next: null, pending: null });
  });
});
