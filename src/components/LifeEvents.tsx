import { choices, eventById } from '../lib/life';
import { gbp } from '../lib/format';
import { chooseLife, setLifeOn } from '../state/actions';
import type { State } from '../state/types';

/** The emergency fund, and the surprise waiting for a choice (if any). Shown on My budget while life events are on. */
export function LifeEvents({ s }: { s: State }) {
  if (!s.life.on) return null;
  const e = eventById(s.life.pending);
  const pot = s.goal.saved;
  const fund = s.life.fund;
  const move = (a: number, d: number) => (d ? `${gbp(a)} → ${gbp(a + d)}` : `${gbp(a)}, no change`);
  return (
    <div className={'card life' + (e ? ' due' : '')}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="tag">{e ? 'Life event' : 'Life events'}</span>
        <span className="small num">
          Emergency fund <b>{gbp(fund)}</b>
        </span>
      </div>
      {e ? (
        <>
          <h3>{e.title}</h3>
          <p>{e.text}</p>
          <p className="muted small">How do you want to handle it? Virtual money only.</p>
          <div className="col">
            {choices(s, e).map((c) => (
              <button key={c.id} className="btn ghost lifeopt" disabled={!!c.blocked} onClick={() => chooseLife(c.id)}>
                <b>{c.label}</b>
                <span className="small muted num">
                  {c.blocked ?? (
                    <>
                      Pot {move(pot, c.pot)} · Fund {move(fund, c.fund)}
                      {c.note && <><br />{c.note}</>}
                    </>
                  )}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="muted small">
          Every week or two, a surprise turns up: a repair, a rent rise or some extra money. You choose how to handle it. An emergency fund is money kept aside for exactly this.
        </p>
      )}
      <button className="linkish small" onClick={() => setLifeOn(false)}>
        Switch life events off
      </button>
    </div>
  );
}
