import { useRef, useState } from 'react';
import { Mascot } from '../components/Mascot';
import { SCAMS } from '../data/scams';
import { logScam } from '../state/actions';
import type { MascotId } from '../state/types';
import { GOOD_SCORE, ROUND, deal, isRight, swipeChoice } from './scam';

/** Swipe left for scam, right for safe (or use the buttons), then see the signs. */
export function ScamSpotter({ kid, mascot, onFinish }: { kid: boolean; mascot: MascotId; onFinish: (good: boolean) => void }) {
  const [cards, setCards] = useState(() => deal(SCAMS));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<'scam' | 'safe' | null>(null);
  const [dx, setDx] = useState(0);
  const start = useRef<number | null>(null);
  const c = cards[i];

  const answer = (choice: 'scam' | 'safe') => {
    if (picked) return;
    setPicked(choice);
    setDx(0);
    const ok = isRight(c, choice);
    if (ok) setScore((n) => n + 1);
    logScam(c.id, choice, ok);
  };
  const next = () => {
    setPicked(null);
    if (i + 1 === ROUND) onFinish(score >= GOOD_SCORE);
    setI(i + 1);
  };

  if (i >= ROUND) {
    const good = score >= GOOD_SCORE;
    return (
      <div className="card">
        {kid && (
          <div className="center">
            <Mascot id={mascot} size={84} mood={good ? 'celebrating' : 'sad'} />
          </div>
        )}
        <div className={'fb ' + (good ? 'good' : 'bad')}>
          <b>
            {score} of {ROUND} spotted
          </b>
          <p>{good ? (kid ? 'Great spotting! You know the tricks to look out for.' : 'Sharp eyes. Those are the signs that give scams away.') : kid ? 'Good try! Have another go and look for the signs.' : 'Scams are built to look real. Another round will help the signs stick.'}</p>
          <p className="small">{kid ? 'If a message ever worries you, show it to a trusted adult before you do anything.' : 'Real scams in the UK can be reported by forwarding texts to 7726, a free number run by phone networks.'}</p>
        </div>
        <button
          className="btn coin wide"
          onClick={() => {
            setCards(deal(SCAMS));
            setI(0);
            setScore(0);
          }}
        >
          Play again
        </button>
      </div>
    );
  }

  const right = picked && isRight(c, picked);
  const signs = kid && c.kidSigns ? c.kidSigns : c.signs;
  return (
    <div className="scam col">
      <p className="muted small center">
        Card {i + 1} of {ROUND} · {score} right{picked ? '' : ' · Swipe left for scam, right for safe'}
      </p>
      <div
        className={'scamcard card' + (picked ? (c.scam ? ' is-scam' : ' is-safe') : '')}
        style={{ transform: dx ? `translateX(${dx}px) rotate(${dx / 25}deg)` : undefined }}
        onPointerDown={(e) => {
          if (picked) return;
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => start.current !== null && setDx(e.clientX - start.current)}
        onPointerUp={() => {
          if (start.current === null) return;
          start.current = null;
          const choice = swipeChoice(dx);
          if (choice) answer(choice);
          else setDx(0);
        }}
        onPointerCancel={() => ((start.current = null), setDx(0))}
      >
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="tag">{c.kind}</span>
          {dx !== 0 && <b className={dx < 0 ? 'down' : 'up'}>{dx < 0 ? '🚩 Scam' : '✓ Safe'}</b>}
        </div>
        <span className="small muted">From: {c.from}</span>
        <p>{c.body}</p>
        <span className="small muted">Invented example. Not a real company or person.</span>
      </div>

      {!picked ? (
        <div className="row">
          <button className="btn ghost grow" onClick={() => answer('scam')}>
            🚩 Scam
          </button>
          <button className="btn ghost grow" onClick={() => answer('safe')}>
            ✓ Safe
          </button>
        </div>
      ) : (
        <div className={'fb ' + (right ? 'good' : 'bad')} aria-live="polite">
          <b>
            {right ? 'Right: ' : 'Not quite: '}
            {c.scam ? 'this is a scam' : 'this one looks genuine'}
          </b>
          <span className="small">{c.scam ? 'Warning signs' : 'Why it looks OK'}</span>
          <ul className="small">
            {signs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <button className="btn wide" autoFocus onClick={next}>
            {i + 1 === ROUND ? 'See my score' : 'Next'}
          </button>
        </div>
      )}
    </div>
  );
}
