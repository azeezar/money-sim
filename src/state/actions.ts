import { perfectStars, spendHint } from '../lib/perks';
import type { Path } from '../data/knowledge';
import { NEW_USER_TABS, setShown, type TabId, type Tabs } from '../lib/tabs';
import { makeCats, replan, summarise } from '../lib/budget';
import { REVIEW_ID, missKey, missed, passed } from '../lib/review';
import { freshInvest, runPlan, type Plan } from '../lib/autoinvest';
import { isAdult } from '../lib/access';
import { logEvent, logging, newParticipantId } from '../lib/research';
import { apply as applyLife, roll } from '../lib/life';
import {
  CAPACITY,
  FREEZE_COST,
  MAX_FREEZES,
  GAME_STAR_PLAYS_PER_DAY,
  HEART_REFILL_COST,
  LESSON_XP,
  MAX_HEARTS,
  ONE_REWARD_PER_CALENDAR_MONTH,
  PLACEMENT,
  PORTFOLIO_MAX_START,
  TRADE_FEE_RATE,
  TRADE_MAX_START,
  TRADE_MIN_START,
  TRADING_START_CASH,
} from '../lib/config';
import { priceAt, type MarketMode } from '../lib/market';
import { attachExits, clockOf, execute, fmtQty, place, processOrders, valueOf, type PlaceOpts, type Result } from '../lib/trading';
import { dayKey, uid } from '../lib/format';
import { levelFor, monthReward } from '../lib/progress';
import { profileFor } from '../data/profiles';
import { toast } from '../ui/toast';
import { bumpWeek } from '../lib/daily';
import { addXP, touchDay } from './helpers';
import { freshAccount, freshGame, getState, update } from './store';
import type { CheckResult, Fill, GameId, MascotId, MonthRecord, Quiz, Slot, State } from './types';
import { isOpen, item, ownKey, surprise } from '../components/wardrobe';

/* ------------------------------------------------------------ onboarding */

export interface OnboardingDraft {
  name: string;
  /** Date of birth, YYYY-MM-DD. Left out on a quiz retake. */
  dob?: string;
  mascot: MascotId;
  quiz: Partial<Quiz>;
  startAmount: number;
  income: number;
  monthly: number;
  goalName: string;
  target: number;
}

export function completeOnboarding(d: OnboardingDraft, retake: boolean): void {
  update((s) => {
    s.quiz = d.quiz;
    s.since ??= dayKey();
    s.profile = profileFor(d.quiz);
    s.name = d.name;
    if (d.dob !== undefined) s.dob = d.dob;
    s.mascot = d.mascot;
    if (retake) return;
    s.startAmount = d.startAmount;
    s.monthly = d.monthly;
    s.goal = { name: d.goalName, target: d.target, saved: d.startAmount };
    s.budget = { income: d.income, cats: makeCats(d.income, d.monthly), txns: [], history: [] };
    s.log = [{ t: 'Starting pot', a: d.startAmount }];
    // The quiz can give a head start on tiers. It counts as lifetime XP only, never as spendable XP.
    s.xp = PLACEMENT[d.quiz.know ?? 'new'] ?? 0;
    s.wallet = 0;
    s.stars = 10;
    s.tabs = structuredClone(NEW_USER_TABS);
    s.onboarded = true;
  });
}

export const setMascot = (m: MascotId): void => update((s) => void (s.mascot = m));

/* ---------------------------------------------------------------- lessons */

export const loseHeart = (): void => update((s) => void (s.hearts = Math.max(0, s.hearts - 1)));

export function refillHearts(): boolean {
  let ok = false;
  update((s) => {
    if (s.stars >= HEART_REFILL_COST) {
      s.stars -= HEART_REFILL_COST;
      s.hearts = MAX_HEARTS;
      ok = true;
    }
  });
  return ok;
}

/** Spend today's extra-hint perk. */
export function takeHint(): boolean {
  let ok = false;
  update((s) => void (ok = spendHint(s)));
  return ok;
}

