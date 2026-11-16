import { useMemo, useState } from 'react';
import { LESSONS } from '../data/lessons';
import { planCtx } from '../lib/plan';
import { getState } from '../state/store';

/** Every key term from every lesson, A to Z, with a search box. Built from the lessons, so it never drifts from them. */
export function Glossary() {
  const [q, setQ] = useState('');
  const terms = useMemo(() => {
    const ctx = planCtx(getState());
    const seen = new Map<string, string>();
    for (const l of Object.values(LESSONS).flat()) for (const st of l.steps(ctx)) if (st.k === 'match') for (const [t, d] of st.p) if (!seen.has(t)) seen.set(t, d);
    return [...seen].sort((a, b) => a[0].localeCompare(b[0]));
  }, []);
  const hit = q.trim().toLowerCase();
  const shown = hit ? terms.filter(([t, d]) => (t + ' ' + d).toLowerCase().includes(hit)) : terms;
  return (
    <details className="card glossary">
      <summary>
        <span className="tag">Glossary</span>
        <b>
          {terms.length} key terms, A to Z
        </b>
      </summary>
      <label className="field" htmlFor="gl-q">
        <span className="sr-only">Search the glossary</span>
        <input id="gl-q" type="search" placeholder="Search, e.g. bond or APR" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="learnsec terms">
        {shown.length ? (
          <dl>
            {shown.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="muted">No term matches “{q}”.</p>
        )}
      </div>
    </details>
  );
}
