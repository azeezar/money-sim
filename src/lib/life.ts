import type { State } from '../state/types';
import { dayKey, uid } from './format';

/** Life events: occasional virtual surprises, paid for (or saved) the way the user chooses. */
export interface Life {
  on: boolean;
  /** The virtual emergency fund. */
  fund: number;
  /** The day (YYYY-MM-DD) the next surprise can arrive. */
  next: string | null;
  /** The surprise waiting for a choice. */
  pending: string | null;
}
export const freshLife = (): Life => ({ on: true, fund: 0, next: null, pending: null });

export interface LifeEvent {
  id: string;
  title: string;
  text: string;
  /** A one-off cost (negative) or windfall (positive), or a lasting rent rise per month. */
  amount: number;
  type: 'cost' | 'gain' | 'rent';
}

export const EVENTS: LifeEvent[] = [
  { id: 'phone', type: 'cost', amount: -120, title: 'Cracked phone screen', text: 'You dropped your phone. The repair is £120.' },
  { id: 'boiler', type: 'cost', amount: -180, title: 'Boiler trouble', text: 'The boiler needs a new part. Your share is £180.' },
  { id: 'taxi', type: 'cost', amount: -35, title: 'Train cancelled', text: 'The last train was cancelled, so you took a taxi home: £35.' },
  { id: 'rent', type: 'rent', amount: -50, title: 'Rent rise', text: 'Your landlord is putting the rent up by £50 a month from now on.' },
  { id: 'shift', type: 'gain', amount: 90, title: 'Extra shift', text: 'You picked up an extra shift at work: £90 more this month.' },
  { id: 'payback', type: 'gain', amount: 40, title: 'Paid back', text: 'A friend paid back the £40 you lent them.' },
];
export const eventById = (id: string | null): LifeEvent | undefined => EVENTS.find((e) => e.id === id);

/** Days between surprises: a random 7 to 13. */
export const gapDays = (rnd = Math.random): number => 7 + Math.floor(rnd() * 7);

/** Run on open: schedule the first surprise, or deal one when its day has come. Does nothing when switched off or one is waiting. */
export function roll(s: State, today = dayKey(), rnd = Math.random): void {
  const l = s.life;
  if (!l.on || l.pending || !s.onboarded) return;
  if (!l.next) l.next = dayKey(-gapDays(rnd));
  else if (today >= l.next) {
    l.pending = EVENTS[Math.floor(rnd() * EVENTS.length)].id;
    l.next = null;
  }
}

export interface Choice {
  id: string;
  label: string;
  /** Change to the savings pot and the emergency fund. */
  pot: number;
  fund: number;
  /** What else changes, in words. */
  note?: string;
  /** Why it can't be chosen, if it can't. */
  blocked?: string;
}

const want = (s: State) => [...s.budget.cats].filter((c) => c.kind === 'want').sort((a, b) => b.planned - a.planned)[0];
const rentCat = (s: State) => s.budget.cats.find((c) => c.id === 'rent') ?? s.budget.cats.find((c) => c.kind === 'need');

/** The ways to deal with a surprise, each with its effect on the pot and the emergency fund. */
export function choices(s: State, e: LifeEvent): Choice[] {
  const a = Math.abs(e.amount);
  if (e.type === 'gain')
    return [
      { id: 'fund', label: 'Put it in my emergency fund', pot: 0, fund: a },
      { id: 'pot', label: `Add it to my ${s.goal.name || 'savings'} pot`, pot: a, fund: 0 },
      { id: 'treat', label: 'Spend it on a treat', pot: 0, fund: 0, note: 'Nothing is saved, and that is a fine choice sometimes.' },
    ];
  if (e.type === 'rent') {
    const w = want(s);
    return [
      { id: 'trim', label: `Trim ${w?.name ?? 'wants'} by £${a} a month`, pot: 0, fund: 0, note: 'Your monthly saving stays the same.', blocked: !w || w.planned < a ? `${w?.name ?? 'Your wants'} doesn’t have £${a} planned to trim.` : undefined },
      { id: 'saveless', label: `Save £${a} less each month`, pot: 0, fund: 0, note: `Your monthly saving drops to £${Math.max(0, s.monthly - a)}, so your goal takes longer.`, blocked: s.monthly < a ? `You save less than £${a} a month.` : undefined },
      { id: 'later', label: 'Just raise the rent line for now', pot: 0, fund: 0, note: 'Your plan may overspend until you rebalance it.' },
    ];
  }
  return [
    { id: 'fund', label: 'Pay from my emergency fund', pot: 0, fund: -a, blocked: s.life.fund < a ? `The fund has £${s.life.fund}.` : undefined },
    { id: 'pot', label: `Pay from my ${s.goal.name || 'savings'} pot`, pot: -a, fund: 0, blocked: s.goal.saved < a ? `The pot has £${s.goal.saved}.` : undefined },
    { id: 'month', label: 'Pay from this month’s spending', pot: 0, fund: 0, note: 'It is logged as a spend, so there is less left this month.' },
  ];
}

/** Apply a choice to the save and clear the surprise. Returns false (and changes nothing) for an unknown or blocked choice. */
export function apply(s: State, choiceId: string): boolean {
  const e = eventById(s.life.pending);
  const c = e && choices(s, e).find((x) => x.id === choiceId);
  if (!e || !c || c.blocked) return false;
  const a = Math.abs(e.amount);
  s.goal.saved += c.pot;
  s.life.fund += c.fund;
  if (c.pot) s.log.push({ t: `Life event · ${e.title}`, a: c.pot });
  const rent = rentCat(s);
  if (e.type === 'rent' && rent) rent.planned += a;
  if (c.id === 'trim') want(s)!.planned -= a;
  if (c.id === 'saveless') s.monthly -= a;
  if (e.type === 'cost' && c.id === 'month') {
    const cat = s.budget.cats.find((x) => x.kind === 'need') ?? s.budget.cats[0];
    if (cat) s.budget.txns.push({ id: uid(), cat: cat.id, amount: a, note: e.title });
  }
  s.life.pending = null;
  s.life.next = dayKey(-gapDays());
  return true;
}
