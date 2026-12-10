import { describe, expect, it } from 'vitest';
import { FORMS, NOT_SURE, type Path } from '../data/knowledge';
import { saveCheck, setLessonPath } from '../state/actions';
import { defaultState, getState, hydrate, replaceState, update } from '../state/store';
import type { State } from '../state/types';
import { byPath, checkDue, checkPath, formFor, lessonPath, makeResult, pathFromQuiz, score, switchOffer, topicsOf } from './knowledge';
import { LADDER } from './config';

const PATHS: Path[] = ['starter', 'confident'];
const words = (t: string) => t.split(/\s+/).length;
const withKnow = (know?: string): State => hydrate({ ...defaultState(), onboarded: true, quiz: { why: '', when: '', drop: '', ...(know && { know }) } });

describe('knowledge check forms', () => {
  it('each path has two matched forms: 10 questions, same topic in each slot, different wording', () => {
    for (const p of PATHS) {
      const { A, B } = FORMS[p];
      expect(A).toHaveLength(10);
      expect(B).toHaveLength(10);
      A.forEach((q, i) => {
        expect(B[i].topic, `${p} ${i}`).toBe(q.topic);
        expect(B[i].q).not.toBe(q.q);
      });
      for (const q of [...A, ...B]) expect(new Set(q.o).size).toBe(4);
    }
  });
  it('covers the asked-for topics on each path', () => {
    expect(new Set(FORMS.starter.A.map((q) => q.topic))).toEqual(new Set(['saving', 'interest', 'inflation', 'needs', 'emergency', 'scams']));
    expect(new Set(FORMS.confident.A.map((q) => q.topic))).toEqual(new Set(['interest', 'inflation', 'diversification', 'isa', 'fees', 'risk']));
  });
  it('uses plain, short wording: about 15 words a question, 4 short options', () => {
    for (const p of PATHS)
      for (const q of [...FORMS[p].A, ...FORMS[p].B]) {
        expect(words(q.q), q.q).toBeLessThanOrEqual(15);
        for (const o of q.o) expect(words(o), o).toBeLessThanOrEqual(6);
      }
  });
  it('scores index 0 as correct and Not sure as wrong, by topic', () => {
    const r = score({ path: 'confident', form: 'A' }, [0, 0, 1, 0, 2, 0, 0, 3, 0, NOT_SURE]);
    expect(r.total).toBe(6);
    expect(r.byTopic.interest).toEqual([2, 2]);
    expect(r.byTopic.inflation).toEqual([1, 2]);
    expect(r.byTopic.risk).toEqual([1, 2]);
  });
  it('labels results saved before paths with the original topics', () => {
    expect(topicsOf({ form: 'A' }).slice(-2)).toEqual(['budgeting', 'budgeting']);
  });
});

describe('paths', () => {
  it('follows the sign-up answer: new is Starter, some or good is Confident', () => {
    expect(pathFromQuiz('new')).toBe('starter');
    expect(pathFromQuiz(undefined)).toBe('starter');
    expect(pathFromQuiz('some')).toBe('confident');
    expect(pathFromQuiz('good')).toBe('confident');
    expect(checkPath(withKnow('good'))).toBe('confident');
  });
  it('keeps the second check on the first check’s path and the other form, even after a lesson switch', () => {
    const s = withKnow('new');
    s.checks.pre = makeResult(s, checkPath(s), formFor(s, 'pre'), Array(10).fill(0), 3);
    expect(s.checks.pre).toMatchObject({ path: 'starter', form: 'A', score: 10 });
    s.learnPath = 'confident';
    s.quiz.know = 'good';
    expect(checkPath(s)).toBe('starter');
    expect(formFor(s, 'post')).toBe('B');
    // Old results with no path continue on Confident, the closest match to the original wording.
    delete s.checks.pre.path;
    expect(checkPath(s)).toBe('confident');
  });
  it('offers a lesson switch only for a very high Starter or very low Confident score', () => {
    const s = withKnow('new');
    expect(switchOffer(s, makeResult(s, 'starter', 'A', Array(10).fill(0), 3))).toBe('confident');
    expect(switchOffer(s, makeResult(s, 'starter', 'A', [...Array(8).fill(0), 1, 1], 3))).toBeNull();
    const c = withKnow('some');
    expect(switchOffer(c, makeResult(c, 'confident', 'A', Array(10).fill(NOT_SURE), 3))).toBe('starter');
    expect(switchOffer(c, makeResult(c, 'confident', 'A', [...Array(5).fill(0), ...Array(5).fill(1)], 3))).toBeNull();
    c.learnPath = 'starter';
    expect(switchOffer(c, makeResult(c, 'confident', 'A', Array(10).fill(1), 3))).toBeNull(); // already switched
  });
  it('switching lessons changes where Learn starts, never the check path or saved results', () => {
    replaceState(withKnow('new'));
    saveCheck('pre', makeResult(getState(), 'starter', 'A', Array(10).fill(0), 3));
    setLessonPath('confident');
    expect(lessonPath(getState())).toBe('confident');
    expect(getState().xp).toBeGreaterThanOrEqual(60);
    expect(checkPath(getState())).toBe('starter');
    expect(getState().checks.pre?.path).toBe('starter');
    expect(byPath(getState(), LADDER)[0].id).not.toBe('novice');
    setLessonPath('starter');
    expect(byPath(getState(), LADDER)[0].id).toBe('novice');
  });
});

describe('when the check is due', () => {
  it('is due once for a new or existing save, then again only after 5 more lessons, on the other form', () => {
    const s = hydrate({ ...defaultState(), onboarded: true, done: { 'l1.1': true, 'l1.2': true } });
    expect(s.checks).toEqual({});
    expect(checkDue(s)).toBe('pre');
    s.checks.pre = makeResult(s, 'starter', 'A', Array(10).fill(0), 3);
    expect(s.checks.pre.lessons).toBe(2);
    expect(checkDue(s)).toBeNull();
    for (const id of ['l2.1', 'l2.2', 'l3.1', 'l3.2']) s.done[id] = true;
    expect(checkDue(s)).toBeNull();
    s.done['l4.1'] = true;
    expect(checkDue(s)).toBe('post');
    expect(formFor(s, 'post')).toBe('B');
    s.checks.post = makeResult(s, 'starter', 'B', Array(10).fill(1), 4);
    expect(checkDue(s)).toBeNull();
  });
  it('never overwrites a saved result', () => {
    update((s) => void (s.checks = {}));
    saveCheck('pre', makeResult(getState(), 'starter', 'A', Array(10).fill(0), 2));
    saveCheck('pre', makeResult(getState(), 'starter', 'A', Array(10).fill(1), 5));
    expect(getState().checks.pre?.score).toBe(10);
  });
});
