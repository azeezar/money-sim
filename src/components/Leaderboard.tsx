import { MascotIcon } from './Mascot';
import { points, ranked, SAMPLES, you } from '../lib/leaderboard';
import { clockOf } from '../lib/trading';
import { useStore } from '../state/store';
import { useNow } from '../ui/useNow';

/** A demo leaderboard: you against made-up sample players, ranked on learning and spreading risk, never on profit. */
export function Leaderboard() {
  const s = useStore();
  const now = clockOf(s.portfolio, useNow(10000));
  const list = ranked([...SAMPLES, you(s, now)]);
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3>Leaderboard</h3>
        <span className="chip">Demo</span>
      </div>
      <p className="muted small">
        Everyone except you is a <b>made-up sample player</b>, so you can see how a leaderboard would work. Nothing is shared: there is no server.
      </p>
      <ol className="board">
        {list.map((p, i) => (
          <li key={p.name} className={p.you ? 'you' : ''}>
            <span className="num rank">{i + 1}</span>
            <MascotIcon id={p.mascot} />
            <span className="grow">
              <b>{p.name}</b>
              {!p.you && <span className="sample">Sample</span>}
              <br />
              <span className="muted small num">
                {p.lessons} {p.lessons === 1 ? 'lesson' : 'lessons'} · spread {p.spread}/100
              </span>
            </span>
            <b className="num">{points(p)}</b>
          </li>
        ))}
      </ol>
      <p className="muted small">
        Points: 10 for each lesson completed, plus a spread score from 0 to 100 for how widely your Portfolio is spread (a whole-market fund counts as many holdings). Profit does not count, so a lucky trade cannot beat steady learning.
      </p>
    </div>
  );
}
