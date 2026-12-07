import { beforeEach, describe, expect, it } from 'vitest';
import { nextMonth, planError } from './autoinvest';
import { DAY, priceAt } from './market';
import { clockOf, valueOf } from './trading';
import { forwardPortfolio, joinResearch, portfolioToToday, portfolioTrade, setPlan, startPortfolio, stopPlan } from '../state/actions';
import { defaultState, getState, hydrate, replaceState } from '../state/store';

describe('plan rules', () => {
  it('needs an amount in range and a split of whole percentages adding to 100', () => {
    expect(planError(100, [{ sym: 'WRLD', pct: 60 }, { sym: 'BOND', pct: 40 }])).toBeNull();
    expect(planError(0, [{ sym: 'WRLD', pct: 100 }])).toMatch(/amount/);
    expect(planError(100, [])).toMatch(/at least one/);
    expect(planError(100, [{ sym: 'WRLD', pct: 60 }, { sym: 'BOND', pct: 30 }])).toMatch(/90%/);
    expect(planError(100, [{ sym: 'WRLD', pct: 50 }, { sym: 'WRLD', pct: 50 }])).toMatch(/once/);
    expect(planError(100, [{ sym: 'WRLD', pct: 99.5 }, { sym: 'BOND', pct: 0.5 }])).toMatch(/whole/);
  });
  it('runs on the same day each month, even across month ends', () => {
    const jan = new Date(2027, 0, 28, 9).getTime();
    const feb = new Date(nextMonth(jan, 28));
    expect([feb.getMonth(), feb.getDate(), feb.getHours()]).toEqual([1, 28, 9]);
    expect(new Date(nextMonth(feb.getTime(), 28)).getMonth()).toBe(2);
  });
});

describe('monthly auto-invest', () => {
  beforeEach(() => {
    replaceState({ ...defaultState(), onboarded: true, dob: '1990-01-01' });
    startPortfolio(1000);
  });

  it('pays in and buys the split straight away, then nothing more until a month has passed', () => {
    setPlan(200, [{ sym: 'WRLD', pct: 75 }, { sym: 'BOND', pct: 25 }]);
    const s = getState();
    const now = clockOf(s.portfolio);
    expect(s.invest.paidIn).toBe(200);
    expect(s.portfolio.cash).toBeCloseTo(1000, 0);
    expect(s.portfolio.positions.WRLD.qty * priceAt('WRLD', now)).toBeCloseTo(150, 0);
    expect(s.portfolio.positions.BOND.qty * priceAt('BOND', now)).toBeCloseTo(50, 0);
    expect(s.invest.points).toHaveLength(1);
    expect(s.invest.points[0].paidIn).toBe(1200);
  });

  it('keeps running through fast-forward, and Back to today undoes all of it', () => {
    portfolioTrade('MSXF', 'buy', 100);
    setPlan(100, [{ sym: 'WRLD', pct: 100 }]);
    const before = structuredClone(getState());
    const r = forwardPortfolio(365 * DAY);
    expect(r.runs).toBe(12);
    const s = getState();
    expect(s.invest.paidIn).toBe(1300);
    expect(s.invest.points).toHaveLength(13);
    expect(s.invest.points.at(-1)!.paidIn).toBe(2300);
    expect(valueOf(s.portfolio, clockOf(s.portfolio)).value).toBeCloseTo(r.after, 6);
    portfolioToToday();
    const back = getState();
    expect(back.invest).toEqual(before.invest);
    expect(back.portfolio.positions).toEqual(before.portfolio.positions);
    expect(back.portfolio.offset).toBe(0);
  });

  it('logs every auto-invest buy, in order, when research mode is on', () => {
    joinResearch();
    setPlan(100, [{ sym: 'WRLD', pct: 50 }, { sym: 'BOND', pct: 50 }]);
    forwardPortfolio(70 * DAY); // two more months, whatever their lengths
    const trades = getState().research.log.filter((e) => e.type === 'trade');
    expect(trades).toHaveLength(6);
    expect(trades.map((e) => e.data.symbol)).toEqual(['WRLD', 'BOND', 'WRLD', 'BOND', 'WRLD', 'BOND']);
    expect(trades.every((e) => e.data.note === 'Auto-invest')).toBe(true);
  });

  it('stops when asked, starts clean after a portfolio reset, and old saves get an empty plan', () => {
    setPlan(100, [{ sym: 'WRLD', pct: 100 }]);
    stopPlan();
    expect(forwardPortfolio(90 * DAY).runs).toBe(0);
    startPortfolio(500);
    expect(getState().invest).toEqual({ plan: null, paidIn: 0, points: [] });
    expect(hydrate({ ...defaultState(), invest: undefined }).invest).toEqual({ plan: null, paidIn: 0, points: [] });
  });
});
