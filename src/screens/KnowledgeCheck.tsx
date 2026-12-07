import { useMemo, useState } from 'react';
import { Mascot } from '../components/Mascot';
import { CONFIDENCE_LABELS, CONFIDENCE_Q, FORMS, TOPIC_NAMES, type Topic } from '../data/knowledge';
import { shuffle } from '../lib/format';
import { POST_AFTER_LESSONS, formFor, makeResult, score } from '../lib/knowledge';
import { saveCheck } from '../state/actions';
import { getState, useStore } from '../state/store';

/**
 * The 10-question knowledge check with a confidence rating. No right or wrong is shown while answering.
 * After the first sitting nothing is revealed; after the second, the two scores are compared.
 */
export function KnowledgeCheck({ which, onStart, onDone }: { which: 'pre' | 'post'; onStart: () => void; onDone: () => void }) {
  const s = useStore();
  const form = useMemo(() => formFor(getState(), which), [which]);
  const qs = FORMS[form];
  const orders = useMemo(() => qs.map((q) => shuffle(q.o.map((_, i) => i))), [qs]);
  const [i, setI] = useState(-1); // -1 intro, 0-9 questions, 10 confidence, 11 finished
  const [answers, setAnswers] = useState<number[]>([]);
  const [conf, setConf] = useState(0);
  const pick = answers[i];

  const finish = () => {
    saveCheck(which, makeResult(getState(), form, answers, conf));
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
            ? '10 short questions on saving and investing, then one about how confident you feel. It takes about 3 minutes. There are no marks shown and no lives lost: just answer as best you can.'
            : `You have finished ${POST_AFTER_LESSONS} lessons since your first check. Here are 10 similar questions, so you can see how much you have learned.`}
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
    body =
      which === 'pre' || !pre || !post ? (
        <div className="col center">
          <Mascot id={s.mascot} size={84} mood="happy" />
          <h1>Thanks, all saved</h1>
          <p className="muted">After {POST_AFTER_LESSONS} lessons you will get a similar check, and then you can see how far you have come.</p>
        </div>
      ) : (
        <Compare pre={pre} post={post} mascot={s.mascot} />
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
  const a = score(pre.form, pre.answers).byTopic;
  const b = score(post.form, post.answers).byTopic;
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
        {(Object.keys(TOPIC_NAMES) as Topic[]).map((t) => (
          <div key={t}>
            <span>{TOPIC_NAMES[t]}</span>
            <span className="num">
              {a[t][0]}/{a[t][1]} → {b[t][0]}/{b[t][1]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
