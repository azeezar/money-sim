import { beforeEach, describe, expect, it } from 'vitest';
import { makeCats } from './budget';
import { makeResult } from './knowledge';
import { exportCsv, exportJson, MAX_EVENTS } from './research';
import { addTxn, closeMonth, joinResearch, leaveResearch, logAnswer, logScam, portfolioTrade, saveCheck } from '../state/actions';
import { defaultState, getState, replaceState, update } from '../state/store';

const adult = () =>
  replaceState({ ...defaultState(), onboarded: true, name: 'Zoë Secret', dob: '1990-05-17', goal: { name: 'Trip to Rome', target: 1000, saved: 0 }, budget: { income: 1500, cats: makeCats(1500, 100), txns: [], history: [] } });

describe('research mode', () => {
  beforeEach(adult);

  it('is off by default and logs nothing until the user joins', () => {
    expect(getState().research.on).toBe(false);
    logAnswer('l1.1', 'Q?', 2, true, 'lesson');
    addTxn('food', 50, 'x');
    closeMonth();
    expect(getState().research.log).toEqual([]);
  });

  it('logs checks (including earlier ones), lesson answers, budget months and trades, with a random ID', () => {
    saveCheck('pre', makeResult(getState(), 'starter', 'A', Array(10).fill(0), 3));
    joinResearch();
    const id = getState().research.id!;
    expect(id).toMatch(/^P-[0-9A-F]{8}$/);
    logAnswer('l1.1', 'What is net pay?', 3, false, 'lesson');
    logAnswer('plan-0', 'Saving £100 a month for Trip to Rome?', 1, true, 'lesson');
    addTxn('food', 300, 'Dinner with Sam');
    closeMonth();
    expect(portfolioTrade('MSXF', 'buy', 500).ok).toBe(true);
    expect(getState().research.log[0].data).toMatchObject({ path: 'starter', form: 'A' });
    const types = getState().research.log.map((e) => e.type);
    expect(types).toEqual(['knowledge_check', 'lesson_answer', 'lesson_answer', 'budget_month', 'trade']);
    const plan = getState().research.log[2].data;
    expect(plan.question).toBeUndefined(); // My plan questions hold the user's own numbers
    const month = getState().research.log[3].data;
    expect(month).toMatchObject({ income: 1500, spent: 300, saved: 1200, hit: true });
  });

  it('exports JSON and CSV with no name, date of birth, goal name or notes', () => {
    joinResearch();
    logAnswer('l1.1', 'A "quoted", question', 3, true, 'review');
    addTxn('food', 300, 'Dinner with Sam');
    closeMonth();
    const s = getState();
    for (const out of [exportJson(s), exportCsv(s)]) for (const secret of ['Zoë', 'Secret', '1990', 'Rome', 'Sam']) expect(out).not.toContain(secret);
    const json = JSON.parse(exportJson(s));
    expect(json.participant_id).toBe(s.research.id);
    expect(json.events).toHaveLength(2);
    const lines = exportCsv(s).split('\n');
    expect(lines[0].split(',').slice(0, 3)).toEqual(['participant_id', 'timestamp', 'type']);
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('"A ""quoted"", question"');
  });

  it('never logs under-18s, even if switched on', () => {
    update((s) => void (s.dob = new Date().getFullYear() - 15 + '-01-01'));
    joinResearch();
    expect(getState().research.on).toBe(false);
    update((s) => void (s.research = { on: true, id: 'P-00000000', since: null, log: [] }));
    logAnswer('l1.1', 'Q', 1, true, 'lesson');
    addTxn('food', 10, '');
    closeMonth();
    expect(getState().research.log).toEqual([]);
  });

  it('withdrawing stops logging and deletes the ID and the log', () => {
    joinResearch();
    logAnswer('l1.1', 'Q', 1, true, 'lesson');
    leaveResearch();
    expect(getState().research).toEqual({ on: false, id: null, since: null, log: [] });
    logAnswer('l1.1', 'Q', 1, true, 'lesson');
    expect(getState().research.log).toEqual([]);
  });

  it('keeps only the newest events past the cap', () => {
    joinResearch();
    update((s) => void (s.research.log = Array.from({ length: MAX_EVENTS }, (_, i) => ({ t: String(i), type: 'trade' as const, data: {} }))));
    logAnswer('l1.1', 'newest', 1, true, 'lesson');
    const log = getState().research.log;
    expect(log).toHaveLength(MAX_EVENTS);
    expect(log[0].t).toBe('1');
    expect(log.at(-1)?.data.question).toBe('newest');
  });

  it('logs Scam Spotter answers only with consent, and never for under-18s', () => {
    logScam('parcel-fee', 'scam', true);
    expect(getState().research.log).toHaveLength(0);
    joinResearch();
    const before = getState().research.log.length;
    logScam('parcel-fee', 'scam', true);
    expect(getState().research.log.slice(before)).toMatchObject([{ type: 'scam_answer', data: { card: 'parcel-fee', choice: 'scam', correct: true } }]);
    update((s) => void (s.dob = new Date().getFullYear() - 15 + '-01-01'));
    const n = getState().research.log.length;
    logScam('prize', 'safe', false);
    expect(getState().research.log.length).toBe(n);
  });
});
