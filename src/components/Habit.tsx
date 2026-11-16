import { useEffect } from 'react';
import { FREEZE_COST, MAX_FREEZES } from '../lib/config';
import { dayKey } from '../lib/format';
import { REVIEW_ID, reviewSteps } from '../lib/review';
import { buyFreeze, clearMiss } from '../state/actions';
import type { State } from '../state/types';
import { toast } from '../ui/toast';

/** The daily habit: this week's active days, the streak and its freezes, and a session on past mistakes. */
export function Habit({ s, openLesson }: { s: State; openLesson: (id: string) => void }) {
  const { steps, stale } = reviewSteps(s);
  // Questions that no longer exist (My plan numbers changed) cannot be practised, so forget them.
  useEffect(() => {
    if (stale.length) clearMiss(stale);
  }, [stale.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: dayKey(6 - i), label: d.toLocaleDateString('en-GB', { weekday: 'short' }), on: s.active.includes(dayKey(6 - i)) };
  });
  const today = s.lastDay === dayKey();
  return (
    <div className="card habit">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 className="num">🔥 {s.streak}-day streak</h3>
        <span className="muted small">{today ? 'Done for today' : s.streak ? 'Do one thing today to keep it' : 'Finish a lesson to start one'}</span>
      </div>
      <ol className="week" aria-label="Days active this week">
        {week.map((d, i) => (
          <li key={d.key} className={(d.on ? 'on' : '') + (i === 6 ? ' today' : '')}>
            <i aria-hidden="true">{d.on ? '✓' : ''}</i>
            <span>{d.label}</span>
            <span className="sr-only">{d.on ? 'active' : 'not active'}</span>
          </li>
        ))}
      </ol>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="small">
          ❄️ <b className="num">{s.freezes}</b> streak {s.freezes === 1 ? 'freeze' : 'freezes'}
          <span className="muted"> · saves your streak if you miss one day</span>
        </span>
        {s.freezes < MAX_FREEZES && (
          <button className="btn ghost" disabled={s.stars < FREEZE_COST} onClick={() => buyFreeze() && toast('❄️ Streak freeze ready')}>
            Buy for {FREEZE_COST} ★
          </button>
        )}
      </div>
      {steps.length > 0 && (
        <button className="btn coin wide" onClick={() => openLesson(REVIEW_ID)}>
          Practise your mistakes · {s.missed.length - stale.length} {s.missed.length - stale.length === 1 ? 'question' : 'questions'}
        </button>
      )}
    </div>
  );
}
