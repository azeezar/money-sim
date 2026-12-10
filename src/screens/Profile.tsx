import { useState } from 'react';
import { Mascot, MASCOTS, buddyName } from '../components/Mascot';
import { Backup } from '../components/Backup';
import { Research } from '../components/Research';
import { CustomiseTabs } from '../components/CustomiseTabs';
import { Leaderboard } from '../components/Leaderboard';
import { Compare } from './KnowledgeCheck';
import { POST_AFTER_LESSONS, lessonsDone } from '../lib/knowledge';
import { replayTour, setA11y, setLifeOn, setUiStyle, toggleBadgesHidden } from '../state/actions';
import { Quests } from '../components/Quests';
import { XpBar } from '../components/XpBar';
import { BADGES } from '../data/badges';
import { BOOKS } from '../data/books';
import { LESSONS } from '../data/lessons';
import { PROFILES } from '../data/profiles';
import { summarise } from '../lib/budget';
import { canTrade, classicLook, isAdult } from '../lib/access';
import { ALL_TIERS, TRADING_START_CASH } from '../lib/config';
import { gbp } from '../lib/format';
import { currentTier } from '../lib/progress';
import { clockOf, valueOf } from '../lib/trading';
import { native, setReminder } from '../lib/native';
import { resetStore, update, useStore } from '../state/store';
import { setTheme, useTheme } from '../ui/theme';
import { useNow } from '../ui/useNow';

const pctS = (r: number) => `${r >= 0 ? '+' : '−'}${Math.abs(r * 100).toFixed(1)}%`;