export function finishLesson(id: string, mistakes: number, replay: boolean): { gain: number; perfect: boolean } {
  const perfect = mistakes === 0;
  const gain = (replay ? LESSON_XP.replay : LESSON_XP.first) + (perfect ? LESSON_XP.perfect : 0);
  update((s) => {
    addXP(s, gain);
    if (id !== REVIEW_ID) s.done[id] = true;
    bumpWeek(s, 'lessons', 1);
    s.quests.lesson = 1;
    if (perfect) (s.perfect++, perfectStars(s));
    touchDay(s);
  });
  return { gain, perfect };
}

/** A question was answered wrong in a lesson: book it back for tomorrow (again from the start if already booked). Newest 50 only. */
export function noteMiss(lessonId: string, q: string): void {
  if (lessonId === REVIEW_ID) return;
  const k = missKey(lessonId, q);
  update((s) => {
    s.missed = [...s.missed.filter((m) => m.k !== k), missed(k)].slice(-50);
  });
}

/** First answer to a question in a review: right books the next gap (3, then 7 days) or retires it; wrong starts it again. */
export function reviewed(k: string, ok: boolean): void {
  update((s) => {
    const i = s.missed.findIndex((m) => m.k === k);
    if (i < 0) return;
    const next = ok ? passed(s.missed[i]) : missed(k);
    if (next) s.missed[i] = next;
    else s.missed.splice(i, 1);
  });
}

/** Questions that no longer exist (My plan numbers changed): drop them. */
export const clearMiss = (keys: string[]): void => update((s) => void (s.missed = s.missed.filter((m) => !keys.includes(m.k))));

export function buyFreeze(): boolean {
  let ok = false;
  update((s) => {
    if (s.stars >= FREEZE_COST && s.freezes < MAX_FREEZES) {
      s.stars -= FREEZE_COST;
      s.freezes++;
      ok = true;
    }
  });
  return ok;
}

/* ---------------------------------------------------------- pot and budget */

export function addDeposit(amount: number): void {
  update((s) => {
    s.goal.saved += amount;
    s.log.push({ t: 'Virtual deposit', a: amount });
  });
}

export function saveGoal(name: string, target: number): void {
  update((s) => {
    s.goal.name = name;
    s.goal.target = target;
  });
}

export function savePlan(income: number, monthly: number): void {
  update((s) => {
    s.budget.income = income;
    s.monthly = monthly;
  });
}

export function setPlanned(catId: string, planned: number): void {
  update((s) => {
    const c = s.budget.cats.find((x) => x.id === catId);
    if (c) c.planned = planned;
  });
}

/** Re-split the budget to fit the current income and savings target, keeping the user's own categories. */
export function autoPlan(): void {
  update((s) => {
    s.budget.cats = replan(s.budget.cats, s.budget.income, s.monthly);
  });
}

export function addCat(name: string, kind: 'need' | 'want'): void {
  update((s) => {
    s.budget.cats.push({ id: uid(), name, kind, planned: 0 });
  });
}

/** Removes a category. Refused while it has spends this month or is the last one left. */
export function removeCat(id: string): void {
  update((s) => {
    const b = s.budget;
    if (b.cats.length > 1 && !b.txns.some((t) => t.cat === id)) b.cats = b.cats.filter((c) => c.id !== id);
  });
}

export function addTxn(cat: string, amount: number, note: string, rec = false): void {
  update((s) => {
    s.budget.txns.push({ id: uid(), cat, amount, note, ...(rec && { rec: true as const }) });
    s.txnCount++;
    s.quests.budget = 1;
    touchDay(s);
  });
}

export function removeTxn(id: string): void {
  update((s) => {
    s.budget.txns = s.budget.txns.filter((t) => t.id !== id);
  });
}

/**
 * Close the open month. Saved = income - spent. The saved amount joins the pot, and
 * hitting the savings goal pays XP that lands in the wallet for spending on minigames.
 */
