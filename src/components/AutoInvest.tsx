import { useState } from 'react';
import { MAX_PICKS, PLAN_MAX, planError, type Plan } from '../lib/autoinvest';
import { gbp, money, short } from '../lib/format';
import { BY_SYM, DAY, INVESTABLE } from '../lib/market';
import { valueOf } from '../lib/trading';
import { forwardPortfolio, portfolioToToday, setPlan, stopPlan } from '../state/actions';
import { useStore } from '../state/store';
import { toast } from '../ui/toast';

const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** The monthly plan: set it up, see paid in against value, and jump ahead to watch it work. */
export function AutoInvest({ now }: { now: number }) {
  const s = useStore();
  const { plan, points } = s.invest;
  const [edit, setEdit] = useState(false);
  const value = valueOf(s.portfolio, now).value;
  const paid = s.portfolioStart + s.invest.paidIn;
  const pts = [...points, { t: now, paidIn: paid, value }];

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <span className="tag">Monthly auto-invest</span>
          <h3>{plan ? `${gbp(plan.amount)} a month` : 'Invest a set amount every month'}</h3>
        </div>
        {plan && !edit && (
          <button className="btn ghost" onClick={() => setEdit(true)}>
            Change
          </button>
        )}
      </div>
      {edit || !plan ? (
        <Editor plan={plan} onDone={() => setEdit(false)} />
      ) : (
        <>
          <div className="chips" style={{ justifyContent: 'flex-start' }}>
            {plan.split.map((x) => (
              <span key={x.sym} className="chip num">
                {x.sym} {x.pct}%
              </span>
            ))}
          </div>
          <p className="muted small num">Next payment {day(plan.next)}, then on day {plan.dom} of each month.</p>
        </>
      )}
      {points.length > 0 && (
        <>
          <PaidChart pts={pts} />
          <div className="tiles">
            <div className="tile">
              <span className="small muted">Paid in</span>
              <b className="num">{gbp(paid)}</b>
            </div>
            <div className="tile">
              <span className="small muted">Worth now</span>
              <b className="num">{gbp(value)}</b>
            </div>
            <div className="tile">
              <span className="small muted">Gain</span>
              <b className={'num ' + (value >= paid ? 'up' : 'down')}>{gbp(value - paid)}</b>
            </div>
          </div>
        </>
      )}
      <p className="muted small">Paying in regularly means you buy more units when prices are low and fewer when they are high. It does not guarantee a profit. All money here is virtual.</p>
    </div>
  );
}

