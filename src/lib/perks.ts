import { item, SLOTS, type Item } from '../components/wardrobe';
import type { State } from '../state/types';
import { toast } from '../ui/toast';
import { MAX_FREEZES } from './config';
import { dayKey } from './format';
import { logging } from './research';

/** Small rewards for wearing certain items. All capped, none touch quiz scores, the knowledge check or research data. */
export type PerkId = 'freezeGift' | 'longFreeze' | 'perfectStars' | 'extraHint' | 'xpGift';
export const PERKS: Record<PerkId, string> = {
  freezeGift: 'One free streak freeze, the first time you wear it',
  longFreeze: 'Once a month, a freeze covers two missed days',
  perfectStars: '+2 ★ for a perfect lesson, once a day',
  extraHint: 'One extra lesson hint a day',
  xpGift: '+20 XP, the first time you wear it',
};
/** Short labels for wardrobe cards. */
export const PERK_TAG: Record<PerkId, string> = { freezeGift: 'Free freeze', longFreeze: 'Longer freeze', perfectStars: 'Perfect ★', extraHint: 'Extra hint', xpGift: 'XP boost' };
export const PERK_STARS = 2;
export const PERK_XP = 20;

/** Is an item with this perk being worn? */
export const wearing = (s: State, p: PerkId): boolean => SLOTS.some(({ slot }) => item(slot, s.look[slot])?.perk === p);
const perks = (s: State) => (s.perks ??= {});

/** One-time gifts when a perk item is put on for the first time. A freeze gift waits while the user already has the maximum. */
export function onWear(s: State, it: Item): void {
  const key = `${it.slot}:${it.id}`;
  const p = perks(s);
  if (!it.perk || p.got?.includes(key)) return;
  if (it.perk === 'freezeGift') {
    if (s.freezes >= MAX_FREEZES) return;
    s.freezes++;
    toast(`Perk: ${it.name} gave you a free streak freeze ❄️`);
  } else if (it.perk === 'xpGift') {
    s.xp += PERK_XP;
    s.wallet += PERK_XP;
    toast(`Perk: ${it.name} gave you +${PERK_XP} XP`);
  } else return;
  p.got = [...(p.got ?? []), key];
}

/** Streak: two days missed, a freeze in hand, the long-freeze item worn and not yet used this month. */
export function longFreeze(s: State): boolean {
  const p = perks(s);
  const month = dayKey().slice(0, 7);
  if (s.lastDay !== dayKey(3) || s.freezes < 1 || s.streak < 1 || !wearing(s, 'longFreeze') || p.month === month) return false;
  p.month = month;
  toast('Perk: your freeze lasted an extra day ❄️');
  return true;
}

/** Stars for a perfect lesson, once a day. */
export function perfectStars(s: State): void {
  const p = perks(s);
  if (!wearing(s, 'perfectStars') || p.starDay === dayKey()) return;
  p.starDay = dayKey();
  s.stars += PERK_STARS;
  toast(`Perk: +${PERK_STARS} ★ for a perfect lesson`);
}

/** Can an extra hint be used today? Never while research is logging answers. */
export const hintReady = (s: State): boolean => wearing(s, 'extraHint') && perks(s).hintDay !== dayKey() && !logging(s);
export function spendHint(s: State): boolean {
  if (!hintReady(s)) return false;
  perks(s).hintDay = dayKey();
  toast('Perk: extra hint used. One wrong answer is crossed out.');
  return true;
}
