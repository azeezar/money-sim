import { useEffect, useState, type ReactNode } from 'react';
import type { Look, MascotId } from '../state/types';
import { Mascot, calm } from './Mascot';

export type SceneId = 'plan' | 'learn' | 'pot' | 'games' | 'mascot' | 'portfolio' | 'trade';

const still = calm;

const INK = '#2a2140';
const L = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Props beside the mascot, on a 120×110 grid. Every animated part's resting style is its final pose, so reduced motion shows a still scene. */
const PROPS: Record<SceneId, ReactNode> = {
  plan: (
    <>
      <rect x="8" y="46" width="100" height="16" rx="8" fill="var(--soft)" {...L} />
      <rect className="cs-fill" x="10" y="48" width="62" height="12" rx="6" fill="var(--good, #46c28a)" />
      <path d="M106 30v34" {...L} />
      <path className="cs-flag" d="M106 30l-14 5 14 5z" fill="#ff6b8a" {...L} />
      <path className="cs-point" d="M72 84l0-16m-6 6l6-6 6 6" fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  learn: (
    <g transform="translate(20 30)">
      <rect x="0" y="0" width="40" height="52" rx="3" fill="#fff" {...L} />
      <rect x="40" y="0" width="40" height="52" rx="3" fill="#fff" {...L} />
      <g className="cs-lines">
        <path d="M8 14h24M8 22h20M8 30h24M48 14h24M48 22h18M48 30h22" stroke="#9aa3b8" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <rect className="cs-cover" x="40" y="0" width="40" height="52" rx="3" fill="#4a7dff" {...L} />
      <g className="cs-spark">
        <path d="M84-6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffd23f" />
      </g>
    </g>
  ),
  pot: (
    <g transform="translate(30 20)">
      {[0, 1, 2].map((i) => (
        <g key={i} className={`cs-coin c${i}`}>
          <ellipse cx="30" cy={70 - i * 9} rx="18" ry="6" fill="#ffd23f" {...L} />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <text key={i} className={`cs-count c${i}`} x={64} y={72 - i * 14} fontSize="13" fontWeight="800" fill="var(--ink)">
          £{i + 1}
        </text>
      ))}
    </g>
  ),
  games: (
    <g className="cs-stars">
      <text x="70" y="36" fontSize="15" fontWeight="800" fill="var(--coin-deep, #c99a12)">+1 ★</text>
    </g>
  ),
  mascot: (
    <g className="cs-spark">
      <path d="M22 26l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd23f" />
      <path d="M90 50l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ff6b8a" />
    </g>
  ),
  portfolio: (
    <>
      <g className="cs-can">
        <path d="M70 20h26v16H70z" fill="#46c28a" {...L} />
        <path d="M70 26l-16 -8" {...L} strokeWidth="3" />
        <path d="M96 22q8 6 0 12" fill="none" {...L} />
      </g>
      <g className="cs-drops">
        <circle cx="52" cy="32" r="2" fill="#4a9dff" />
        <circle cx="48" cy="42" r="2" fill="#4a9dff" />
      </g>
      <g className="cs-plant">
        <path d="M44 92V62" stroke="#2e9a6a" strokeWidth="3" />
        <path d="M44 72q-12-2-14-12q12 0 14 12zM44 66q12-2 14-12q-12 0-14 12z" fill="#46c28a" {...L} strokeWidth="1.5" />
      </g>
      <path d="M30 92h28l-4 14H34z" fill="#c9784a" {...L} />
    </>
  ),
  trade: (
    <>
      <rect x="10" y="14" width="100" height="70" rx="6" fill="var(--surface)" {...L} />
      <path d="M18 74h86" stroke="#9aa3b8" strokeWidth="1.5" />
      <polyline className="cs-line" points="18,66 34,58 48,62 62,44 76,50 92,30 102,34" fill="none" stroke="#46c28a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" pathLength={100} />
      <circle className="cs-dot" cx="102" cy="34" r="4" fill="#46c28a" />
    </>
  ),
};

/** Hats the mascot tries on in its own scene; it ends wearing the user's own. */
const HATS = ['party', 'tophat', 'crown'];

/** One ~4-second scene: the user's mascot, in their outfit, acting out a tab. `key` it to replay. */
export function Cutscene({ id, mascot, look }: { id: SceneId; mascot: MascotId; look: Look }) {
  const [hat, setHat] = useState<string | null>(null);
  useEffect(() => {
    if (id !== 'mascot' || still()) return;
    const ts = [...HATS.map((h, i) => setTimeout(() => setHat(h), 400 + i * 1000)), setTimeout(() => setHat(null), 3400)];
    return () => ts.forEach(clearTimeout);
  }, [id]);
  return (
    <div className={`stage s-${id}`} aria-hidden="true">
      <div className="actor">
        <Mascot id={mascot} size={110} look={hat ? { ...look, hat } : look} mood={id === 'plan' || id === 'mascot' ? 'happy' : undefined} />
        {id === 'games' && (
          <svg className="cs-pad" viewBox="0 0 60 30" width="60" height="30">
            <rect x="2" y="4" width="56" height="22" rx="11" fill="#2f2a3d" {...L} />
            <path d="M14 15h10M19 10v10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
            <circle className="cs-btn b1" cx="41" cy="12" r="3" fill="#ff6b8a" />
            <circle className="cs-btn b2" cx="47" cy="18" r="3" fill="#7fe8c0" />
          </svg>
        )}
      </div>
      <svg className="props" viewBox="0 0 120 110">
        {PROPS[id]}
      </svg>
    </div>
  );
}
