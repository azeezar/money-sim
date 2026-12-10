import type { MarketMode } from '../lib/market';

export type MascotId = 'cat' | 'fox' | 'frog' | 'panda' | 'penguin' | 'robot';
export type Slot = 'color' | 'bg' | 'hat' | 'face' | 'eyes' | 'neck' | 'held';
/** Chosen item id per wardrobe slot, plus an optional nickname for the mascot. */
export type Look = Record<Slot, string> & { nick: string };
export type ProfileId = 'safety' | 'steady' | 'explorer';
/**
 * A minigame's id: an arcade game id from the curriculum (e.g. 'leak-dodger'), 'risk' for Risk Lab,
 * or 'quiz' for the lesson review games (Term Match, Quick Quiz). Entries are created on first use.
 */
export type GameId = string;

/** A question answered wrong, booked to come back. */
export interface Miss {
  /** "lessonId|question" */
  k: string;
  /** Day it is due back (YYYY-MM-DD). */
  due: string;
  /** How many reviews it has passed: 0, 1 or 2. Passing the third removes it. */
  stage: number;
}

/** One sitting of the knowledge check. */
export interface CheckResult {
  /** Starter or Confident questions. Missing on results saved before paths existed (the original wording). */
  path?: import('../data/knowledge').Path;
  form: 'A' | 'B';
  /** Chosen option per question, as its index in the form's own order (0 is correct). */
  answers: number[];
  score: number;
  /** Self-rated confidence, 1 to 5. */
  confidence: number;
  /** When it was finished (ISO time). */
  at: string;
  /** Lessons completed at the time. */
  lessons: number;
}

export interface Quiz {
  why: string;
  when: string;
  know: string;
  drop: string;
}

export interface BudgetCat {
  id: string;
  name: string;
  kind: 'need' | 'want';
  planned: number;
}

export interface Txn {
  id: string;
  cat: string;
  amount: number;
  note: string;
  /** Repeats every month: carried into the next month when this one closes. */
  rec?: true;
}

export interface MonthRecord {
  n: number;
  income: number;
  spent: number;
  saved: number;
  target: number;
  hit: boolean;
  xp: number;
  closedOn: string;
}

export interface Budget {
  income: number;
  cats: BudgetCat[];
  /** Spends logged in the month that is currently open. */
  txns: Txn[];
  history: MonthRecord[];
}

export interface GameState {
  /** Total XP moved into this game. Level is derived from it. */
  invested: number;
  plays: number;
  /** Day the `rewarded` counter belongs to. */
  day: string;
  /** Plays that already paid stars today. */
  rewarded: number;
}

