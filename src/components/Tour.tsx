import { useEffect, useState } from 'react';
import { planLine } from '../lib/goal';
import { markSeen } from '../state/actions';
import { useStore } from '../state/store';
import { Cutscene, type SceneId } from './Cutscene';

type Step = { v: string; scene: SceneId; t: string; say: string };

const ALL: Step[] = [
  { v: 'learn', scene: 'plan', t: 'My plan', say: 'My plan is the card at the top of Learn. It is built from your own goal and budget, and shows when you will get there and one next step.' },
  { v: 'learn', scene: 'learn', t: 'Learn', say: 'Short lessons with a hands-on activity in each. Finish them to earn XP and unlock new tiers.' },
  { v: 'pot', scene: 'pot', t: 'My budget', say: 'Plan your month, log what you spend, and hit your saving goal for bonus XP.' },
  { v: 'games', scene: 'games', t: 'Games', say: 'Arcade games for every lesson. Play to practise and win stars.' },
  { v: 'mascot', scene: 'mascot', t: 'Mascot', say: 'Your XP unlocks hats, colours and more for me. Tap me, or try my moves.' },
  { v: 'portfolio', scene: 'portfolio', t: 'Portfolio', say: 'Later on, invest virtual money in funds and shares and watch it grow over the years. It opens with XP.' },
  { v: 'trade', scene: 'trade', t: 'Trade', say: 'A trading simulator with charts and orders, using virtual money. It opens last, once you know the basics.' },
];

/** A short tour of the tabs as mascot scenes, shown once. `go` opens the tab being described. Under-18s never hear about Trade.
 *  `hidden` names the tabs the user has hidden, so the last scene says where to turn them back on. */
export function Tour({ go, adult, hidden }: { go: (v: string) => void; adult: boolean; hidden: string[] }) {
  const s = useStore();
  const [i, setI] = useState(0);
  const [take, setTake] = useState(0);
  const steps = ALL.filter((x) => adult || x.v !== 'trade');
  const st = steps[i];
  const last = i === steps.length - 1;
  const to = (n: number) => (setI(n), go(steps[n].v));
  // Open the first scene's tab too (the tour can be replayed from Profile).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => go(steps[0].v), []);
  return (
    <div className="t2-sheetwrap" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="t2-sheet unlockpop">
        <div className="center">
          <span className="tag">
            Quick tour · {i + 1} of {steps.length}
          </span>
          <h2 id="tour-title">{st.t}</h2>
        </div>
        <div className="scene">
          <Cutscene key={`${i}-${take}`} id={st.scene} mascot={s.mascot} look={s.look} />
          <div className="bubble" aria-live="polite">
            <p>{st.say}</p>
            {i === 0 && <p className="num">
              <b>{planLine(s)}</b>
            </p>}
            {last && hidden.length > 0 && (
              <p className="small">
                To keep things simple, {hidden.join(' and ')} {hidden.length > 1 ? 'are' : 'is'} hidden from your tabs for now. Turn {hidden.length > 1 ? 'them' : 'it'} on any time in Profile, under Customise tabs.
              </p>
            )}
          </div>
        </div>
        <div className="row">
          {i > 0 ? (
            <button className="btn ghost" onClick={() => to(i - 1)}>
              Back
            </button>
          ) : (
            <button className="btn ghost" onClick={() => markSeen(['tour'])}>
              Skip
            </button>
          )}
          <button className="btn grow" onClick={() => (last ? (markSeen(['tour']), go('learn')) : to(i + 1))}>
            {last ? 'Start learning' : 'Next'}
          </button>
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
          <button className="linkish small" onClick={() => setTake(take + 1)}>
            ↻ Replay
          </button>
          {i > 0 && (
            <button className="linkish small" onClick={() => markSeen(['tour'])}>
              Skip the tour
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