export function closeMonth(): MonthRecord | null {
  let rec: MonthRecord | null = null;
  update((s) => {
    if (!s.budget.txns.length) return;
    const b = s.budget;
    const { spent, saved } = summarise(b, s.monthly);
    const month = dayKey().slice(0, 7);
    const reward = monthReward(saved, s.monthly);
    let xp = reward.xp;
    if (ONE_REWARD_PER_CALENDAR_MONTH && s.rewardedMonths.includes(month)) xp = 0;
    else if (reward.hit) s.rewardedMonths.push(month);
    rec = { n: b.history.length + 1, income: b.income, spent, saved, target: s.monthly, hit: reward.hit, xp, closedOn: dayKey() };
    b.history.push(rec);
    // Repeating bills start the next month already logged.
    b.txns = b.txns.filter((t) => t.rec).map((t) => ({ ...t, id: uid() }));
    if (saved > 0) {
      s.goal.saved += saved;
      s.log.push({ t: `Month ${rec.n} · budget`, a: saved });
    }
    addXP(s, xp);
    s.quests.budget = 1;
    touchDay(s);
  });
  return rec;
}

/* -------------------------------------------------------------- minigames */

/** Move XP from the wallet into a game. Returns how much actually moved. */
export function transferXP(game: GameId, amount: number): number {
  let moved = 0;
  update((s) => {
    const g = (s.games[game] ??= freshGame());
    moved = Math.max(0, Math.min(amount, s.wallet, CAPACITY - g.invested));
    if (!moved) return;
    const before = levelFor(g.invested);
    s.wallet -= moved;
    g.invested += moved;
    const after = levelFor(g.invested);
    if (after > before) toast(`Level ${after} reached`);
  });
  return moved;
}

/** Record a finished play and pay stars. Returns the stars paid (0 once the daily limit is hit). */
export function finishGame(game: GameId, good: boolean, meta?: { steady?: boolean }): number {
  let stars = 0;
  update((s) => {
    const g = (s.games[game] ??= freshGame());
    const t = dayKey();
    if (g.day !== t) {
      g.day = t;
      g.rewarded = 0;
    }
    g.plays++;
    if (g.rewarded < GAME_STAR_PLAYS_PER_DAY) {
      stars = 1 + levelFor(g.invested) + (good ? 2 : 0);
      s.stars += stars;
      g.rewarded++;
    }
    if (game === 'risk') {
      s.riskRuns++;
      if (meta?.steady) s.steadyRuns++;
    }
    s.quests.game = 1;
    touchDay(s);
  });
  return stars;
}

/* ------------------------------------------------------- portfolio & trading */

/** Buy or sell in the long-term portfolio at today's price. No fees. `amount` is in pounds. */
export function portfolioTrade(sym: string, side: 'buy' | 'sell', amount: number): Result {
  let res: Result = { ok: false, msg: 'Nothing happened.' };
  update((s) => {
    // The portfolio has its own clock, which fast-forward moves ahead.
    const now = clockOf(s.portfolio);
    const px = priceAt(sym, now);
    const held = s.portfolio.positions[sym]?.qty ?? 0;
    // Selling "everything" by value should not leave dust behind.
    const qty = side === 'sell' && amount >= held * px - 0.01 ? held : Math.floor((amount / px) * 1e6) / 1e6;
    res = execute(s.portfolio, sym, side, qty, px, 0, now);
    if (res.ok) touchDay(s);
  });
  toast(res.msg);
  return res;
}

export type TradeKey = 'trading' | 'tradingUk';
export const keyFor = (m: MarketMode): TradeKey => (m === 'uk' ? 'tradingUk' : 'trading');

export function placeTrade(key: TradeKey, o: PlaceOpts): Result {
  let res: Result = { ok: false, msg: 'Nothing happened.' };
  update((s) => {
    const now = clockOf(s[key]);
    processOrders(s[key], TRADE_FEE_RATE, now);
    res = place(s[key], o, TRADE_FEE_RATE, now);
    if (res.ok) touchDay(s);
  });
  toast(res.msg);
  return res;
}

export function cancelOrder(key: TradeKey, id: string): void {
  update((s) => {
    s[key].orders = s[key].orders.filter((o) => o.id !== id);
  });
}