/** Everything about the user in one place: money, goals, learning, rewards and settings. */
export function Profile({ onRetake, onWelcome, go }: { onRetake: () => void; onWelcome: () => void; go: (v: 'pot' | 'portfolio' | 'trade' | 'learn') => void }) {
  const s = useStore();
  const now = useNow(5000);
  const theme = useTheme();
  const [confirm, setConfirm] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const buddy = MASCOTS.find((m) => m.id === s.mascot)!;
  const p = PROFILES[s.profile];
  const lessonCount = Object.values(LESSONS).reduce((n, l) => n + l.length, 0);
  const done = Object.keys(s.done).length;
  const pv = valueOf(s.portfolio, clockOf(s.portfolio, now));
  const pIn = s.portfolioStart + s.invest.paidIn;
  // Both trading accounts (24h and UK hours), each on its own clock.
  const tv = { value: valueOf(s.trading, clockOf(s.trading, now)).value + valueOf(s.tradingUk, clockOf(s.tradingUk, now)).value };
  const tStart = (s.trading.start ?? TRADING_START_CASH) + (s.tradingUk.start ?? TRADING_START_CASH);
  const tradeOpen = canTrade(s);
  // Net worth is the savings and budget side only (the savings pot, which month-end budget savings feed). Practice investing is shown but not counted.
  const net = s.goal.saved;
  const g = s.goal;
  const gp = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
  const bs = summarise(s.budget, s.monthly);
  const hits = s.budget.history.filter((h) => h.hit).length;
  const earned = Object.keys(s.badges).length;

  return (
    <>
      <section className="hero h-profile">
        <div className="row">
          <Mascot id={s.mascot} size={72} />
          <div className="grow">
            <span className="tag">
              {currentTier(s.xp).name} · {p.name}
            </span>
            <h1>{s.name || 'Your profile'}</h1>
            <span className="small">
              with {buddyName(s.mascot, s.look.nick)}, {buddy.tag.toLowerCase()}
            </span>
          </div>
        </div>
        <div className="chips" style={{ justifyContent: 'flex-start' }}>
          <span className="chip num">⚡ {s.xp} XP</span>
          <span className="chip num">🔥 {s.streak}-day streak</span>
          <span className="chip num">★ {s.stars} stars</span>
          <span className="chip num">♥ {s.hearts} hearts</span>
        </div>
      </section>

      <div className="card">
        <span className="tag">Net worth (virtual)</span>
        <div className="big num">{gbp(net)}</div>
        <p className="muted small" style={{ margin: 0 }}>Your savings and budget. The portfolio and trading simulator are practice, so they are not counted.</p>
        <div className="tiles four">
          <button className="tile c1" onClick={() => go('pot')}>
            <span className="small">Savings pot</span>
            <b className="num">{gbp(g.saved)}</b>
          </button>
          <button className="tile c2" onClick={() => go('portfolio')}>
            <span className="small">Portfolio · not counted</span>
            <b className="num">{gbp(pv.value)}</b>
            <span className={'small num ' + (pv.value >= pIn ? 'up' : 'down')}>{pctS((pv.value - pIn) / pIn)}</span>
          </button>
          <button className="tile c3" onClick={() => isAdult(s) && go('trade')}>
            <span className="small">Trading · not counted</span>
            {tradeOpen ? (
              <>
                <b className="num">{gbp(tv.value)}</b>
                <span className={'small num ' + (tv.value >= tStart ? 'up' : 'down')}>{pctS((tv.value - tStart) / tStart)}</span>
              </>
            ) : (
              <b>{isAdult(s) ? 'Locked' : '18+ only'}</b>
            )}
          </button>
          <div className="tile c4">
            <span className="small">Holdings</span>
            <b className="num">{Object.keys(s.portfolio.positions).length + Object.keys(s.trading.positions).length + Object.keys(s.tradingUk.positions).length}</b>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3>Budget goals</h3>
          <button className="chip" onClick={() => go('pot')}>
            Open My budget ›
          </button>
        </div>
        {g.target > 0 ? (
          <>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b>{g.name}</b>
              <span className="num muted">
                {gbp(g.saved)} of {gbp(g.target)}
              </span>
            </div>
            <div className="bar">
              <i style={{ width: `${gp}%` }} />
            </div>
          </>
        ) : (
          <p className="muted">No savings goal yet.</p>
        )}
        <div className="tiles">
          <div className="tile">
            <span className="muted small">Save each month</span>
            <b className="num">{gbp(s.monthly)}</b>
          </div>
          <div className="tile">
            <span className="muted small">Spent this month</span>
            <b className="num">{gbp(bs.spent)}</b>
          </div>
          <div className="tile">
            <span className="muted small">Left to spend</span>
            <b className={'num ' + (bs.left >= 0 ? 'up' : 'down')}>{gbp(bs.left)}</b>
          </div>
        </div>
        <p className="muted small num">
          Income {gbp(s.budget.income)} a month · {s.budget.history.length} months closed · goal hit {hits} {hits === 1 ? 'time' : 'times'}
        </p>
      </div>

      <XpBar xp={s.xp} />

      <div className="card">
        <h3>Learning</h3>
        <p className="muted small num">
          {done} of {lessonCount} lessons finished
        </p>
        {ALL_TIERS.map((t) => {
          const ls = LESSONS[t.id];
          const d = ls.filter((l) => s.done[l.id]).length;
          return (
            <div key={t.id} className={`tierrow t-${t.id}`}>
              <span className="small">
                <b>{t.name}</b>
              </span>
              <div className="bar tb">
                <i style={{ width: `${(d / ls.length) * 100}%` }} />
              </div>
              <span className="small num muted">
                {d}/{ls.length}
              </span>
            </div>
          );
        })}
        <p className="small num">
          📚 {Object.keys(s.reading).length} of {BOOKS.length} recommended books read
        </p>
      </div>

      {s.checks.pre && (
        <div className="card">
          <h3>Knowledge check</h3>
          {s.checks.post ? (
            <Compare pre={s.checks.pre} post={s.checks.post} />
          ) : (
            <p className="muted small num">
              First check done. The second one opens after {Math.max(0, s.checks.pre.lessons + POST_AFTER_LESSONS - lessonsDone(s))} more {s.checks.pre.lessons + POST_AFTER_LESSONS - lessonsDone(s) === 1 ? 'lesson' : 'lessons'}, and then you can compare the two.
            </p>
          )}
        </div>
      )}

      <Leaderboard />

      <div className="m-only">
        <Quests s={s} />
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3>Badges</h3>
          <div className="row nowrap" style={{ gap: 6 }}>
            <span className="chip num">
              {earned}/{BADGES.length}
            </span>
            <button className="btn ghost" onClick={toggleBadgesHidden} aria-expanded={!s.badgesHidden} aria-controls="badges-body">
              {s.badgesHidden ? 'Show' : 'Hide'}
            </button>
          </div>
        </div>
        {!s.badgesHidden && (
          <div className="badges" id="badges-body">
            {BADGES.map((b) => (
              <div className={'badge' + (s.badges[b.id] ? '' : ' off')} key={b.id}>
                <span className="medal" aria-hidden="true">
                  {b.glyph}
                </span>
                {b.name}
                <span className="muted small" style={{ fontWeight: 500 }}>
                  {b.how}
                </span>
                <span className="sr-only">{s.badges[b.id] ? 'Earned' : 'Locked'}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Appearance</h3>
        <div className="seg-s" role="group" aria-label="Theme">
          <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}>
            ☀︎ Light
          </button>
          <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}>
            ☾ Dark
          </button>
        </div>
        <div className="seg-s" role="group" aria-label="Style">
          <button className={classicLook(s) ? '' : 'on'} onClick={() => setUiStyle('playful')}>
            Playful
          </button>
          <button className={classicLook(s) ? 'on' : ''} onClick={() => setUiStyle('classic')}>
            Classic
          </button>
        </div>
        <p className="muted small">Playful is bright and bouncy. Classic is calmer, with serif headings and muted colours. {isAdult(s) ? 'Adults start on Classic.' : 'Under-18s start on Playful.'}</p>
      </div>

      <div className="card">
        <h3>Accessibility</h3>
        <div className="seg-s" role="group" aria-label="Text size">
          {(['Normal', 'Large', 'Larger'] as const).map((t, i) => (
            <button key={t} className={(s.a11y?.text ?? 0) === i ? 'on' : ''} aria-pressed={(s.a11y?.text ?? 0) === i} onClick={() => setA11y({ text: i as 0 | 1 | 2 })}>
              {t} text
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" role="switch" checked={!!s.a11y?.calm} onChange={(e) => setA11y({ calm: e.target.checked })} />
          <span>Calm mode: no mascot motion or moving scenes</span>
        </label>
        <p className="muted small">Your device’s reduce-motion setting also stops the motion.</p>
      </div>

      <CustomiseTabs s={s} />

      <div className="card">
        <h3>Life events</h3>
        <p className="muted small">Occasional virtual surprises in My budget, like a repair bill or an extra shift, where you choose how to pay. Emergency fund: {gbp(s.life.fund)}.</p>
        <label className="check">
          <input type="checkbox" role="switch" checked={s.life.on} onChange={(e) => setLifeOn(e.target.checked)} />
          <span>Show life events</span>
        </label>
      </div>

      {native && (
        <div className="card">
          <h3>Daily reminder</h3>
          {/* shortcut: fires at 6pm even on days you already played; reschedule after each session if that annoys people */}
          <p className="muted small">
            A nudge from {buddyName(s.mascot, s.look.nick)} at 6pm each day to keep your {s.streak}-day streak going.
          </p>
          <button
            className={'btn ' + (s.reminder ? 'ghost' : '')}
            onClick={async () => {
              const on = !s.reminder;
              const ok = await setReminder(on, buddyName(s.mascot, s.look.nick));
              setBlocked(on && !ok);
              if (ok) update((d) => void (d.reminder = on));
            }}
          >
            {s.reminder ? 'Turn reminder off' : 'Remind me at 6pm'}
          </button>
          {blocked && (
            <p className="small" style={{ color: 'var(--bad)' }}>
              Notifications are blocked. Turn them on for IFD in the iPhone Settings app.
            </p>
          )}
        </div>
      )}

      <div className="card">
        <span className="tag">Your investor profile</span>
        <h3>{p.name}</h3>
        <p className="muted">{p.blurb}</p>
        <button className="btn ghost" onClick={onRetake}>
          Retake the starting quiz
        </button>
      </div>

      <Research />

      <div className="card">
        <h3>Welcome and tour</h3>
        <p className="muted small">See the welcome screen or the mascot tour of each tab again. Your progress stays as it is.</p>
        <button className="btn ghost" onClick={onWelcome}>
          Show the welcome screen
        </button>
        <button className="btn ghost" onClick={replayTour}>
          Replay the tour
        </button>
      </div>

      <div className="card">
        <h3>Your data</h3>
        <p className="muted small">
          Progress is saved on this device only. Copy a backup code to keep it safe or move it to a new phone. All money is virtual and nothing here is financial advice.
        </p>
        <Backup />
        <h3>Privacy</h3>
        <p className="muted small">
          No account, no adverts, no tracking. IFD never connects to a bank, and nothing you enter leaves this device unless you copy a backup code yourself. Erasing your progress below deletes everything the app holds.
        </p>
        <button
          className={'btn ' + (confirm ? 'bad' : 'ghost')}
          onClick={() => {
            if (!confirm) return setConfirm(true);
            resetStore();
          }}
        >
          {confirm ? 'Tap again to erase everything' : 'Erase all progress'}
        </button>
      </div>
    </>
  );
}
