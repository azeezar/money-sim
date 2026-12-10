import { isAdult } from './access';
import type { Account, State } from '../state/types';

/**
 * Research mode: opt-in, adults only, and nothing identifying.
 * Events carry a random participant ID, a timestamp and numbers or lesson text, never a name, date of birth or free-text note.
 */
export type EventType = 'knowledge_check' | 'lesson_answer' | 'budget_month' | 'trade' | 'scam_answer' | 'life_event';
export interface ResearchEvent {
  t: string;
  type: EventType;
  data: Record<string, string | number | boolean | number[]>;
}

/** Oldest events are dropped past this, so the save stays small. */
export const MAX_EVENTS = 5000;

/** A random participant ID such as P-3F9A1C07. Not derived from anything about the user. */
export function newParticipantId(): string {
  const b = crypto.getRandomValues(new Uint8Array(4));
  return 'P-' + Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Logging happens only while research mode is on, and never for under-18s. */
export const logging = (s: State): boolean => s.research.on && !!s.research.id && isAdult(s);

export function logEvent(s: State, type: EventType, data: ResearchEvent['data']): void {
  if (!logging(s)) return;
  s.research.log.push({ t: new Date().toISOString(), type, data });
  if (s.research.log.length > MAX_EVENTS) s.research.log.splice(0, s.research.log.length - MAX_EVENTS);
}

const ACCOUNTS = [
  ['portfolio', 'portfolio'],
  ['trading', 'trading_24h'],
  ['tradingUk', 'trading_uk'],
] as const;

/**
 * Runs after every state change and logs what changed: new knowledge-check results, closed budget months and trade fills.
 * Working from the difference catches every route (orders filling later, liquidations, fast-forward) without touching each one.
 * Lesson answers are logged where they happen, as they leave no other trace in the save.
 */
export function recordChanges(prev: State, next: State): void {
  if (!logging(next)) return;
  for (const k of ['pre', 'post'] as const) {
    const r = next.checks[k];
    if (r && !prev.checks[k]) logEvent(next, 'knowledge_check', { sitting: k, path: r.path ?? 'original', form: r.form, score: r.score, confidence: r.confidence, answers: r.answers, lessons_done: r.lessons });
  }
  const months = next.budget.history.slice(prev.budget.history.length);
  for (const m of months) logEvent(next, 'budget_month', { month: m.n, income: m.income, spent: m.spent, saved: m.saved, target: m.target, hit: m.hit });
  for (const [key, name] of ACCOUNTS) {
    const before: Account = prev[key];
    const after: Account = next[key];
    // A shorter history means "Back to today" restored an older copy: nothing new happened.
    if (after.history.length <= before.history.length) continue;
    // Newest fills go to the front of the history, so the new ones are the first few, logged oldest first.
    for (const f of after.history.slice(0, after.history.length - before.history.length).reverse())
      logEvent(next, 'trade', { account: name, symbol: f.sym, side: f.side, qty: f.qty, price: f.price, fee: f.fee, ...(f.pnl !== undefined && { pnl: f.pnl }), sim_time: new Date(f.t).toISOString(), ...(f.note && { note: f.note }) });
  }
}

/** The export: the participant ID, when consent was given, and the event log. Nothing else from the save. */
export function exportJson(s: State): string {
  return JSON.stringify({ participant_id: s.research.id, exported_at: new Date().toISOString(), consented_at: s.research.since, events: s.research.log }, null, 2);
}

const cell = (v: unknown): string => {
  const t = v === undefined ? '' : Array.isArray(v) ? v.join(';') : String(v);
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

/** One row per event. Columns are the fixed ones plus every data field used by any event, A to Z. */
export function exportCsv(s: State): string {
  const keys = [...new Set(s.research.log.flatMap((e) => Object.keys(e.data)))].sort();
  const head = ['participant_id', 'timestamp', 'type', ...keys];
  const rows = s.research.log.map((e) => [s.research.id, e.t, e.type, ...keys.map((k) => e.data[k])].map(cell).join(','));
  return [head.join(','), ...rows].join('\n');
}