export function closePosition(key: TradeKey, sym: string): void {
  const qty = getState()[key].positions[sym]?.qty;
  if (qty) placeTrade(key, { sym, side: 'sell', type: 'market', qty });
}

/** Add or replace the stop loss / take profit on an open position. */
export function setExits(key: TradeKey, sym: string, sl?: number, tp?: number): void {
  update((s) => {
    const pos = s[key].positions[sym];
    if (!pos) return;
    s[key].orders = s[key].orders.filter((o) => !(o.sym === sym && (o.label === 'Stop loss' || o.label === 'Take profit')));
    attachExits(s[key], sym, pos.qty, sl, tp, clockOf(s[key]));
  });
}

/** Fill pending orders whose price was reached, in both trading accounts. Called on a timer while the app is open. */
export function tickOrders(): void {
  const s = getState();
  const keys = (['trading', 'tradingUk'] as const).filter((k) => s[k].orders.length || Object.values(s[k].positions).some((p) => (p.lev ?? 1) > 1));
  if (!keys.length) return;
  let fills: Fill[] = [];
  update((d) => {
    fills = keys.flatMap((k) => processOrders(d[k], TRADE_FEE_RATE, clockOf(d[k])));
  });
  for (const f of fills) toast(`${f.note ?? 'Order'} filled: ${f.side} ${fmtQty(f.qty)} ${f.sym} at ${f.price}`);
}

/** Back to the present day: undo everything since the first fast-forward (fills, trades, orders). */
export function backToToday(key: TradeKey): void {
  update((s) => {
    const a = s[key];
    if (a.saved) s[key] = { ...a.saved, offset: 0 };
    else a.offset = 0;
    delete s[key].saved;
  });
}

export const setTradeMode = (m: MarketMode): void => update((s) => void (s.tradeMode = m));

/** Start a trading account again with a chosen balance. */
export function startTrading(key: TradeKey, amount: number): void {
  const cash = Math.min(TRADE_MAX_START, Math.max(TRADE_MIN_START, Math.round(amount)));
  update((s) => {
    s[key] = { ...freshAccount(cash, key === 'tradingUk' ? 'uk' : undefined), chosen: true };
  });
}

export interface ForwardResult {
  before: number;
  after: number;
  fills: Fill[];
  from: number;
  to: number;
}

/** Move one trading account's clock forward for good. Pending orders fill on the way, using the simulated prices. */
export function fastForward(key: TradeKey, ms: number): ForwardResult {
  let out!: ForwardResult;
  update((s) => {
    const a = s[key];
    const from = clockOf(a);
    processOrders(a, TRADE_FEE_RATE, from);
    // First jump away from the present: remember the account as it is now, so it can be restored.
    if (!a.offset) a.saved = structuredClone({ ...a, saved: undefined });
    const before = valueOf(a, from).value;
    a.offset = (a.offset ?? 0) + ms;
    const to = from + ms;
    const fills = processOrders(a, TRADE_FEE_RATE, to);
    out = { before, after: valueOf(a, to).value, fills, from, to };
  });
  return out;
}

export function toggleWatch(sym: string): void {
  update((s) => {
    s.watchlist = s.watchlist.includes(sym) ? s.watchlist.filter((x) => x !== sym) : [...s.watchlist, sym];
  });
}

export function resetAccount(which: 'portfolio' | TradeKey): void {
  update((s) => {
    s[which] = which === 'portfolio' ? freshAccount(s.portfolioStart) : freshAccount(s[which].start ?? TRADING_START_CASH, s[which].mode);
    if (which === 'portfolio') s.invest = freshInvest();
  });
}

/* ------------------------------------------------------------ reading list */

export function toggleRead(id: string): void {
  update((s) => {
    if (s.reading[id]) delete s.reading[id];
    else s.reading[id] = true;
  });
}

export const toggleReadingHidden = (): void => update((s) => void (s.readingHidden = !s.readingHidden));
export const setUiStyle = (v: 'playful' | 'classic'): void => update((s) => void (s.uiStyle = v));
export const toggleBadgesHidden = (): void => update((s) => void (s.badgesHidden = !s.badgesHidden));

