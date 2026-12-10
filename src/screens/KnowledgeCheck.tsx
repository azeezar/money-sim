import { useMemo, useState } from 'react';
import { Mascot } from '../components/Mascot';
import { CONFIDENCE_LABELS, CONFIDENCE_Q, FORMS, NOT_SURE, PATH_NAMES, TOPIC_NAMES, type Topic } from '../data/knowledge';
import { shuffle } from '../lib/format';
import { POST_AFTER_LESSONS, checkPath, formFor, makeResult, score, switchOffer, topicsOf } from '../lib/knowledge';
import { saveCheck, setLessonPath } from '../state/actions';
import { getState, useStore } from '../state/store';
import { toast } from '../ui/toast';

/**
 * The 10-question knowledge check with a confidence rating. No right or wrong is shown while answering.
 * After the first sitting nothing is revealed; after the second, the two scores are compared.
 */
export function KnowledgeCheck({ which, onStart, onDone }: { which: 'pre' | 'post'; onStart: () => void; onDone: () => void }) {
  const s = useStore();
  const form = useMemo(() => formFor(getState(), which), [which]);
  const path = useMemo(() => checkPath(getState()), []);
  const qs = FORMS[path][form];
  const orders = useMemo(() => qs.map((q) => shuffle(q.o.map((_, i) => i))), [qs]);
  const [i, setI] = useState(-1); // -1 intro, 0-9 questions, 10 confidence, 11 finished
  const [answers, setAnswers] = useState<number[]>([]);
  const [conf, setConf] = useState(0);
  const pick = answers[i];

  const finish = () => {
    saveCheck(which, makeResult(getState(), path, form, answers, conf));
    setI(11);
  };

  let body;
  let foot;
  if (i === -1) {
    body = (
      <div className="col center">
        <Mascot id={s.mascot} size={84} />
        <h1>{which === 'pre' ? 'A quick knowledge check' : 'Time for your second check'}</h1>
        <p className="muted">
          {which === 'pre'
            ? '10 short questions on saving and investing, then one about how confident you feel. It takes about 3 minutes. There are no marks shown and no lives lost. If you don’t know, pick Not sure: that’s fine.'
            : `You have finished ${POST_AFTER_LESSONS} lessons since your first check. Here are 10 similar questions, so you can see how much you have learned. Not sure is always fine to pick.`}
        </p>
      </div>
    );
    foot = (
      <button
        className="btn wide"
        onClick={() => {
          onStart();
          setI(0);
        }}
      >
        Start
      </button>
    );
  } else if (i < qs.length) {
    const q = qs[i];
    body = (
      <>
        <span className="tag">
          Question {i + 1} of {qs.length}
        </span>
        <h2>{q.q}</h2>
        <div className="opts" role="radiogroup" aria-label={q.q}>
          {orders[i].map((ix) => (
            <button key={ix} role="radio" aria-checked={pick === ix} className={'opt' + (pick === ix ? ' sel' : '')} onClick={() => setAnswers((a) => Object.assign([...a], { [i]: ix }))}>
              {q.o[ix]}
            </button>
          ))}
          <button role="radio" aria-checked={pick === NOT_SURE} className={'opt notsure' + (pick === NOT_SURE ? ' sel' : '')} onClick={() => setAnswers((a) => Object.assign([...a], { [i]: NOT_SURE }))}>
            Not sure
          </button>
        </div>
      </>
    );
    foot = (
      <div className="row">
        {i > 0 && (
          <button className="btn ghost" onClick={() => setI(i - 1)}>
            Back
          </button>
        )}
        <button className="btn grow" disabled={pick === undefined} onClick={() => setI(i + 1)}>
          Next
        </button>
      </div>
    );
  } else if (i === qs.length) {
    body = (
      <>
        <span className="tag">Last one</span>
        <h2>{CONFIDENCE_Q}</h2>
        <div className="opts" role="radiogroup" aria-label={CONFIDENCE_Q}>
          {CONFIDENCE_LABELS.map((label, k) => (
            <button key={label} role="radio" aria-checked={conf === k + 1} className={'opt' + (conf === k + 1 ? ' sel' : '')} onClick={() => setConf(k + 1)}>
              <b className="num">{k + 1}</b> · {label} confident
            </button>
          ))}
        </div>
      </>
    );
    foot = (
      <div className="row">
        <button className="btn ghost" onClick={() => setI(i - 1)}>
          Back
        </button>
        <button className="btn grow" disabled={!conf} onClick={finish}>
          Finish
        </button>
      </div>
    );
  } else {
    const pre = s.checks.pre;
    const post = s.checks.post;
    const mine = which === 'pre' ? pre : post;
    const offer = mine && switchOffer(s, mine);
    body = (
      <>
        {which === 'pre' || !pre || !post ? (
          <div className="col center">
            <Mascot id={s.mascot} size={84} mood="happy" />
            <h1>Thanks, all saved</h1>
            <p className="muted">After {POST_AFTER_LESSONS} lessons you will get a similar check, and then you can see how far you have come.</p>
          </div>
        ) : (
          <Compare pre={pre} post={post} mascot={s.mascot} />
        )}
        {offer && (
          <div className="fb good">
            <b>{offer === 'confident' ? 'You know a lot of this already' : 'Want to start with the basics?'}</b>
            <p className="small">
              {offer === 'confident'
                ? 'You could switch your lessons to the Confident path. Learn will start you at Intermediate.'
                : 'You could switch your lessons to the Starter path. Learn will start you at Novice, with the everyday basics.'}{' '}
              Your knowledge checks stay on the {PATH_NAMES[mine!.path!]} path, so your scores can still be compared.
            </p>
            <button className="btn ghost" onClick={() => (setLessonPath(offer), toast(`Lessons switched to the ${PATH_NAMES[offer]} path`))}>
              Switch my lessons to {PATH_NAMES[offer]}
            </button>
          </div>
        )}
      </>
    );
    foot = (
      <button className="btn wide" onClick={onDone}>
        {which === 'pre' ? 'Start learning' : 'Back to the app'}
      </button>
    );
  }

  return (
    <div className="over">
      <div className="over-in">
        {i >= 0 && i <= qs.length && (
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={qs.length + 1} aria-valuenow={i} aria-label="Check progress">
            <i style={{ width: `${(i / (qs.length + 1)) * 100}%` }} />
          </div>
        )}
        <div className="lbody">{body}</div>
        {foot}
      </div>
    </div>
  );
}

