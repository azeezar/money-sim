import { useState } from 'react';
import { GUIDE, afford, insights, spentIn, summarise } from '../lib/budget';
import { BUDGET_XP } from '../lib/config';
import { gbp, money } from '../lib/format';
import { monthReward } from '../lib/progress';
import { addCat, addDeposit, addTxn, autoPlan, closeMonth, removeCat, removeTxn, saveGoal, savePlan, setPlanned } from '../state/actions';
import { useStore } from '../state/store';
import { LifeEvents } from '../components/LifeEvents';
import type { BudgetCat, MonthRecord } from '../state/types';
import { toast } from '../ui/toast';

const num = (v: string): number => (v.trim() === '' ? NaN : Number(v));

export function Pot({ onGames }: { onGames: () => void }) {
  const s = useStore();
  const g = s.goal;
  const b = s.budget;
  const sum = summarise(b, s.monthly);
  const p = g.target > 0 ? Math.min(1, g.saved / g.target) : 0;
  const left = Math.max(0, g.target - g.saved);
  const months = Math.ceil(left / Math.max(1, s.monthly));
  const monthNo = b.history.length + 1;

  const [editGoal, setEditGoal] = useState(false);
  const [gName, setGName] = useState(g.name);
  const [gTarget, setGTarget] = useState(String(g.target));
  const [dep, setDep] = useState('');
  const [cat, setCat] = useState(b.cats[0]?.id ?? '');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [rec, setRec] = useState(false);
  const [newCat, setNewCat] = useState('');
  const [newKind, setNewKind] = useState<'need' | 'want'>('want');
  const [err, setErr] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState<MonthRecord | null>(null);

  const catName = (id: string) => b.cats.find((c) => c.id === id)?.name ?? id;

  function addSpend() {
    const a = num(amt);
    if (!(a > 0) || a > 1e7) return setErr('Enter an amount greater than £0.');
    // The picked category may have been removed since; fall back to the first one.
    addTxn(b.cats.some((c) => c.id === cat) ? cat : b.cats[0].id, Math.round(a * 100) / 100, note.trim(), rec);
    setAmt('');
    setNote('');
    setRec(false);
    setErr('');
    setResult(null);
  }

  function deposit() {
    const a = Math.round(num(dep));
    if (!(a >= 1)) return toast('Enter an amount of at least £1.');
    addDeposit(a);
    setDep('');
    toast(`${gbp(a)} added to your pot`);
  }

  function saveGoalEdit() {
    const t = Math.round(num(gTarget));
    if (!(t >= 1)) return toast('Target must be at least £1.');
    saveGoal(gName.trim() || 'My goal', t);
    setEditGoal(false);
    toast('Goal saved');
  }

  const row = (c: BudgetCat) => {
    const spent = spentIn(b.txns, c.id);
    const over = spent > c.planned;
    return (
      <div className="catrow" key={c.id}>
        <div className="catname">
          <b>
            {c.name}
            {spent === 0 && b.cats.length > 1 && (
              <button className="x" aria-label={`Remove the ${c.name} category`} onClick={() => removeCat(c.id)}>
                ×
              </button>
            )}
          </b>
          <span className={'small num ' + (over ? 'down' : 'muted')}>
            {money(spent)} of {money(c.planned)}
          </span>
        </div>
        <label className="sr-only" htmlFor={`plan-${c.id}`}>
          Planned for {c.name}
        </label>
        <input
          id={`plan-${c.id}`}
          className="mini"
          type="number"
          inputMode="decimal"
          min={0}
          value={c.planned}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setPlanned(c.id, Math.max(0, Math.round(num(e.target.value) || 0)))}
        />
        <div className={'bar ' + (over ? 'badbar' : 'pri')} style={{ gridColumn: '1 / -1' }}>
          <i style={{ width: `${c.planned > 0 ? Math.min(100, (spent / c.planned) * 100) : spent > 0 ? 100 : 0}%` }} />
        </div>
      </div>
    );
  };

  const preview = monthReward(sum.saved, s.monthly);

  return (
    <>
      {s.life.pending && <LifeEvents s={s} />}
      <div className="card">
        <span className="tag">Virtual pot · {g.name}</span>
        <div className="big num">{gbp(g.saved)}</div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={g.target} aria-valuenow={Math.min(g.saved, g.target)} aria-label="Progress to goal">
          <i style={{ width: `${p * 100}%` }} />
        </div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="muted num">
            {Math.round(p * 100)}% of {gbp(g.target)}
          </span>
          <span className="muted num">{left > 0 ? `${gbp(left)} to go · about ${months} ${months === 1 ? 'month' : 'months'} at ${gbp(s.monthly)}` : 'Goal reached'}</span>
        </div>
        <div className="row">
          <label className="field grow" htmlFor="g-dep">
            <span className="small">Add a virtual deposit (£)</span>
            <input id="g-dep" type="number" inputMode="decimal" min={1} placeholder="50" value={dep} onChange={(e) => setDep(e.target.value)} />
          </label>
          <button className="btn" style={{ alignSelf: 'flex-end' }} onClick={deposit}>
            Add
          </button>
        </div>
        {editGoal ? (
          <div className="col">
            <label className="field" htmlFor="g-name">
              Goal name
              <input id="g-name" maxLength={30} value={gName} onChange={(e) => setGName(e.target.value)} />
            </label>
            <label className="field" htmlFor="g-target">
              Target (£)
              <input id="g-target" type="number" min={1} value={gTarget} onChange={(e) => setGTarget(e.target.value)} />
            </label>
            <div className="row">
              <button className="btn ghost" onClick={() => setEditGoal(false)}>
                Cancel
              </button>
              <button className="btn grow" onClick={saveGoalEdit}>
                Save goal
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn ghost"
            onClick={() => {
              setGName(g.name);
              setGTarget(String(g.target));
              setEditGoal(true);
            }}
          >
            Edit goal
          </button>
        )}
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <span className="tag">Budget planner</span>
            <h2>Month {monthNo}</h2>
          </div>
          <span className="chip">Hit your goal: +{BUDGET_XP.hit} XP</span>
        </div>
        <div className="row">
          <label className="field grow" htmlFor="b-income">
            Monthly income (£)
            <input id="b-income" type="number" inputMode="decimal" min={0} value={b.income} onFocus={(e) => e.target.select()} onChange={(e) => savePlan(Math.max(0, num(e.target.value) || 0), s.monthly)} />
          </label>
          <label className="field grow" htmlFor="b-save">
            Savings goal for the month (£)
            <input id="b-save" type="number" inputMode="decimal" min={0} value={s.monthly} onFocus={(e) => e.target.select()} onChange={(e) => savePlan(b.income, Math.max(0, num(e.target.value) || 0))} />
          </label>
        </div>
        <div className="tiles">
          <div className="tile">
            <span className="small muted">Spent so far</span>
            <b className="num">{money(sum.spent)}</b>
          </div>
          <div className="tile">
            <span className="small muted">Can spend</span>
            <b className="num">{money(sum.available)}</b>
          </div>
          <div className="tile">
            <span className="small muted">Left to spend</span>
            <b className={'num ' + (sum.onTrack ? 'up' : 'down')}>{money(sum.left)}</b>
          </div>
        </div>
        <div className={'fb ' + (sum.onTrack ? 'good' : 'bad')}>
          <b>{sum.onTrack ? 'On track for your savings goal' : 'Your savings goal is at risk'}</b>
          <p className="small">
            {sum.onTrack
              ? `If the month ended now you would save ${money(sum.saved)} against a goal of ${money(s.monthly)}.`
              : `You have spent ${money(-sum.left)} more than the ${money(sum.available)} you can spend while still saving ${money(s.monthly)}.`}
          </p>
        </div>
        {sum.planGap < -0.5 && (
          <div className="fb bad">
            <b>Your plan overspends</b>
            <p className="small">
              Planned spending is {money(sum.plannedTotal)}, but only {money(sum.available)} is free after saving {money(s.monthly)}. Trim {money(-sum.planGap)} somewhere, or let the planner re-split it.
            </p>
            <button className="btn ghost" onClick={autoPlan}>
              Re-split my plan
            </button>
          </div>
        )}

        <span className="tag">Needs</span>
        {b.cats.filter((c) => c.kind === 'need').map(row)}
        <span className="tag">Wants</span>
        {b.cats.filter((c) => c.kind === 'want').map(row)}
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="small muted num">Planned total {money(sum.plannedTotal)}</span>
          <button className="btn ghost" onClick={autoPlan}>
            Auto-plan
          </button>
        </div>
        <div className="row addcat">
          <label className="field grow" htmlFor="c-name">
            <span className="small">Add a category</span>
            <input id="c-name" maxLength={20} placeholder="Gym, Pets, Phone…" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
          </label>
          <label className="field" htmlFor="c-kind">
            <span className="small">Type</span>
            <select id="c-kind" value={newKind} onChange={(e) => setNewKind(e.target.value as 'need' | 'want')}>
              <option value="need">Need</option>
              <option value="want">Want</option>
            </select>
          </label>
          <button
            className="btn"
            style={{ alignSelf: 'flex-end' }}
            disabled={!newCat.trim() || b.cats.length >= 20}
            onClick={() => {
              addCat(newCat.trim(), newKind);
              setNewCat('');
            }}
          >
            Add
          </button>
        </div>
        <p className="muted small">A category with nothing spent this month can be removed with its ×.</p>
      </div>

      {!s.life.pending && <LifeEvents s={s} />}

      <AffordCheck />

      <Insights />

      <div className="card">
        <h3>Log a spend</h3>
        <div className="row">
          <label className="field grow" htmlFor="t-cat">
            Category
            <select id="t-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
              {b.cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field grow" htmlFor="t-amt">
            Amount (£)
            <input id="t-amt" type="number" inputMode="decimal" min={0} step="0.01" placeholder="12.50" value={amt} onChange={(e) => setAmt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSpend()} />
          </label>
        </div>
        <label className="field" htmlFor="t-note">
          Note (optional)
          <input id="t-note" maxLength={40} placeholder="Lunch with Sam" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSpend()} />
        </label>
        <label className="check">
          <input type="checkbox" checked={rec} onChange={(e) => setRec(e.target.checked)} />
          <span>Repeats every month, like rent or a subscription</span>
        </label>
        {err && (
          <p className="down small" role="alert">
            {err}
          </p>
        )}
        <button className="btn wide" onClick={addSpend}>
          Add spend
        </button>
        {b.txns.length > 0 && (
          <div className="log">
            {b.txns
              .slice(-6)
              .reverse()
              .map((t) => (
                <div key={t.id}>
                  <span>
                    {t.rec && <span title="Repeats every month">↻ </span>}
                    {catName(t.cat)}
                    {t.note ? ` · ${t.note}` : ''}
                  </span>
                  <span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                    <span className="num">{money(t.amount)}</span>
                    <button className="x" aria-label={`Remove ${money(t.amount)} ${catName(t.cat)}`} onClick={() => removeTxn(t.id)}>
                      ×
                    </button>
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Close month {monthNo}</h3>
        <p className="muted small">
          Closing adds what you saved to your pot. Hit your savings goal and you earn {BUDGET_XP.hit} XP, plus {BUDGET_XP.bonus} more for saving {Math.round((BUDGET_XP.bonusRatio - 1) * 100)}% over it. That XP can be moved into a minigame.
        </p>
        {!confirm ? (
          <button className="btn good wide" disabled={b.txns.length === 0} onClick={() => setConfirm(true)}>
            Close month
          </button>
        ) : (
          <div className="fb good">
            <b>Ready to close month {monthNo}?</b>
            <p>
              Income {money(b.income)} − spent {money(sum.spent)} = <b className="num">{money(sum.saved)}</b> saved against a goal of {money(s.monthly)}.
            </p>
            <p className="small">{preview.hit ? `Goal hit. You will earn ${preview.xp} XP.` : `Goal missed. You will earn ${preview.xp} XP for logging the month.`}</p>
            <div className="row">
              <button className="btn ghost" onClick={() => setConfirm(false)}>
                Not yet
              </button>
              <button
                className="btn good grow"
                onClick={() => {
                  setResult(closeMonth());
                  setConfirm(false);
                }}
              >
                Close and bank {money(Math.max(0, sum.saved))}
              </button>
            </div>
          </div>
        )}
        {b.txns.length === 0 && <p className="muted small">Log at least one spend to close the month.</p>}
        {result && (
          <div className={'fb ' + (result.hit ? 'good' : 'bad')}>
            <b>{result.hit ? 'Savings goal hit' : 'Month closed'}</b>
            <p>
              You saved <span className="num">{money(result.saved)}</span> against {money(result.target)} and earned {result.xp} XP.
            </p>
            <button className="btn ghost" onClick={onGames}>
              Spend XP in minigames
            </button>
          </div>
        )}
        {b.history.length > 0 && (
          <div className="log">
            {b.history
              .slice(-6)
              .reverse()
              .map((h) => (
                <div key={h.n}>
                  <span>
                    Month {h.n} · saved <span className="num">{money(h.saved)}</span> of {money(h.target)}
                  </span>
                  <span className={h.hit ? 'up' : 'down'}>{h.hit ? 'Hit' : 'Missed'} · +{h.xp} XP</span>
                </div>
              ))}
          </div>
        )}
      </div>
    </>
  );
}

const pc = (r: number) => `${Math.round(r * 100)}%`;

/** What finance apps call insights: where the money went against the 50/30/20 guide, the safety cushion, and the savings trend. */
function Insights() {
  const s = useStore();
  const b = s.budget;
  const ins = insights(b, s.goal.saved);
  const rows: [string, number, number, string][] = [
    ['Needs', ins.needs, GUIDE.needs, 'pri'],
    ['Wants', ins.wants, GUIDE.wants, 'coinbar'],
    ['Left to save', ins.saving, GUIDE.saving, 'goodbar'],
  ];
  const past = b.history.slice(-6);
  const peak = Math.max(1, ...past.map((h) => Math.max(h.saved, h.target)));
  const avg = past.length ? past.reduce((a, h) => a + h.saved, 0) / past.length : 0;
  return (
    <div className="card">
      <span className="tag">Insights</span>
      <h3>Where month {b.history.length + 1} is going</h3>
      {rows.map(([name, share, guide, cls]) => (
        <div className="quest" key={name}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span>{name}</span>
            <span className="num muted">
              {pc(share)} of income · guide {pc(guide)}
            </span>
          </div>
          <div className={'bar guide ' + cls} style={{ ['--g' as string]: pc(guide) }}>
            <i style={{ width: `${Math.min(100, share * 100)}%` }} />
          </div>
        </div>
      ))}
      <p className="muted small">
        The 50/30/20 guide: about half of income on needs, 30% on wants and 20% saved. It is a starting point, not a rule.
        {ins.top && ` Your biggest category so far is ${ins.top.name} at ${money(ins.top.spent)}.`}
        {ins.wants > GUIDE.wants && ' Wants are running over the guide, so that is the first place to look for savings.'}
      </p>
      {ins.cushion !== null && (
        <div className={'fb ' + (ins.cushion >= 3 ? 'good' : 'bad')}>
          <b>Safety cushion: {ins.cushion.toFixed(1)} months</b>
          <p className="small">
            Your pot of {gbp(s.goal.saved)} would cover your planned needs for {ins.cushion.toFixed(1)} months. {ins.cushion >= 3 ? 'That is inside the usual 3 to 6 month target.' : 'The usual target is 3 to 6 months.'}
          </p>
        </div>
      )}
      {past.length >= 2 && (
        <>
          <h3>Saved each month</h3>
          <div className="trend" role="img" aria-label={`Saved in the last ${past.length} months: ${past.map((h) => money(h.saved)).join(', ')}`}>
            {past.map((h) => (
              <div key={h.n}>
                <i className={h.hit ? 'hit' : ''} style={{ height: `${Math.max(4, (Math.max(0, h.saved) / peak) * 100)}%` }} />
                <span className="small muted num">M{h.n}</span>
              </div>
            ))}
          </div>
          <p className="muted small num">
            Average {money(Math.round(avg))} a month · goal hit in {past.filter((h) => h.hit).length} of the last {past.length}
          </p>
        </>
      )}
    </div>
  );
}

/** Type a price, see what it does to this month and to the goal. Informs, doesn't judge. */
function AffordCheck() {
  const s = useStore();
  const b = s.budget;
  const [price, setPrice] = useState('');
  const [cat, setCat] = useState(() => (b.cats.find((c) => c.kind === 'want') ?? b.cats[0])?.id ?? '');
  const n = num(price);
  const a = n > 0 && b.cats.length ? afford(b, s.monthly, s.goal, n, cat) : null;
  const catName = b.cats.find((c) => c.id === cat)?.name ?? '';
  return (
    <div className="card">
      <h3>Can I afford it?</h3>
      <p className="muted small">Type a price to see what it would do to this month and to your goal. Nothing is logged.</p>
      <div className="row">
        <label className="field grow" htmlFor="af-price">
          Price (£)
          <input id="af-price" type="number" inputMode="decimal" min={0} placeholder="60" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="field grow" htmlFor="af-cat">
          Category
          <select id="af-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
            {b.cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {a && (
        <div className="afford" aria-live="polite">
          <p>
            <b>This month:</b> {money(Math.max(0, a.leftNow))} left to spend
            {a.fromSaving > 0 ? `, so ${money(a.fromSaving)} of this would come out of this month's saving.` : `, ${money(a.leftAfter)} after this.`}
          </p>
          <p>
            <b>Your goal:</b>{' '}
            {a.delayWeeks === 0
              ? s.goal.saved >= s.goal.target
                ? 'already reached, so its date does not change.'
                : 'its date does not change.'
              : a.delayWeeks === null
                ? 'you are not setting money aside each month yet, so there is no date to move.'
                : `${s.goal.name} would be about ${a.delayWeeks} ${a.delayWeeks === 1 ? 'week' : 'weeks'} later.`}
          </p>
          <p>
            <b>Need or want:</b> {catName} is marked as a {a.kind}
            {a.catLeft >= 0 ? `, with ${money(a.catLeft)} of its plan left after this.` : `. This would take it ${money(-a.catLeft)} over its plan.`}
          </p>
        </div>
      )}
    </div>
  );
}