export interface State {
  v: 2;
  onboarded: boolean;
  name: string;
  /** Date of birth (YYYY-MM-DD) entered at sign-up. Age comes from it; under 18 hides the trading simulator and uses the child-friendly minigames. */
  dob: string | null;
  mascot: MascotId;
  profile: ProfileId;
  quiz: Partial<Quiz>;
  startAmount: number;
  /** Savings target per month, in virtual pounds. */
  monthly: number;
  goal: { name: string; target: number; saved: number };
  /** Lifetime XP. Drives tier unlocks. */
  xp: number;
  /** Spendable XP. Moves into minigames. */
  wallet: number;
  stars: number;
  hearts: number;
  heartsDay: string;
  streak: number;
  lastDay: string | null;
  /** Streak freezes owned. One is used up automatically when a single day is missed. */
  freezes: number;
  /** Days with activity (YYYY-MM-DD), newest last, for the week view. Capped at 14. */
  active: string[];
  /** Questions answered wrong and not yet put right in practice, as "lessonId|question". */
  missed: Miss[];
  done: Record<string, true>;
  badges: Record<string, true>;
  perfect: number;
  txnCount: number;
  riskRuns: number;
  steadyRuns: number;
  budget: Budget;
  games: Record<GameId, GameState>;
  log: { t: string; a: number }[];
  quests: { day: string; lesson: number; budget: number; game: number; paid: Record<string, true> };
  /** Calendar months (YYYY-MM) that already paid the goal-hit XP. Used only when the one-per-month rule is on. */
  rewardedMonths: string[];
  /** Long-term virtual portfolio (funds and shares, no fees). */
  portfolio: Account;
  /** Virtual cash the user chose to start the portfolio with (£1 to £10,000). Returns are measured from it. */
  portfolioStart: number;
  /** Monthly auto-invest for the portfolio, and what it has paid in. */
  invest: import('../lib/autoinvest').Invest;
  /** Trading simulator account for the 24-hour market. Opens at the Investor tier. */
  trading: Account;
  /** Trading simulator account that follows London market hours. */
  tradingUk: Account;
  /** Which of the two the Trade tab shows. */
  tradeMode: MarketMode;
  /** Books from the reading list marked as read. */
  reading: Record<string, true>;
  /** Recommended reading folded away on the Learn tab. */
  readingHidden: boolean;
  /** App look. Missing means automatic: classic for adults, playful for under-18s. */
  uiStyle?: 'playful' | 'classic';
  /** Badges folded away on the Profile tab. */
  badgesHidden: boolean;
  /** How the mascot is dressed. Items unlock with lifetime XP (see components/wardrobe). */
  look: Look;
  /** Wardrobe items bought with stars, as "slot:id". */
  owned: string[];
  /** Day key of the last money minute (the 20-second daily check-in). */
  minute?: string;
  /** This week's lessons and XP for the weekly recap; `start` is Monday's day key. */
  week?: { start: string; lessons: number; xp: number };
  /** First day the app was used, for the backup reminder. */
  since?: string;
  /** Accessibility: text size step (0 normal, 1 large, 2 larger) and calm mode (no mascot motion). */
  a11y?: { text?: 0 | 1 | 2; calm?: boolean };
  /** Wardrobe perk use, so one-time and daily perks can't be repeated. */
  perks?: { got?: string[]; month?: string; starDay?: string; hintDay?: string };
  /** Life events and the virtual emergency fund. */
  life: import('../lib/life').Life;
  /** Up to 3 saved outfits. */
  outfits: Omit<Look, 'nick'>[];
  /** Symbols in the trading watchlist. */
  watchlist: string[];
  /** Daily 6pm reminder notification (iPhone app only). */
  reminder: boolean;
  /** Research mode. Off by default; turning it off deletes the ID and the log. */
  research: { on: boolean; id: string | null; since: string | null; log: import('../lib/research').ResearchEvent[] };
  /** Lesson path chosen after a check. Missing means it follows the sign-up answer. */
  learnPath?: import('../data/knowledge').Path;
  /** The knowledge check, before and after 5 lessons. */
  checks: { pre?: CheckResult; post?: CheckResult };
  /** Unlock pop-ups already shown, by id. */
  seen: Record<string, true>;
  /** Tab order and hidden tabs. Missing (older saves) means the default: every tab shown. */
  tabs?: import('../lib/tabs').Tabs;
}

/* ---------------------------------------------------------------- simulators */

export type Side = 'buy' | 'sell';
export type OrderType = 'market' | 'limit' | 'stop';

export interface Position {
  qty: number;
  /** Average price paid per unit, fees excluded. */
  avg: number;
  /** Leverage multiple (2, 5, 25, 50). Missing means 1: paid in full. */
  lev?: number;
}

export interface Order {
  id: string;
  sym: string;
  side: Side;
  type: Exclude<OrderType, 'market'>;
  qty: number;
  price: number;
  placed: number;
  /** Orders sharing a group cancel each other when one fills (stop loss + take profit). */
  oco?: string;
  label?: string;
  /** Leverage for a buy order. */
  lev?: number;
}

export interface Fill {
  id: string;
  sym: string;
  side: Side;
  qty: number;
  price: number;
  fee: number;
  /** Profit or loss realised by a sell, after fees. */
  pnl?: number;
  t: number;
  note?: string;
}

export interface Account {
  cash: number;
  positions: Record<string, Position>;
  orders: Order[];
  history: Fill[];
  realised: number;
  /** Last time pending orders were checked against prices (ms), on this account's clock. */
  checked: number;
  /** Which market hours this account trades in. Missing means '24h'. */
  mode?: MarketMode;
  /** Fast-forward: ms this account's clock runs ahead of real time. */
  offset?: number;
  /** Cash the account started with, for its return. Missing means the old default. */
  start?: number;
  /** Set once the user has picked a starting balance, so the set-up box stops showing. */
  chosen?: true;
  /** The account as it was at the present day, saved on the first fast-forward. "Back to today" restores it. */
  saved?: Account;
}