/* ------------------------------------------------------------------ mascot */

/** Wear an item. Refused when it does not exist or has not been unlocked yet. */
export function wear(slot: Slot, id: string): boolean {
  const it = item(slot, id);
  if (!it || !isOpen(it, getState())) return false;
  update((s) => void (s.look[slot] = id));
  return true;
}

/** Buy a star item once, and put it on. Refused without enough stars or XP. */
export function buyItem(slot: Slot, id: string): boolean {
  const it = item(slot, id);
  const s0 = getState();
  if (!it?.stars || s0.owned.includes(ownKey(it)) || s0.stars < it.stars || s0.xp < it.xp || (it.badge && !s0.badges[it.badge])) return false;
  update((s) => {
    s.stars -= it.stars!;
    s.owned.push(ownKey(it));
    s.look[slot] = id;
  });
  return true;
}

export const MAX_OUTFITS = 3;
/** Save the current look over outfit `i`, or as a new one when `i` is the next free place. */
export function saveOutfit(i: number): void {
  if (i < 0 || i >= MAX_OUTFITS || i > getState().outfits.length) return;
  update((s) => {
    const { nick: _, ...outfit } = s.look;
    s.outfits[i] = outfit;
  });
}
export const deleteOutfit = (i: number): void => update((s) => void s.outfits.splice(i, 1));
/** Put on a saved outfit. Each item is checked again, so nothing locked can be worn. */
export const wearOutfit = (i: number): void => {
  const o = getState().outfits[i];
  if (o) for (const [slot, id] of Object.entries(o)) wear(slot as Slot, id);
};
export const surpriseMe = (): void => update((s) => void (s.look = surprise(s)));

export const setNick = (nick: string): void => update((s) => void (s.look.nick = nick.slice(0, 16)));

/* ------------------------------------------------------------------- admin */

/** Admin build only: change anything. */
export const adminEdit = (fn: (s: State) => void): void => update(fn);

/** Start the portfolio again with a chosen amount of virtual cash. Clears holdings and history. */
export function startPortfolio(amount: number): void {
  const cash = Math.min(PORTFOLIO_MAX_START, Math.max(1, Math.round(amount)));
  update((s) => {
    s.portfolioStart = cash;
    s.portfolio = freshAccount(cash);
    s.invest = freshInvest();
  });
}

export const setDob = (dob: string): void => update((s) => void (s.dob = dob));
export const saveCheck = (which: 'pre' | 'post', r: CheckResult): void => update((s) => void (s.checks[which] ??= r));
/** Switch the lesson path. Moving to Confident gives the same head start as answering "some" at sign-up (lifetime XP only). */
export const setLessonPath = (p: Path): void =>
  update((s) => {
    s.learnPath = p;
    if (p === 'confident') s.xp = Math.max(s.xp, PLACEMENT.some);
  });
export const setTabs = (t: Tabs | undefined): void => update((s) => void (s.tabs = t));
export const showTab = (id: TabId): void => update((s) => void (s.tabs = setShown(s.tabs, id, true)));

/** Show the tour again (Profile). */
export const replayTour = (): void => update((s) => void delete s.seen.tour);

/** The daily money minute: answering it, right or wrong, counts as today's activity and keeps the streak. No XP, so it can't be farmed. */
export const doMinute = (): void =>
  update((s) => {
    if (s.minute === dayKey()) return;
    s.minute = dayKey();
    touchDay(s);
  });

export const setA11y = (a: NonNullable<State['a11y']>): void => update((s) => void (s.a11y = { ...s.a11y, ...a }));

export const markSeen = (ids: string[]): void => update((s) => ids.forEach((id) => (s.seen[id] = true)));

/* ----------------------------------------------------------- research mode */

