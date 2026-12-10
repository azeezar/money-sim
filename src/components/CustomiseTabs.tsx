import { canPortfolio, canTrade, isAdult } from '../lib/access';
import { FIXED, moveTab, setShown, tabList, type TabId } from '../lib/tabs';
import { setTabs } from '../state/actions';
import type { State } from '../state/types';

const NAMES: Record<TabId, string> = { learn: 'Learn', pot: 'My budget', portfolio: 'Portfolio', trade: 'Trade', games: 'Games', mascot: 'Mascot', profile: 'Profile' };

/** Reorder the tabs and choose which show. Learn, Mascot and Profile always show. */
export function CustomiseTabs({ s }: { s: State }) {
  const adult = isAdult(s);
  const list = tabList(s.tabs, adult);
  const locked = (id: TabId) => (id === 'portfolio' && !canPortfolio(s)) || (id === 'trade' && !canTrade(s));
  return (
    <div className="card">
      <h3>Customise tabs</h3>
      <p className="muted small">Choose which tabs show and their order. Hidden sections still open from links and buttons.</p>
      <ul className="tablist">
        {list.map((t, i) => (
          <li key={t.id}>
            <label className="check grow">
              <input type="checkbox" role="switch" checked={t.shown} disabled={FIXED.includes(t.id)} onChange={(e) => setTabs(setShown(s.tabs, t.id, e.target.checked))} />
              <span>
                {NAMES[t.id]}
                {FIXED.includes(t.id) && <span className="muted small"> · always shown</span>}
                {locked(t.id) && <span className="muted small"> · opens with XP</span>}
              </span>
            </label>
            <button className="btn ghost sm" aria-label={`Move ${NAMES[t.id]} up`} disabled={i === 0} onClick={() => setTabs(moveTab(s.tabs, t.id, -1, adult))}>
              ↑
            </button>
            <button className="btn ghost sm" aria-label={`Move ${NAMES[t.id]} down`} disabled={i === list.length - 1} onClick={() => setTabs(moveTab(s.tabs, t.id, 1, adult))}>
              ↓
            </button>
          </li>
        ))}
      </ul>
      <button className="btn ghost" onClick={() => setTabs(undefined)}>
        Reset to default
      </button>
    </div>
  );
}
