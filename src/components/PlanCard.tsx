import { useState } from 'react';
import { gbp } from '../lib/format';
import { GROWTH, HORIZONS, forecast, grow, monthYear, nextStep } from '../lib/goal';
import { canPortfolio } from '../lib/access';
import { PLAN_MAX } from '../lib/autoinvest';
import { setPlan } from '../state/actions';
import { toast } from '../ui/toast';
import { REVIEW_ID } from '../lib/review';
import type { State } from '../state/types';

/** My plan, up front: the goal, when it should be reached, one next step, and a "what if I saved more" slider. */
export function PlanCard({ s, openLesson, onBudget, onPortfolio }: { s: State; openLesson: (id: string) => void; onBudget: () => void; onPortfolio: () => void }) {
  const [extra, setExtra] = useState(0);
  const g = s.goal;
  const f = forecast(g.target, g.saved, s.monthly);
  const fx = forecast(g.target, g.saved, s.monthly + extra);
  const p = g.target > 0 ? Math.min(1, g.saved / g.target) : 0;
  const step = nextStep(s);
  const sooner = f.months !== null && fx.months !== null ? f.months - fx.months : null;
  const max = Math.max(200, Math.ceil(s.monthly / 50) * 50);

  return (
    <section className="card plancard">
      <span className="tag">My plan</span>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2>{g.name || 'Your goal'}</h2>
        <b className="num">
          {gbp(g.saved)} <span className="muted small">of {gbp(g.target)}</span>
        </b>
      </div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} aria-label="Progress to your goal">
        <i style={{ width: `${p * 100}%` }} />
      </div>
      <p className="small num" style={{ margin: 0 }}>
        {g.target <= 0
          ? 'No goal yet. Set one in My budget to see when you could reach it.'
          : f.months === 0
          ? 'Goal reached. Time to set a new one on My budget.'
          : f.date
            ? `Saving ${gbp(s.monthly)} a month, you should get there by ${monthYear(f.date)} (${f.months} ${f.months === 1 ? 'month' : 'months'}, before any growth).`
            : 'Set a monthly saving amount on My budget to see when you will get there.'}
      </p>
      <button
        className="btn wide"
        aria-label={`Smart next step: ${step.label}`}
        onClick={() => (step.kind === 'budget' ? onBudget() : openLesson(step.kind === 'review' ? REVIEW_ID : step.id))}
      >
        {step.label} ›
      </button>
      {f.months !== 0 && g.target > 0 && (
        <div className="whatif">
          <label htmlFor="whatif" className="small">
            If I save <b className="num">{gbp(extra)}</b> more a month
          </label>
          <input id="whatif" className="t2-slider" type="range" min={0} max={max} step={5} value={extra} onChange={(e) => setExtra(Number(e.target.value))} aria-valuetext={`£${extra} more a month`} />
          <p className="small num" style={{ margin: 0 }} aria-live="polite">
            {extra === 0
              ? 'Move the slider to see the difference.'
              : fx.date
                ? `${gbp(s.monthly + extra)} a month gets you there by ${monthYear(fx.date)}${sooner ? `, ${sooner} ${sooner === 1 ? 'month' : 'months'} sooner` : ''}.`
                : ''}
          </p>
        </div>
      )}
      {s.monthly > 0 && (
        <details className="growth">
          <summary className="small">What could {gbp(s.monthly)} a month become if it were invested?</summary>
          <table className="small num">
            <thead>
              <tr>
                <th scope="col">After</th>
                <th scope="col">Paid in</th>
                <th scope="col">Low</th>
                <th scope="col">Middle</th>
                <th scope="col">High</th>
              </tr>
            </thead>
            <tbody>
              {HORIZONS.map((y) => (
                <tr key={y}>
                  <th scope="row">{y} years</th>
                  <td>{gbp(s.monthly * 12 * y)}</td>
                  <td>{gbp(Math.round(grow(s.monthly, y, GROWTH.low)))}</td>
                  <td>{gbp(Math.round(grow(s.monthly, y, GROWTH.mid)))}</td>
                  <td>{gbp(Math.round(grow(s.monthly, y, GROWTH.high)))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">
            <b>Not a prediction.</b> These assume growth of {Math.round(GROWTH.low * 100)}%, {Math.round(GROWTH.mid * 100)}% or {Math.round(GROWTH.high * 100)}% a year every year, paid in at the start of each month, with no fees, tax or inflation. Real
            investments go up and down, can fall below what you paid in, and some years lose money. This is education, not financial advice.
          </p>
          {canPortfolio(s) && s.monthly <= PLAN_MAX && s.invest.plan?.amount !== s.monthly && (
            <button
              className="btn ghost wide"
              onClick={() => {
                setPlan(s.monthly, s.invest.plan?.split ?? [{ sym: 'WRLD', pct: 100 }]);
                toast(`Auto-invest set to ${gbp(s.monthly)} a month of virtual money`);
                onPortfolio();
              }}
            >
              {s.invest.plan ? `Change my auto-invest to ${gbp(s.monthly)} a month` : `Practise this: auto-invest ${gbp(s.monthly)} a month in Portfolio`}
            </button>
          )}
        </details>
      )}
    </section>
  );
}