export function joinResearch(): void {
  update((s) => {
    if (!isAdult(s)) return;
    s.research = { on: true, id: newParticipantId(), since: new Date().toISOString(), log: [] };
    // Consent covers knowledge checks already taken, so they are added with the time they were taken.
    for (const k of ['pre', 'post'] as const) {
      const r = s.checks[k];
      if (r) s.research.log.push({ t: r.at, type: 'knowledge_check', data: { sitting: k, path: r.path ?? 'original', form: r.form, score: r.score, confidence: r.confidence, answers: r.answers, lessons_done: r.lessons } });
    }
  });
}

/** Withdraw: stop logging and delete the participant ID and every logged event. */
export const leaveResearch = (): void => update((s) => void (s.research = { on: false, id: null, since: null, log: [] }));

/** A multiple-choice or true/false answer in a lesson. My plan questions hold the user's own numbers, so only their position is logged. */
export function logAnswer(lessonId: string, question: string, step: number, correct: boolean, mode: 'lesson' | 'retry' | 'review'): void {
  update((s) => {
    if (!logging(s)) return;
    const own = lessonId.startsWith('plan-');
    logEvent(s, 'lesson_answer', { lesson: lessonId, step, ...(!own && { question }), correct, mode });
  });
}

/** Research mode only (consent given, adults only): one Scam Spotter answer. */
export function logScam(card: string, choice: 'scam' | 'safe', correct: boolean): void {
  if (logging(getState())) update((s) => logEvent(s, 'scam_answer', { card, choice, correct }));
}

/** Deal a life event when one is due. Runs when the app opens. */
export const rollLife = (): void => {
  const l = getState().life;
  if (l.on && !l.pending && (!l.next || dayKey() >= l.next)) update((s) => roll(s));
};
/** Settle the waiting life event the chosen way. Logged in research mode only (consent given, adults only). */
export function chooseLife(choice: string): boolean {
  let ok = false;
  update((s) => {
    const ev = s.life.pending;
    ok = applyLife(s, choice);
    if (ok) logEvent(s, 'life_event', { event: ev!, choice });
  });
  return ok;
}
export const setLifeOn = (on: boolean): void => update((s) => void ((s.life.on = on), on || (s.life.pending = null)));

/* ------------------------------------------------------ monthly auto-invest */

/** Save (or replace) the monthly plan. The first payment goes in straight away, then on the same day each month. */
export function setPlan(amount: number, split: Plan['split']): void {
  update((s) => {
    const now = clockOf(s.portfolio);
    s.invest.plan = { amount, split, dom: Math.min(28, new Date(now).getDate()), next: now };
    runPlan(s, now);
  });
}

export const stopPlan = (): void => update((s) => void (s.invest.plan = null));

/** Pay in any monthly runs that came due while the app was closed. */
export function tickPlan(): void {
  const s = getState();
  if (s.invest.plan && s.invest.plan.next <= clockOf(s.portfolio)) update((d) => void runPlan(d, clockOf(d.portfolio)));
}

/** Move the portfolio's clock ahead; the monthly plan runs on the way. Returns the value before and after, and the runs made. */
export function forwardPortfolio(ms: number): { before: number; after: number; runs: number; to: number } {
  let out = { before: 0, after: 0, runs: 0, to: 0 };
  update((s) => {
    const a = s.portfolio;
    const from = clockOf(a);
    runPlan(s, from);
    if (!a.offset) {
      a.saved = structuredClone({ ...a, saved: undefined });
      s.invest.saved = structuredClone({ ...s.invest, saved: undefined });
    }
    const before = valueOf(a, from).value;
    a.offset = (a.offset ?? 0) + ms;
    const runs = runPlan(s, from + ms);
    out = { before, after: valueOf(a, from + ms).value, runs, to: from + ms };
  });
  return out;
}

/** Back to the present: the portfolio and the plan exactly as they were before the first fast-forward. */
export function portfolioToToday(): void {
  update((s) => {
    const a = s.portfolio;
    if (a.saved) s.portfolio = { ...a.saved, offset: 0 };
    else a.offset = 0;
    delete s.portfolio.saved;
    if (s.invest.saved) s.invest = s.invest.saved;
  });
}
