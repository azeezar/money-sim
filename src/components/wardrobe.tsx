import type { PerkId } from '../lib/perks';
import type { ReactNode } from 'react';
import type { Look, MascotId, Slot, State } from '../state/types';

/** Where accessories sit on each mascot, on the shared 64×64 grid. */
export interface Anchor {
  /** Top of the head, where a hat's brim sits. */
  top: number;
  eyeY: number;
  /** Half the distance between the eyes. */
  eyeDX: number;
  eyeR: number;
  /** Where a collar sits. */
  neck: number;
}

export const ANCHOR: Record<MascotId, Anchor> = {
  cat: { top: 13, eyeY: 33, eyeDX: 9, eyeR: 5.5, neck: 57 },
  fox: { top: 21, eyeY: 33, eyeDX: 8, eyeR: 5, neck: 56 },
  frog: { top: 14, eyeY: 21, eyeDX: 14, eyeR: 8, neck: 57 },
  panda: { top: 12, eyeY: 33, eyeDX: 9.5, eyeR: 6, neck: 58 },
  penguin: { top: 7, eyeY: 24.5, eyeDX: 7, eyeR: 5.5, neck: 41 },
  robot: { top: 16, eyeY: 33, eyeDX: 7, eyeR: 5, neck: 56 },
};

export interface Item {
  id: string;
  slot: Slot;
  name: string;
  /** Lifetime XP needed to unlock. */
  xp: number;
  /** Bought once with this many stars, instead of XP. */
  stars?: number;
  /** Unlocked by earning this badge (see data/badges). */
  badge?: string;
  /** A small reward while worn (see lib/perks). */
  perk?: PerkId;
  /** CSS filter for colour styles. */
  filter?: string;
  /** Hats, eyewear, face and neckwear draw on the head; backgrounds on the full 64×64 grid; held items around (0, 0), in the paw. */
  draw?: (a: Anchor) => ReactNode;
}

export type Rarity = 'Common' | 'Rare' | 'Epic';
/** From how hard it is to get: badges, big star prices and high XP are Epic. */
export const rarity = (i: Item): Rarity => (i.badge || (i.stars ?? 0) >= 25 || i.xp >= 200 ? 'Epic' : i.perk || i.stars || i.xp >= 80 ? 'Rare' : 'Common');

