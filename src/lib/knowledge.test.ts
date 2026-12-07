import { describe, expect, it } from 'vitest';
import { FORMS } from '../data/knowledge';
import { saveCheck } from '../state/actions';
import { defaultState, getState, hydrate, update } from '../state/store';
import { checkDue, formFor, makeResult, score } from './knowledge';

describe('knowledge check forms', () => {
  it('has two matched forms: 10 questions each, same topic in each slot, different wording', () => {
    expect(FORMS.A).toHaveLength(10);
    expect(FORMS.B).toHaveLength(10);
    FORMS.A.forEach((q, i) => {
      expect(FORMS.B[i].topic).toBe(q.topic);
      expect(FORMS.B[i].q).not.toBe(q.q);
    });
    for (const q of [...FORMS.A, ...FORMS.B]) expect(new Set(q.o).size).toBe(4);
    expect(new Set(FORMS.A.map((q) => q.topic))).toEqual(new Set(['interest', 'inflation', 'diversification', 'risk', 'isa', 'budgeting']));
  });
  it('scores index 0 as correct, overall and by topic', () => {
    const r = score('A', [0, 0, 1, 0, 2, 0, 0, 3, 0, 1]);
    expect(r.total).toBe(6);
    expect(r.byTopic.interest).toEqual([2, 2]);
    expect(r.byTopic.inflation).toEqual([1, 2]);
    expect(r.byTopic.budgeting).toEqual([1, 2]);
  });
});

describe('when the check is due', () => {
  it('is due once for a new or existing save, then again only after 5 more lessons, on the other form', () => {
    const s = hydrate({ ...defaultState(), onboarded: true, done: { 'l1.1': true, 'l1.2': true } });
    expect(s.checks).toEqual({});
    expect(checkDue(s)).toBe('pre');
    s.checks.pre = makeResult(s, 'A', Array(10).fill(0), 3);
    expect(s.checks.pre.lessons).toBe(2);
    expect(checkDue(s)).toBeNull();
    for (const id of ['l2.1', 'l2.2', 'l3.1', 'l3.2']) s.done[id] = true;
    expect(checkDue(s)).toBeNull();
    s.done['l4.1'] = true;
    expect(checkDue(s)).toBe('post');
    expect(formFor(s, 'post')).toBe('B');
    s.checks.post = makeResult(s, 'B', Array(10).fill(1), 4);
    expect(checkDue(s)).toBeNull();
  });
  it('never overwrites a saved result', () => {
    update((s) => void (s.checks = {}));
    saveCheck('pre', makeResult(getState(), 'A', Array(10).fill(0), 2));
    saveCheck('pre', makeResult(getState(), 'A', Array(10).fill(1), 5));
    expect(getState().checks.pre?.score).toBe(10);
  });
});
