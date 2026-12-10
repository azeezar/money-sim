import { describe, expect, it } from 'vitest';
import { wear } from '../state/actions';
import { defaultState, getState, update } from '../state/store';
import { ANCHOR, ITEMS, SLOTS, item, nextUnlock } from './wardrobe';

describe('mascot wardrobe', () => {
  it('has a free default per slot that matches a new save', () => {
    const look = defaultState().look;
    for (const { slot } of SLOTS) expect(item(slot, look[slot])?.xp, slot).toBe(0);
  });

  it('has unique ids per slot and draws on every mascot', () => {
    for (const { slot } of SLOTS) {
      const ids = ITEMS.filter((i) => i.slot === slot).map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    for (const i of ITEMS) for (const a of Object.values(ANCHOR)) expect(() => i.draw?.(a)).not.toThrow();
  });

  it('only lets you wear what your XP has unlocked', () => {
    update((s) => void (s.xp = 50));
    expect(wear('hat', 'crown')).toBe(false);
    expect(wear('hat', 'beanie')).toBe(true);
    expect(wear('hat', 'nope')).toBe(false);
    expect(getState().look.hat).toBe('beanie');
    expect(nextUnlock(50)?.xp).toBeGreaterThan(50);
    expect(nextUnlock(10_000)).toBeUndefined();
  });
});

describe('wardrobe extras', () => {
  it('star items are bought once, need enough stars, and are then worn', async () => {
    const { buyItem } = await import('../state/actions');
    update((s) => void ((s.xp = 0), (s.stars = 12), (s.owned = [])));
    expect(wear('hat', 'chef')).toBe(false);
    expect(buyItem('hat', 'chef')).toBe(false); // costs 20
    update((s) => void (s.stars = 30));
    expect(buyItem('hat', 'chef')).toBe(true);
    expect(getState().stars).toBe(10);
    expect(getState().look.hat).toBe('chef');
    expect(buyItem('hat', 'chef')).toBe(false); // already owned
    expect(wear('hat', 'none') && wear('hat', 'chef')).toBe(true);
  });

  it('badge items need the badge', () => {
    update((s) => void ((s.xp = 1000), (s.badges = {})));
    expect(wear('held', 'book')).toBe(false);
    update((s) => void (s.badges = { reader: true }));
    expect(wear('held', 'book')).toBe(true);
  });

  it('Surprise me only picks unlocked items', async () => {
    const { surprise, isOpen } = await import('./wardrobe');
    const s = { ...defaultState(), xp: 60 };
    for (let n = 0; n < 30; n++) {
      const look = surprise(s);
      for (const { slot } of SLOTS) expect(isOpen(item(slot, look[slot])!, s), `${slot}:${look[slot]}`).toBe(true);
    }
  });

  it('keeps up to 3 outfits and re-checks locks when wearing one', async () => {
    const { saveOutfit, wearOutfit, deleteOutfit } = await import('../state/actions');
    update((s) => void ((s.xp = 1000), (s.outfits = []), (s.badges = {}), (s.owned = [])));
    wear('hat', 'crown');
    for (let i = 0; i < 5; i++) saveOutfit(getState().outfits.length);
    expect(getState().outfits).toHaveLength(3);
    update((s) => void (s.outfits[0].hat = 'chef')); // a star item not bought
    wear('hat', 'none');
    wearOutfit(0);
    expect(getState().look.hat).toBe('none');
    deleteOutfit(0);
    expect(getState().outfits).toHaveLength(2);
  });

  it('older saves get the new slots', async () => {
    const { hydrate } = await import('../state/store');
    const s = hydrate({ look: { color: 'mint', hat: 'cap', eyes: 'none', neck: 'none', nick: 'Bo' } as never });
    expect(s.look).toMatchObject({ color: 'mint', hat: 'cap', bg: 'none', face: 'none', held: 'none', nick: 'Bo' });
    expect(s.owned).toEqual([]);
    expect(s.outfits).toEqual([]);
  });
});
