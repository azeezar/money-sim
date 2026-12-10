import { beforeEach, describe, expect, it } from 'vitest';
import { ITEMS, SLOTS, rarity } from '../components/wardrobe';
import { finishLesson, takeHint, wear } from '../state/actions';
import { touchDay } from '../state/helpers';
import { defaultState, getState, replaceState, update } from '../state/store';
import { dayKey } from './format';
import { PERKS, PERK_STARS, PERK_XP, hintReady } from './perks';

beforeEach(() => replaceState({ ...defaultState(), onboarded: true, dob: '1990-01-01', xp: 300 }));

describe('wardrobe perks', () => {
  it('has 8+ items per slot, a rarity each, and one item per perk', () => {
    for (const { slot } of SLOTS) expect(ITEMS.filter((i) => i.slot === slot && i.id !== 'none').length, slot).toBeGreaterThanOrEqual(8);
    for (const i of ITEMS) expect(['Common', 'Rare', 'Epic']).toContain(rarity(i));
    for (const p of Object.keys(PERKS)) expect(ITEMS.filter((i) => i.perk === p).length, p).toBe(1);
  });

  it('gives the XP gift once, however often it is worn', () => {
    const xp = getState().xp;
    wear('face', 'sparkle');
    wear('face', 'none');
    wear('face', 'sparkle');
    expect(getState().xp).toBe(xp + PERK_XP);
  });

  it('gives a free freeze once, and waits while at the maximum of 2', () => {
    update((s) => void (s.freezes = 2));
    wear('neck', 'snowscarf');
    expect(getState().freezes).toBe(2);
    update((s) => void (s.freezes = 1));
    expect(getState().freezes).toBe(2);
    update((s) => void (s.freezes = 0));
    wear('neck', 'none');
    wear('neck', 'snowscarf');
    expect(getState().freezes).toBe(0);
  });

  it('stretches a freeze over two missed days once a month, only while worn', () => {
    const s = { ...getState(), streak: 5, freezes: 2, lastDay: dayKey(3), perks: {} };
    touchDay(s);
    expect(s.streak).toBe(1);
    const w = { ...structuredClone(getState()), streak: 5, freezes: 2, lastDay: dayKey(3), look: { ...getState().look, bg: 'snowhill' } };
    touchDay(w);
    expect([w.streak, w.freezes]).toEqual([6, 1]);
    w.lastDay = dayKey(3);
    touchDay(w);
    expect(w.streak).toBe(1);
  });

  it('adds perfect-lesson stars once a day, without changing XP', () => {
    const a = finishLesson('x1', 0, true); // first perfect lesson may earn badges and quests
    wear('held', 'trophy');
    const st = getState().stars;
    finishLesson('x2', 0, true);
    finishLesson('x4', 0, true);
    expect(getState().stars).toBe(st + PERK_STARS);
    expect(a.gain).toBe(finishLesson('x3', 0, true).gain);
  });

  it('allows one extra hint a day, never during research logging', () => {
    expect(takeHint()).toBe(false);
    wear('eyes', 'reading');
    expect(takeHint()).toBe(true);
    expect(takeHint()).toBe(false);
    update((s) => {
      s.perks = {};
      s.research = { ...s.research, on: true, id: 'P1' };
    });
    expect(hintReady(getState())).toBe(false);
  });
});
