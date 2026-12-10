import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { MINUTES, minuteFor } from '../data/minute';
import { doMinute, finishLesson } from '../state/actions';
import { defaultState, getState, replaceState } from '../state/store';
import { backupDue, bumpWeek, recap, recapLines, weekStart } from './daily';
import { dayKey } from './format';
import { nextStep } from './goal';

beforeEach(() => replaceState({ ...defaultState(), onboarded: true, dob: '1990-01-01' }));

describe('money minute', () => {
  it('keeps the streak alive once a day, with no XP', () => {
    replaceState({ ...getState(), streak: 4, lastDay: dayKey(1), xp: 10 });
    doMinute();
    doMinute();
    expect([getState().streak, getState().xp, getState().minute]).toEqual([5, 10, dayKey()]);
  });
  it('has short questions with a valid answer, the same one all day', () => {
    for (const m of MINUTES) expect(m.a).toBeLessThan(m.o.length);
    expect(minuteFor('2026-12-10')).toBe(minuteFor('2026-12-10'));
  });
});

describe('weekly recap', () => {
  it('starts weeks on Monday and counts lessons and XP afresh each week', () => {
    expect(new Date(weekStart(new Date(2026, 11, 10)) + 'T12:00').getDay()).toBe(1);
    const s = { ...getState(), week: { start: '2000-01-03', lessons: 9, xp: 900 } };
    bumpWeek(s, 'xp', 5);
    expect(s.week).toEqual({ start: weekStart(), lessons: 0, xp: 5 });
    finishLesson('l1.1', 1, false);
    expect(getState().week?.lessons).toBe(1);
    expect(getState().week?.xp).toBeGreaterThan(0);
  });
  it('shares counts only: no name, goal or amounts', () => {
    const s = { ...getState(), name: 'Alex', goal: { name: 'Bali trip', target: 900, saved: 123 }, budget: { ...getState().budget, income: 1500 } };
    const text = recapLines(recap(s)).join(' ');
    expect(text).not.toMatch(/Alex|Bali|£|\d{3}/);
    expect(text).toMatch(/Budget (on|over) plan/);
  });
});

describe('backup reminder', () => {
  it('appears after a week of use until copied or dismissed', () => {
    const s = { ...getState(), since: '2026-12-01' };
    expect(backupDue(s, '2026-12-07')).toBe(false);
    expect(backupDue(s, '2026-12-08')).toBe(true);
    expect(backupDue({ ...s, seen: { backupTip: true } }, '2026-12-20')).toBe(false);
  });
});

describe('smart next step', () => {
  it('puts due reviews first, then My plan, then a budget that is not set up', () => {
    const s = getState();
    const k = `l1.1|${(LESSONS.novice[0].steps({} as never).find((x) => x.k === 'mc') as { q: string }).q}`;
    expect(nextStep({ ...s, missed: [{ k, due: dayKey(), stage: 0 }] }).kind).toBe('review'); // before My plan
    expect(nextStep(s).kind).toBe('lesson');
  });
});

describe('colour contrast', () => {
  // WCAG relative luminance and contrast ratio.
  const lum = (hex: string) => {
    const c = hex.match(/\w\w/g)!.map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  it('keeps muted and body text at 4.5:1 or more on every background, in every theme and look', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    const themes = [...css.matchAll(/--bg: (#\w{6}); --soft: (#\w{6}); --surface: (#\w{6}); --ink: (#\w{6}); --muted: (#\w{6})/g)];
    expect(themes.length).toBe(4);
    for (const [, bg, soft, surface, ink, muted] of themes) for (const back of [bg, soft, surface]) for (const fg of [ink, muted]) expect(ratio(fg, back), `${fg} on ${back}`).toBeGreaterThanOrEqual(4.5);
  });
});
