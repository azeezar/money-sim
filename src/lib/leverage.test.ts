import { describe, expect, it } from 'vitest';
import { freshAccount } from '../state/store';
import { priceAt } from './market';
import { leverageFor, liqPrice, place, processOrders, valueOf } from './trading';

const T = Date.UTC(2026, 10, 11, 12, 0, 0);

describe('leverage limits', () => {
  it('offers none, 2× and 5× to regular users, nothing on crypto, and the old levels only in the admin build', () => {
    expect(leverageFor('NOVA')).toEqual([1, 2, 5]);
    expect(leverageFor('WRLD')).toEqual([1, 2, 5]);
    expect(leverageFor('BTCX')).toEqual([1]);
    expect(leverageFor('NOVA', true)).toEqual([1, 2, 5, 25, 50]);
    expect(leverageFor('BTCX', true)).toEqual([1]);
  });

  it('refuses a new buy above 5×, or any leverage on crypto, but allows 5× on shares', () => {
    const a = freshAccount(100_000);
    expect(place(a, { sym: 'NOVA', side: 'buy', type: 'market', qty: 1, lev: 25 }, 0, T)).toMatchObject({ ok: false, msg: expect.stringMatching(/25× leverage is not available/) });
    expect(place(a, { sym: 'BTCX', side: 'buy', type: 'market', qty: 0.01, lev: 2 }, 0, T)).toMatchObject({ ok: false, msg: expect.stringMatching(/not available on BTCX/) });
    expect(place(a, { sym: 'NOVA', side: 'buy', type: 'limit', qty: 1, price: priceAt('NOVA', T) * 0.9, lev: 50 }, 0, T).ok).toBe(false);
    expect(place(a, { sym: 'NOVA', side: 'buy', type: 'market', qty: 1, lev: 5 }, 0, T).ok).toBe(true);
    expect(place(a, { sym: 'BTCX', side: 'buy', type: 'market', qty: 0.01 }, 0, T).ok).toBe(true);
  });

  it('keeps an existing 25× position working: valued on margin, sellable, and liquidated as before', () => {
    const px = priceAt('NOVA', T);
    const a = freshAccount(10_000);
    a.positions.NOVA = { qty: 10, avg: px, lev: 25 };
    expect(valueOf(a, T).invested).toBeCloseTo((10 * px) / 25, 6);
    expect(place(structuredClone(a), { sym: 'NOVA', side: 'sell', type: 'market', qty: 10 }, 0, T).ok).toBe(true);
    // A position whose liquidation price is already behind it closes on the next check.
    a.positions.NOVA = { qty: 10, avg: px * 1.2, lev: 25 };
    expect(liqPrice(px * 1.2, 25)).toBeGreaterThan(px);
    a.checked = T - 60_000;
    const fills = processOrders(a, 0, T);
    expect(fills.some((f) => f.note === 'Liquidated (25×)')).toBe(true);
    expect(a.positions.NOVA).toBeUndefined();
  });

  it('still fills a 25× order placed before the limits', () => {
    const px = priceAt('NOVA', T);
    const a = freshAccount(10_000);
    a.orders.push({ id: 'old', sym: 'NOVA', side: 'buy', type: 'limit', qty: 1, price: px * 1.005, placed: T - 3600_000, lev: 25 }); // just above the price, so it fills without being liquidated at once
    a.checked = T - 3600_000;
    processOrders(a, 0, T);
    expect(a.positions.NOVA?.lev).toBe(25);
  });
});