function Editor({ plan, onDone }: { plan: Plan | null; onDone: () => void }) {
  const [amount, setAmount] = useState(String(plan?.amount ?? 100));
  const [split, setSplit] = useState<Plan['split']>(plan?.split ?? [{ sym: 'WRLD', pct: 100 }]);
  const [add, setAdd] = useState('');
  const amt = Number(amount);
  const err = planError(amt, split);
  const total = split.reduce((a, x) => a + x.pct, 0);
  const even = () => setSplit((xs) => xs.map((x, i) => ({ ...x, pct: Math.floor(100 / xs.length) + (i < 100 % xs.length ? 1 : 0) })));

  return (
    <div className="col">
      <label className="field" htmlFor="ai-amt">
        Amount each month (£)
        <input id="ai-amt" type="number" inputMode="decimal" min={1} max={PLAN_MAX} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      {split.map((x, i) => (
        <div className="catrow" key={x.sym}>
          <div className="catname">
            <b>
              {x.sym}
              <button className="x" aria-label={`Remove ${x.sym}`} onClick={() => setSplit(split.filter((_, j) => j !== i))}>
                ×
              </button>
            </b>
            <span className="small muted">{BY_SYM[x.sym].name}</span>
          </div>
          <label className="row nowrap" style={{ gap: 4 }}>
            <span className="sr-only">Percentage for {x.sym}</span>
            <input className="mini" type="number" inputMode="numeric" min={1} max={100} value={x.pct} onFocus={(e) => e.target.select()} onChange={(e) => setSplit(split.map((y, j) => (j === i ? { ...y, pct: Math.round(Number(e.target.value) || 0) } : y)))} />%
          </label>
        </div>
      ))}
      {split.length < MAX_PICKS && (
        <label className="field" htmlFor="ai-add">
          Add a fund or share
          <select
            id="ai-add"
            value={add}
            onChange={(e) => {
              const sym = e.target.value;
              if (sym) setSplit([...split, { sym, pct: Math.max(0, 100 - total) || 10 }]);
              setAdd('');
            }}
          >
            <option value="">Choose…</option>
            {(['fund', 'stock'] as const).map((k) => (
              <optgroup key={k} label={k === 'fund' ? 'Funds' : 'Shares'}>
                {INVESTABLE.filter((i) => i.kind === k && !split.some((x) => x.sym === i.sym)).map((i) => (
                  <option key={i.sym} value={i.sym}>
                    {i.sym} · {i.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className={'small num ' + (total === 100 ? 'muted' : 'down')}>Split total {total}%</span>
        {split.length > 1 && (
          <button className="btn ghost" onClick={even}>
            Split evenly
          </button>
        )}
      </div>
      {err && (
        <p className="down small" role="alert">
          {err}
        </p>
      )}
      <div className="row">
        {plan && (
          <>
            <button className="btn ghost" onClick={onDone}>
              Cancel
            </button>
            <button
              className="btn ghost"
              onClick={() => {
                stopPlan();
                onDone();
                toast('Monthly auto-invest stopped');
              }}
            >
              Stop plan
            </button>
          </>
        )}
        <button
          className="btn grow"
          disabled={!!err}
          onClick={() => {
            setPlan(amt, split);
            onDone();
            toast(`${gbp(amt)} invested now, and again every month`);
          }}
        >
          {plan ? 'Save changes' : 'Start monthly plan'}
        </button>
      </div>
      {plan && <p className="muted small">Saving puts this month’s payment in straight away and restarts the monthly date from today.</p>}
    </div>
  );
}

/** Paid in (a staircase) against what the portfolio was worth after each payment. */
function PaidChart({ pts }: { pts: { t: number; paidIn: number; value: number }[] }) {
  const W = 600;
  const H = 200;
  const t0 = pts[0].t;
  const t1 = Math.max(t0 + DAY, pts[pts.length - 1].t);
  const all = pts.flatMap((p) => [p.paidIn, p.value]);
  const lo = Math.min(...all) * 0.97;
  const hi = Math.max(...all) * 1.03;
  const x = (t: number) => ((t - t0) / (t1 - t0)) * (W - 70) + 66;
  const y = (v: number) => 12 + ((hi - v) / (hi - lo || 1)) * (H - 44);
  const value = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
  const paid = pts.map((p, i) => (i ? `H${x(p.t).toFixed(1)}V${y(p.paidIn).toFixed(1)}` : `M${x(p.t).toFixed(1)},${y(p.paidIn).toFixed(1)}`)).join('');
  const last = pts[pts.length - 1];
  return (
    <figure className="paidchart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Paid in ${money(last.paidIn)}, worth ${money(Math.round(last.value))}, over ${pts.length - 1} monthly payments`}>
        {[lo, (lo + hi) / 2, hi].map((v) => (
          <g key={v}>
            <line x1={66} x2={W} y1={y(v)} y2={y(v)} className="grid" />
            <text x={0} y={y(v) + 7}>
              {short(v)}
            </text>
          </g>
        ))}
        <path d={paid} className="paid" />
        <path d={value} className="worth" />
        <text x={66} y={H - 2}>
          {day(t0)}
        </text>
        <text x={W} y={H - 2} textAnchor="end">
          {day(t1)}
        </text>
      </svg>
      <figcaption className="small">
        <span className="key worth" /> Worth <span className="key paid" /> Paid in
      </figcaption>
    </figure>
  );
}

const JUMPS = [
  ['1 month', 31],
  ['6 months', 183],
  ['1 year', 365],
] as const;

/** Jump the portfolio's clock ahead to see a plan play out; Back to today undoes it all. */
export function PortfolioForward({ now }: { now: number }) {
  const s = useStore();
  const ahead = (s.portfolio.offset ?? 0) > 0;
  const [sure, setSure] = useState(false);
  return (
    <div className={'card' + (ahead ? ' ahead' : '')}>
      <span className="tag">⏩ Fast-forward</span>
      {ahead ? (
        <p className="small">
          You are viewing <b className="num">{day(now)}</b>, ahead of today. Payments and prices on the way are simulated.
        </p>
      ) : (
        <p className="muted small">Jump ahead to see how your portfolio and monthly plan might do. Prices are simulated, not a forecast.</p>
      )}
      <div className="row">
        {JUMPS.map(([label, days]) => (
          <button
            key={label}
            className="btn ghost grow"
            onClick={() => {
              const r = forwardPortfolio(days * DAY);
              toast(`${label} on: ${gbp(r.before)} → ${gbp(r.after)}${r.runs ? ` · ${r.runs} monthly ${r.runs === 1 ? 'payment' : 'payments'}` : ''}`);
            }}
          >
            +{label}
          </button>
        ))}
      </div>
      {ahead && (
        <button
          className={'btn ' + (sure ? 'bad' : 'ghost')}
          onClick={() => {
            if (!sure) return setSure(true);
            portfolioToToday();
            setSure(false);
          }}
        >
          {sure ? 'Tap again: undo everything since the first jump' : 'Back to today'}
        </button>
      )}
    </div>
  );
}
