import { describe, expect, it } from 'vitest';
import { SCAMS } from '../data/scams';
import { GOOD_SCORE, ROUND, deal, isRight, swipeChoice } from './scam';

describe('Scam Spotter', () => {
  it('deals a full round of different cards with at least two safe ones', () => {
    for (let i = 0; i < 20; i++) {
      const r = deal(SCAMS);
      expect(r).toHaveLength(ROUND);
      expect(new Set(r.map((c) => c.id)).size).toBe(ROUND);
      expect(r.filter((c) => !c.scam).length).toBeGreaterThanOrEqual(2);
    }
    expect(GOOD_SCORE).toBeLessThanOrEqual(ROUND);
  });

  it('reads swipes and marks answers', () => {
    expect(swipeChoice(-100)).toBe('scam');
    expect(swipeChoice(100)).toBe('safe');
    expect(swipeChoice(20)).toBeNull();
    const scam = SCAMS.find((c) => c.scam)!;
    expect(isRight(scam, 'scam')).toBe(true);
    expect(isRight(scam, 'safe')).toBe(false);
  });

  it('covers the asked-for themes, explains every card, and gives scams gentler words for under-18s', () => {
    for (const id of ['parcel-fee', 'safe-account', 'guaranteed', 'crypto-coach']) expect(SCAMS.some((c) => c.id === id)).toBe(true);
    expect(new Set(SCAMS.map((c) => c.id)).size).toBe(SCAMS.length);
    for (const c of SCAMS) {
      expect(c.signs.length, c.id).toBeGreaterThan(0);
      if (c.scam) expect(c.kidSigns?.length, c.id).toBeGreaterThan(0);
    }
  });

  it('names no real brands', () => {
    const real = /royal mail|hmrc|barclays|hsbc|lloyds|natwest|santander|monzo|revolut|amazon|paypal|apple|google|netflix|evri|dpd|\bups\b|fedex|coinbase|binance|bitcoin|tiktok|instagram|whatsapp|facebook|roblox|fortnite|steam/i;
    for (const c of SCAMS) expect(`${c.from} ${c.body} ${c.signs.join(' ')} ${c.kidSigns?.join(' ') ?? ''}`, c.id).not.toMatch(real);
  });
});