type R = NonNullable<ReturnType<typeof useStore>['checks']['pre']>;

/** Before and after, overall and by topic. Answers themselves are still not shown. */
export function Compare({ pre, post, mascot }: { pre: R; post: R; mascot?: ReturnType<typeof useStore>['mascot'] }) {
  const a = score(pre, pre.answers).byTopic;
  const b = score(post, post.answers).byTopic;
  const topics = [...new Set([...topicsOf(pre), ...topicsOf(post)])];
  const up = post.score - pre.score;
  return (
    <div className="col" style={{ gap: 12 }}>
      {mascot && (
        <div className="col center">
          <Mascot id={mascot} size={84} mood={up >= 0 ? 'happy' : undefined} />
          <h1>{up > 0 ? `Up ${up} ${up === 1 ? 'mark' : 'marks'}!` : up === 0 ? 'Holding steady' : 'Worth another look'}</h1>
        </div>
      )}
      <div className="tiles">
        <div className="tile">
          <span className="small muted">First check</span>
          <b className="num">{pre.score}/10</b>
        </div>
        <div className="tile">
          <span className="small muted">Second check</span>
          <b className="num">{post.score}/10</b>
        </div>
        <div className="tile">
          <span className="small muted">Confidence</span>
          <b className="num">
            {pre.confidence} → {post.confidence}
          </b>
        </div>
      </div>
      <div className="log">
        {topics.map((t: Topic) => (
          <div key={t}>
            <span>{TOPIC_NAMES[t]}</span>
            <span className="num">
              {a[t] ? `${a[t][0]}/${a[t][1]}` : '–'} → {b[t] ? `${b[t][0]}/${b[t][1]}` : '–'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
