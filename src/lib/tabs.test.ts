import { describe, expect, it } from 'vitest';
import { NEW_USER_TABS, moveTab, setShown, tabList } from './tabs';

const ids = (l: { id: string; shown: boolean }[]) => l.map((x) => x.id + (x.shown ? '' : '-'));

describe('tabs', () => {
  it('older saves keep every tab', () => {
    expect(ids(tabList(undefined, true))).toEqual(['learn', 'pot', 'portfolio', 'trade', 'games', 'mascot', 'profile']);
  });
  it('under-18s never get Trade, even if a save lists it as shown', () => {
    expect(tabList({ order: ['trade', 'learn'], hidden: [] }, false).some((x) => x.id === 'trade')).toBe(false);
  });
  it('new users start with Portfolio and Trade hidden', () => {
    expect(ids(tabList(NEW_USER_TABS, true))).toContain('portfolio-');
    expect(ids(tabList(NEW_USER_TABS, true))).toContain('trade-');
  });
  it('Learn, Mascot and Profile cannot be hidden', () => {
    expect(tabList(setShown(undefined, 'learn', false), true)[0]).toEqual({ id: 'learn', shown: true });
  });
  it('moves skip Trade for under-18s and stop at the ends', () => {
    const t = moveTab(undefined, 'games', -1, false);
    expect(ids(tabList(t, false))).toEqual(['learn', 'pot', 'games', 'portfolio', 'mascot', 'profile']);
    expect(moveTab(undefined, 'learn', -1, true).order[0]).toBe('learn');
  });
  it('drops unknown ids and adds missing ones', () => {
    expect(tabList({ order: ['games', 'nope' as never], hidden: [] }, true)[0].id).toBe('games');
    expect(tabList({ order: ['games'], hidden: [] }, true)).toHaveLength(7);
  });
});
