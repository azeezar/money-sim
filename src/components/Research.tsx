import { useState } from 'react';
import { isAdult } from '../lib/access';
import { exportCsv, exportJson } from '../lib/research';
import { joinResearch, leaveResearch } from '../state/actions';
import { useStore } from '../state/store';

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Profile card for research mode: join through a consent screen, export, or withdraw and delete. */
export function Research() {
  const s = useStore();
  const r = s.research;
  const [consent, setConsent] = useState(false);
  const [confirm, setConfirm] = useState(false);

  if (!isAdult(s))
    return (
      <div className="card">
        <h3>Research mode</h3>
        <p className="muted small">Research mode is for people aged 18 and over. Nothing you do in IFD is logged for research.</p>
      </div>
    );

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3>Research mode</h3>
        <span className={'chip' + (r.on ? ' on' : '')}>{r.on ? 'On' : 'Off'}</span>
      </div>
      {r.on && r.id ? (
        <>
          <p className="muted small">
            Thank you for taking part. Your participant ID is <b className="num">{r.id}</b>. <span className="num">{r.log.length}</span> {r.log.length === 1 ? 'event is' : 'events are'} logged on this device. Nothing is sent anywhere: export the file and share it yourself.
          </p>
          <div className="row">
            <button className="btn ghost grow" onClick={() => download(`ifd-${r.id}.json`, exportJson(s), 'application/json')}>
              Export my data (JSON)
            </button>
            <button className="btn ghost grow" onClick={() => download(`ifd-${r.id}.csv`, exportCsv(s), 'text/csv')}>
              Export my data (CSV)
            </button>
          </div>
          <button
            className={'btn ' + (confirm ? 'bad' : 'ghost')}
            onClick={() => {
              if (!confirm) return setConfirm(true);
              leaveResearch();
              setConfirm(false);
            }}
          >
            {confirm ? 'Tap again to withdraw and delete the log' : 'Withdraw and delete my research data'}
          </button>
        </>
      ) : (
        <>
          <p className="muted small">Help a university study of how people learn about money. It is optional and off unless you turn it on.</p>
          <button className="btn ghost" onClick={() => setConsent(true)}>
            Read about it and decide
          </button>
        </>
      )}
      {consent && <Consent onClose={() => setConsent(false)} />}
    </div>
  );
}

function Consent({ onClose }: { onClose: () => void }) {
  const [agree, setAgree] = useState(false);
  return (
    <div className="over" role="dialog" aria-modal="true" aria-labelledby="consent-h">
      <div className="over-in">
        <div className="lbody">
          <span className="tag">Research mode</span>
          <h1 id="consent-h">Taking part in the study</h1>
          <p>IFD is part of a university dissertation on how people learn about saving and investing. You can help by letting the app keep a record of how you use it.</p>
          <div className="learnsec">
            <h3>What is recorded</h3>
            <p>Your knowledge check answers and scores, your answers to lesson questions, each budget month you close (income, spending and savings), your virtual trades, your Scam Spotter answers and the choices you make in life events. Each record has a time stamp and a random participant ID.</p>
          </div>
          <div className="learnsec">
            <h3>What is never recorded</h3>
            <p>Your name, date of birth, goal name or spending notes. Nothing about anyone under 18. All money in IFD is virtual.</p>
          </div>
          <div className="learnsec">
            <h3>Where it goes</h3>
            <p>The record stays on this device. Nothing is uploaded. If you choose to share it, use Export my data on your Profile and send the file to the researcher yourself.</p>
          </div>
          <div className="learnsec">
            <h3>Your choice</h3>
            <p>Taking part is voluntary and the app works the same either way. You can withdraw at any time on your Profile, which stops the recording and deletes everything recorded. Data you have already sent to the researcher can be withdrawn by quoting your participant ID.</p>
          </div>
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I am 18 or over, I have read this, and I agree to take part.</span>
          </label>
        </div>
        <div className="col">
          <button
            className="btn wide"
            disabled={!agree}
            onClick={() => {
              joinResearch();
              onClose();
            }}
          >
            Take part
          </button>
          <button className="btn ghost wide" onClick={onClose}>
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
}
