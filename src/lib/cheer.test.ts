import { describe, expect, it } from 'vitest';
import { defaultState } from '../state/store';
import { cheerFor } from './cheer';

const base = () => ({ ...defaultState(), streak: 2, xp: 0, goal: { name: 'Bike', target: 100, saved: 50 } });

describe('cheerFor', () => {
  it('cheers a streak milestone, not every streak day', () => {
    expect(cheerFor(base(), { ...base(), streak: 3 })).toBe(true);
    expect(cheerFor({ ...base(), streak: 3 }, { ...base(), streak: 4 })).toBe(false);
  });
  it('cheers the goal being reached once', () => {
    expect(cheerFor(base(), { ...base(), goal: { name: 'Bike', target: 100, saved: 100 } })).toBe(true);
    const done = { ...base(), goal: { name: 'Bike', target: 100, saved: 120 } };
    expect(cheerFor(done, { ...done, goal: { ...done.goal, saved: 130 } })).toBe(false);
  });
  it('cheers new items and outfits, and stays quiet otherwise', () => {
    const b = base();
    expect(cheerFor(b, { ...b, owned: [...b.owned, 'hat:crown'] })).toBe(true);
    expect(cheerFor(b, { ...b, outfits: [...b.outfits, { ...b.look }] })).toBe(true);
    expect(cheerFor(b, { ...b, xp: 1000 })).toBe(true);
    expect(cheerFor(b, { ...b })).toBe(false);
  });
});