const OUT = '#2a2140';
const L = { stroke: OUT, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const SLOTS: { slot: Slot; name: string }[] = [
  { slot: 'color', name: 'Colour' },
  { slot: 'bg', name: 'Background' },
  { slot: 'hat', name: 'Hats' },
  { slot: 'face', name: 'Face details' },
  { slot: 'eyes', name: 'Eyewear' },
  { slot: 'neck', name: 'Neckwear' },
  { slot: 'held', name: 'Held item' },
];

export const ITEMS: Item[] = [
  { id: 'classic', slot: 'color', name: 'Classic', xp: 0 },
  { id: 'mint', slot: 'color', name: 'Mint', xp: 25, filter: 'hue-rotate(110deg)' },
  { id: 'ocean', slot: 'color', name: 'Ocean', xp: 70, filter: 'hue-rotate(190deg)' },
  { id: 'berry', slot: 'color', name: 'Berry', xp: 110, filter: 'hue-rotate(280deg) saturate(1.3)' },
  { id: 'gold', slot: 'color', name: 'Gold', xp: 180, filter: 'sepia(0.9) saturate(3) hue-rotate(-12deg) brightness(1.05)' },
  { id: 'galaxy', slot: 'color', name: 'Galaxy', xp: 300, filter: 'invert(0.88) hue-rotate(200deg) saturate(1.6)' },
  { id: 'peach', slot: 'color', name: 'Peach', xp: 45, filter: 'hue-rotate(330deg) saturate(0.8) brightness(1.08)' },
  { id: 'lime', slot: 'color', name: 'Lime', xp: 140, filter: 'hue-rotate(60deg) saturate(1.2)' },
  { id: 'mono', slot: 'color', name: 'Pencil', xp: 0, stars: 15, filter: 'grayscale(1) contrast(1.1)' },
  { id: 'candy', slot: 'color', name: 'Candy', xp: 0, badge: 'streak3', filter: 'hue-rotate(300deg) saturate(1.8) brightness(1.05)' },

  { id: 'none', slot: 'bg', name: 'Nothing', xp: 0 },
  { id: 'snowhill', slot: 'bg', name: 'Snowy hill', xp: 260, perk: 'longFreeze', draw: () => <><circle cx="32" cy="34" r="30" fill="#dceeff" /><path d="M2 44q20-14 34-4t26 2v8a30 30 0 0 1-60 0z" fill="#fff" stroke="#b8d4f0" strokeWidth="1.2" />{[[12, 14], [26, 8], [44, 16], [54, 28], [8, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.3" fill="#fff" stroke="#b8d4f0" strokeWidth="0.6" />)}</> },
  { id: 'sunset', slot: 'bg', name: 'Sunset', xp: 55, draw: () => <><circle cx="32" cy="34" r="30" fill="#ffd0a8" /><circle cx="32" cy="44" r="11" fill="#ff8a5c" /><path d="M2 46h60v4a30 30 0 0 1-60 0z" fill="#7a5ab8" /></> },
  { id: 'city', slot: 'bg', name: 'City lights', xp: 0, stars: 20, draw: () => <><circle cx="32" cy="34" r="30" fill="#3b2f6b" /><path d="M6 50V36h8v-6h7v12h6V28h9v10h6v-8h8v20z" fill="#5a4a9a" />{[[10, 40], [17, 34], [31, 32], [33, 40], [44, 36], [51, 40]].map(([x, y]) => <rect key={x + '' + y} x={x} y={y} width="2" height="2" fill="#ffd23f" />)}</> },
  { id: 'sunny', slot: 'bg', name: 'Sunny', xp: 15, draw: () => <><circle cx="32" cy="34" r="30" fill="#ffe7a3" /><circle cx="50" cy="14" r="6" fill="#ffc93c" /></> },
  { id: 'meadow', slot: 'bg', name: 'Meadow', xp: 90, draw: () => <><circle cx="32" cy="34" r="30" fill="#cdeefc" /><path d="M2 46q15-8 30 0t30 0v6a30 30 0 0 1-60 0z" fill="#8fd694" /></> },
  { id: 'night', slot: 'bg', name: 'Starry night', xp: 160, draw: () => <><circle cx="32" cy="34" r="30" fill="#2d2f6b" />{[[12, 18], [50, 12], [56, 30], [8, 38], [22, 8]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.4" fill="#fff6c8" />)}<path d="M48 22a6 6 0 1 1-5-9 5 5 0 0 0 5 9z" fill="#fff6c8" /></> },
  { id: 'coins', slot: 'bg', name: 'Coin shower', xp: 0, badge: 'month', draw: () => <><circle cx="32" cy="34" r="30" fill="#fff1d6" />{[[10, 14], [52, 10], [56, 40], [6, 44], [30, 6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#ffd23f" stroke="#c99a12" strokeWidth="1" />)}</> },
  { id: 'confetti', slot: 'bg', name: 'Confetti', xp: 0, stars: 25, draw: () => <><circle cx="32" cy="34" r="30" fill="#f3e8ff" />{[[10, 16, '#ff6b8a'], [52, 12, '#4a7dff'], [56, 42, '#46c28a'], [6, 40, '#ffb81f'], [28, 6, '#ff6b8a'], [44, 6, '#46c28a']].map(([x, y, c]) => <rect key={x} x={x} y={y} width="4" height="2" rx="1" fill={c as string} transform={`rotate(${(x as number) * 7} ${x} ${y})`} />)}</> },

  { id: 'none', slot: 'hat', name: 'No hat', xp: 0 },
  {
    id: 'cap', slot: 'hat', name: 'Cap', xp: 20,
    draw: ({ top: t }) => (
      <>
        <path d={`M20 ${t + 2}q12-16 24 0z`} fill="#4a7dff" {...L} />
        <path d={`M40 ${t + 1}h12q2 3-2 4H42z`} fill="#3460d6" {...L} />
        <circle cx="32" cy={t - 6} r="1.8" fill="#fff" />
      </>
    ),
  },
  {
    id: 'beanie', slot: 'hat', name: 'Beanie', xp: 40,
    draw: ({ top: t }) => (
      <>
        <path d={`M19 ${t + 3}q13-22 26 0z`} fill="#ff6b8a" {...L} />
        <rect x="18" y={t} width="28" height="6" rx="3" fill="#e0476a" {...L} />
        <circle cx="32" cy={t - 13} r="4" fill="#fff" {...L} />
      </>
    ),
  },
  {
    id: 'party', slot: 'hat', name: 'Party hat', xp: 60,
    draw: ({ top: t }) => (
      <>
        <path d={`M24 ${t + 2}L32 ${t - 18}l8 ${20}z`} fill="#ffb81f" {...L} />
        <path d={`M27 ${t - 5}l9 3M29 ${t - 11}l6 2`} fill="none" stroke="#ff6b8a" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy={t - 19} r="3" fill="#7fe8c0" {...L} />
      </>
    ),
  },
  {
    id: 'tophat', slot: 'hat', name: 'Top hat', xp: 120,
    draw: ({ top: t }) => (
      <>
        <rect x="23" y={t - 15} width="18" height="16" rx="2" fill="#2f2a3d" {...L} />
        <rect x="23" y={t - 6} width="18" height="4" fill="#ff6b8a" />
        <rect x="16" y={t} width="32" height="4" rx="2" fill="#2f2a3d" {...L} />
      </>
    ),
  },
  {
    id: 'crown', slot: 'hat', name: 'Crown', xp: 270,
    draw: ({ top: t }) => (
      <>
        <path d={`M20 ${t + 3}l-1-14 7 6 6-9 6 9 7-6-1 14z`} fill="#ffd23f" {...L} />
        <circle cx="32" cy={t - 3} r="2" fill="#ff4d6d" />
        <circle cx="24" cy={t - 1} r="1.6" fill="#4a7dff" />
        <circle cx="40" cy={t - 1} r="1.6" fill="#4a7dff" />
      </>
    ),
  },

  {
    id: 'beret', slot: 'hat', name: 'Beret', xp: 90,
    draw: ({ top: t }) => (
      <>
        <ellipse cx="30" cy={t - 1} rx="15" ry="6" fill="#c9304f" {...L} />
        <path d={`M30 ${t - 7}v-3`} {...L} strokeWidth="2.4" />
      </>
    ),
  },
  {
    id: 'grad', slot: 'hat', name: 'Graduation cap', xp: 0, badge: 'novice',
    draw: ({ top: t }) => (
      <>
        <path d={`M22 ${t + 2}v-6h20v6z`} fill="#2f2a3d" {...L} />
        <path d={`M14 ${t - 6}l18-7 18 7-18 7z`} fill="#2f2a3d" {...L} />
        <path d={`M44 ${t - 5}v9`} stroke="#ffd23f" strokeWidth="1.6" />
        <circle cx="44" cy={t + 5} r="1.8" fill="#ffd23f" />
      </>
    ),
  },
  {
    id: 'chef', slot: 'hat', name: 'Chef hat', xp: 0, stars: 20,
    draw: ({ top: t }) => (
      <>
        <path d={`M22 ${t + 2}v-8a7 7 0 0 1 4-13 7 7 0 0 1 12 0 7 7 0 0 1 4 13v8z`} fill="#fff" {...L} />
        <path d={`M22 ${t - 2}h20`} {...L} />
      </>
    ),
  },

  { id: 'none', slot: 'face', name: 'Nothing', xp: 0 },
  {
    id: 'sparkle', slot: 'face', name: 'Sparkle cheeks', xp: 40, perk: 'xpGift',
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => [-1, 1].map((k) => <path key={k} d="M0-3l.9 2.1 2.1.9-2.1.9L0 3l-.9-2.1L-3 0l2.1-.9z" transform={`translate(${32 + k * (d + r * 0.6)} ${y + r + 3})`} fill="#ffd23f" stroke={OUT} strokeWidth="0.7" />),
  },
  {
    id: 'paint', slot: 'face', name: 'Face paint', xp: 95,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => [-1, 1].map((k) => <path key={k} d={`M${32 + k * (d + r * 0.2)} ${y + r + 1.5}h${k * 5}M${32 + k * (d + r * 0.2)} ${y + r + 4}h${k * 5}`} stroke={k < 0 ? '#4a7dff' : '#ff4d6d'} strokeWidth="1.6" strokeLinecap="round" />),
  },
  {
    id: 'rainbow', slot: 'face', name: 'Rainbow cheeks', xp: 210,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => [-1, 1].map((k) => <g key={k} fill="none" strokeWidth="1.3" strokeLinecap="round">{['#ff4d6d', '#ffd23f', '#46c28a'].map((c, j) => <path key={c} d={`M${32 + k * (d + r * 0.6) - 3 + j * 0.8} ${y + r + 4}a${3 - j * 0.8} ${3 - j * 0.8} 0 0 1 ${6 - j * 1.6} 0`} stroke={c} />)}</g>),
  },
  {
    id: 'heart', slot: 'face', name: 'Heart sticker', xp: 0, stars: 15,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => <path d="M0 3C-5-1-3.5-5.5 0-2.8 3.5-5.5 5-1 0 3z" transform={`translate(${32 + d + r * 0.6} ${y + r + 3})`} fill="#ff6b8a" stroke={OUT} strokeWidth="0.9" strokeLinejoin="round" />,
  },
  {
    id: 'blush', slot: 'face', name: 'Rosy cheeks', xp: 5,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => [-1, 1].map((k) => <ellipse key={k} cx={32 + k * (d + r * 0.6)} cy={y + r + 3} rx="3.2" ry="2" fill="#ff8fa3" opacity="0.7" />),
  },
  {
    id: 'freckles', slot: 'face', name: 'Freckles', xp: 65,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => [-1, 1].flatMap((k) => [0, 1, 2].map((j) => <circle key={`${k}${j}`} cx={32 + k * (d + r * 0.4 + j * 2 - 2)} cy={y + r + 2 + (j % 2) * 2} r="0.9" fill="#a0522d" />)),
  },
  {
    id: 'plaster', slot: 'face', name: 'Plaster', xp: 0, badge: 'first',
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <g transform={`rotate(-25 ${32 + d + 2} ${y + r + 3})`}>
        <rect x={32 + d - 3} y={y + r + 1} width="10" height="4" rx="2" fill="#f5c89a" stroke={OUT} strokeWidth="1.2" />
        <rect x={32 + d} y={y + r + 1.6} width="3.5" height="2.8" fill="#e9b07c" />
      </g>
    ),
  },
  {
    id: 'sticker', slot: 'face', name: 'Star sticker', xp: 0, stars: 10,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <path d="M0-4l1.2 2.6 2.8.3-2.1 1.9.6 2.8L0 2.2l-2.5 1.4.6-2.8L-4-1.1l2.8-.3z" transform={`translate(${32 - d - r * 0.6} ${y + r + 3}) scale(0.9)`} fill="#ffd23f" stroke={OUT} strokeWidth="1" strokeLinejoin="round" />
    ),
  },

  { id: 'none', slot: 'eyes', name: 'No eyewear', xp: 0 },
  {
    id: 'reading', slot: 'eyes', name: 'Reading glasses', xp: 120, perk: 'extraHint',
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <g fill="#ffffff33" stroke="#8a4b2a" strokeWidth="2">
        <rect x={32 - d - r} y={y - r * 0.2} width={2 * r} height={r * 1.2} rx={r * 0.4} />
        <rect x={32 + d - r} y={y - r * 0.2} width={2 * r} height={r * 1.2} rx={r * 0.4} />
        <path d={`M${32 - d + r} ${y + r * 0.2}h${2 * (d - r)}`} fill="none" />
      </g>
    ),
  },
  {
    id: 'round', slot: 'eyes', name: 'Round specs', xp: 30,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <g fill="none" stroke={OUT} strokeWidth="2">
        <circle cx={32 - d} cy={y} r={r} fill="#ffffff33" />
        <circle cx={32 + d} cy={y} r={r} fill="#ffffff33" />
        <path d={`M${32 - d + r} ${y}h${2 * (d - r)}`} />
      </g>
    ),
  },
  {
    id: 'shades', slot: 'eyes', name: 'Shades', xp: 80,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <>
        <path d={`M${32 - d - r - 1} ${y - r + 1}h${2 * (d + r + 1)}`} {...L} strokeWidth="2.4" />
        <rect x={32 - d - r} y={y - r + 1} width={2 * r} height={r * 1.5} rx={r * 0.6} fill="#1b1730" {...L} />
        <rect x={32 + d - r} y={y - r + 1} width={2 * r} height={r * 1.5} rx={r * 0.6} fill="#1b1730" {...L} />
        <path d={`M${32 - d - r / 2} ${y - r / 3}l2-1.5`} stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: 'hearts', slot: 'eyes', name: 'Heart specs', xp: 150,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <>
        <path d={`M${32 - d} ${y}h${2 * d}`} {...L} />
        {[32 - d, 32 + d].map((cx) => (
          <path key={cx} d="M0 4C-7-1-5-8 0-4 5-8 7-1 0 4z" transform={`translate(${cx} ${y}) scale(${r / 4.5})`} fill="#ff4d6d" stroke={OUT} strokeWidth={2 / (r / 4.5)} strokeLinejoin="round" />
        ))}
      </>
    ),
  },
  {
    id: 'visor', slot: 'eyes', name: 'Visor', xp: 0, stars: 20,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => <rect x={32 - d - r - 1} y={y - r * 0.7} width={2 * (d + r + 1)} height={r * 1.4} rx={r * 0.7} fill="#4ad1ff88" stroke={OUT} strokeWidth="2" />,
  },
  {
    id: 'monocle', slot: 'eyes', name: 'Monocle', xp: 200,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <>
        <circle cx={32 + d} cy={y} r={r + 0.5} fill="#ffffff44" stroke="#ffd23f" strokeWidth="2.4" />
        <path d={`M${32 + d + r * 0.7} ${y + r * 0.7}q3 8-2 14`} fill="none" stroke="#ffd23f" strokeWidth="1.4" />
      </>
    ),
  },

  {
    id: 'goggles', slot: 'eyes', name: 'Swim goggles', xp: 0, stars: 15,
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <>
        <path d={`M${32 - d - r - 4} ${y}h${2 * (d + r + 4)}`} stroke="#46c28a" strokeWidth="2.4" strokeLinecap="round" />
        {[32 - d, 32 + d].map((cx) => <ellipse key={cx} cx={cx} cy={y} rx={r + 0.8} ry={r} fill="#7fd8ff66" stroke="#2e9a6a" strokeWidth="2.2" />)}
      </>
    ),
  },
  {
    id: 'stars', slot: 'eyes', name: 'Star specs', xp: 0, badge: 'perfect',
    draw: ({ eyeY: y, eyeDX: d, eyeR: r }) => (
      <>
        <path d={`M${32 - d} ${y}h${2 * d}`} {...L} />
        {[32 - d, 32 + d].map((cx) => (
          <path key={cx} d="M0-4l1.2 2.6 2.8.3-2.1 1.9.6 2.8L0 2.2l-2.5 1.4.6-2.8L-4-1.1l2.8-.3z" transform={`translate(${cx} ${y}) scale(${r / 3.2})`} fill="#ffd23f" stroke={OUT} strokeWidth={1.6 / (r / 3.2)} strokeLinejoin="round" />
        ))}
      </>
    ),
  },

  { id: 'none', slot: 'neck', name: 'Nothing', xp: 0 },
  {
    id: 'snowscarf', slot: 'neck', name: 'Snowflake scarf', xp: 120, perk: 'freezeGift',
    draw: ({ neck: n }) => (
      <>
        <rect x="15" y={n - 4} width="34" height="7" rx="3.5" fill="#7fc4ff" {...L} />
        <path d={`M22 ${n + 1}l-2 10h6l1-9z`} fill="#7fc4ff" {...L} />
        {[24, 32, 40].map((x) => <path key={x} d={`M${x - 2} ${n - 0.5}h4M${x} ${n - 2.5}v4`} stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />)}
      </>
    ),
  },
  {
    id: 'bowtie', slot: 'neck', name: 'Bow tie', xp: 10,
    draw: ({ neck: n }) => (
      <>
        <path d={`M32 ${n}l-9-5v10zM32 ${n}l9-5v10z`} fill="#ff4d6d" {...L} />
        <circle cx="32" cy={n} r="2.4" fill="#c9304f" {...L} />
      </>
    ),
  },
  {
    id: 'scarf', slot: 'neck', name: 'Scarf', xp: 50,
    draw: ({ neck: n }) => (
      <>
        <rect x="15" y={n - 4} width="34" height="7" rx="3.5" fill="#46c28a" {...L} />
        <path d={`M40 ${n + 1}l2 10h-6l-1-9z`} fill="#46c28a" {...L} />
        <path d={`M20 ${n - 4}v7M27 ${n - 4}v7M34 ${n - 4}v7`} stroke="#2e9a6a" strokeWidth="1.6" />
      </>
    ),
  },
  {
    id: 'medal', slot: 'neck', name: 'Medal', xp: 100,
    draw: ({ neck: n }) => (
      <>
        <path d={`M24 ${n - 7}l8 9 8-9`} fill="none" stroke="#4a7dff" strokeWidth="3" />
        <circle cx="32" cy={n + 3} r="4.5" fill="#ffd23f" {...L} />
        <text x="32" y={n + 5} fontSize="6" fontWeight="900" textAnchor="middle" fill={OUT}>£</text>
      </>
    ),
  },
  {
    id: 'chain', slot: 'neck', name: 'Gold chain', xp: 220,
    draw: ({ neck: n }) => (
      <>
        <path d={`M18 ${n - 6}q14 14 28 0`} fill="none" stroke="#ffd23f" strokeWidth="2.6" strokeDasharray="2.5 1.5" />
        <rect x="28" y={n} width="8" height="8" rx="1.5" fill="#ffd23f" {...L} />
        <text x="32" y={n + 6.3} fontSize="6" fontWeight="900" textAnchor="middle" fill={OUT}>$</text>
      </>
    ),
  },
  {
    id: 'pearls', slot: 'neck', name: 'Pearls', xp: 0, stars: 25,
    draw: ({ neck: n }) => [18, 22.5, 27, 32, 37, 41.5, 46].map((x, i) => <circle key={x} cx={x} cy={n - 4 + [0, 2, 3.5, 4, 3.5, 2, 0][i]} r="2" fill="#fbf6ee" stroke={OUT} strokeWidth="0.9" />),
  },
  {
    id: 'tie', slot: 'neck', name: 'Tie', xp: 140,
    draw: ({ neck: n }) => <path d={`M29 ${n - 4}h6l-1.5 3 2.5 10-4 4-4-4 2.5-10z`} fill="#4a7dff" {...L} />,
  },
  {
    id: 'lei', slot: 'neck', name: 'Flower garland', xp: 0, badge: 'streak3',
    draw: ({ neck: n }) => [18, 24, 32, 40, 46].map((x, i) => <circle key={x} cx={x} cy={n - 4 + (i === 2 ? 3 : i % 4 === 0 ? -2 : 1.5)} r="3" fill={['#ff6b8a', '#ffd23f', '#ff9f43', '#ffd23f', '#ff6b8a'][i]} stroke={OUT} strokeWidth="1.2" />),
  },

  { id: 'none', slot: 'held', name: 'Nothing', xp: 0 },
  {
    id: 'trophy', slot: 'held', name: 'Trophy', xp: 170, perk: 'perfectStars',
    draw: () => (
      <>
        <path d="M-5-9h10v4a5 5 0 0 1-10 0z" fill="#ffd23f" {...L} />
        <path d="M-5-7h-3q0 4 3 4M5-7h3q0 4-3 4" fill="none" {...L} strokeWidth="1.4" />
        <path d="M0 0v3M-4 5h8" {...L} />
      </>
    ),
  },
  {
    id: 'sprout', slot: 'held', name: 'Money sprout', xp: 60,
    draw: () => (
      <>
        <path d="M-4 0h8l-1 5h-6z" fill="#c9784a" {...L} strokeWidth="1.4" />
        <path d="M0 0v-6" stroke="#2e9a6a" strokeWidth="1.6" />
        <circle cx="-3" cy="-8" r="2.6" fill="#ffd23f" stroke={OUT} strokeWidth="1" />
        <circle cx="3" cy="-7" r="2.6" fill="#ffd23f" stroke={OUT} strokeWidth="1" />
      </>
    ),
  },
  {
    id: 'coin', slot: 'held', name: 'Gold coin', xp: 10,
    draw: () => <><circle r="5" fill="#ffd23f" {...L} /><text y="2.2" fontSize="6" fontWeight="900" textAnchor="middle" fill={OUT}>£</text></>,
  },
  {
    id: 'flag', slot: 'held', name: 'Pennant', xp: 0, stars: 15,
    draw: () => <><path d="M0 6v-18" {...L} /><path d="M0-12l10 3-10 3z" fill="#4a7dff" {...L} strokeWidth="1.4" /></>,
  },
  {
    id: 'piggy', slot: 'held', name: 'Piggy bank', xp: 35,
    draw: () => (
      <>
        <ellipse cx="0" cy="0" rx="7" ry="5.5" fill="#ff9fb5" {...L} />
        <path d="M-2-5.5h4" stroke={OUT} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="5.5" cy="-1" r="1.8" fill="#ff7f9c" stroke={OUT} strokeWidth="1.2" />
        <circle cx="2.5" cy="-2" r="0.8" fill={OUT} />
      </>
    ),
  },
  {
    id: 'book', slot: 'held', name: 'Book', xp: 0, badge: 'reader',
    draw: () => <><rect x="-5" y="-6" width="10" height="12" rx="1" fill="#4a7dff" {...L} /><path d="M-2-3h5M-2 0h5" stroke="#fff" strokeWidth="1.2" /></>,
  },
  {
    id: 'balloon', slot: 'held', name: 'Balloon', xp: 0, stars: 10,
    draw: () => <><path d="M0 0q-2 -6 0 -12" fill="none" stroke={OUT} strokeWidth="1" /><ellipse cx="0" cy="-17" rx="5" ry="6" fill="#ff4d6d" {...L} /></>,
  },
  {
    id: 'chart', slot: 'held', name: 'Growth sign', xp: 240,
    draw: () => (
      <>
        <path d="M0 6v-6" {...L} />
        <rect x="-7" y="-13" width="14" height="11" rx="1.5" fill="#fff" {...L} />
        <path d="M-5-5l3-3 2 2 4-4" fill="none" stroke="#46c28a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
];

export const item = (slot: Slot, id: string): Item | undefined => ITEMS.find((i) => i.slot === slot && i.id === id);
export const ownKey = (i: Item): string => `${i.slot}:${i.id}`;
/** Unlocked by XP, a badge, or bought with stars. */
export const isOpen = (i: Item, s: Pick<State, 'xp' | 'badges' | 'owned'>): boolean =>
  s.xp >= i.xp && (!i.badge || !!s.badges[i.badge]) && (!i.stars || s.owned.includes(ownKey(i)));
/** The next item XP alone will unlock, if any is left. */
export const nextUnlock = (xp: number): Item | undefined => ITEMS.filter((i) => i.xp > xp && !i.stars && !i.badge).sort((a, b) => a.xp - b.xp)[0];

/** A random outfit from unlocked items, a different one per slot where it can. */
export function surprise(s: Pick<State, 'xp' | 'badges' | 'owned' | 'look'>, rnd = Math.random): Look {
  const out = { ...s.look };
  for (const { slot } of SLOTS) {
    const open = ITEMS.filter((i) => i.slot === slot && isOpen(i, s));
    const pick = open.length > 1 ? open.filter((i) => i.id !== s.look[slot]) : open;
    out[slot] = pick[Math.floor(rnd() * pick.length)].id;
  }
  return out;
}
