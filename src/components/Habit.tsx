import { useEffect } from 'react';
import { FREEZE_COST, MAX_FREEZES } from '../lib/config';
import { dayKey } from '../lib/format';
import { REVIEW_ID, isDue, reviewSteps } from '../lib/review';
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
  const live = s.missed.filter((m) => !stale.includes(m.k));
  const due = live.filter((m) => isDue(m)).length;
  const next = live.filter((m) => !isDue(m)).map((m) => m.due).sort()[0];
  const when = (d: string) => (d === dayKey(-1) ? 'tomorrow' : new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }));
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
          Review your mistakes · {due} due
        </button>
      )}
      {live.length > 0 && (
        <p className="muted small num">
          {live.length} {live.length === 1 ? 'question' : 'questions'} you got wrong {live.length === 1 ? 'comes' : 'come'} back after 1, 3 and 7 days until you get {live.length === 1 ? 'it' : 'them'} right each time.
          {next && ` Next: ${live.filter((m) => m.due === next).length} on ${when(next)}.`}
        </p>
      )}
    </div>
  );
}
