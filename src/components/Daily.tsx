import { useState } from 'react';
import { minuteFor } from '../data/minute';
import { backupDue, recap, recapLines } from '../lib/daily';
import { dayKey, gbp } from '../lib/format';
import { doMinute, markSeen } from '../state/actions';
import { exportSave } from '../state/store';
import type { State } from '../state/types';
import { toast } from '../ui/toast';
import { Mascot } from './Mascot';

/** The 20-second daily check-in. Any answer keeps the streak alive. */
export function MoneyMinute({ s }: { s: State }) {
  const m = minuteFor(dayKey());
  const [pick, setPick] = useState<number | null>(null);
  if (s.minute === dayKey() && pick === null) return null;
  return (
    <div className="card minute">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3>⏱ Money minute</h3>
        <span className="muted small">Keeps your streak</span>
      </div>
      <p>{m.q}</p>
      <div className="opts">
        {m.o.map((o, i) => (
          <button key={o} className={'opt ' + (pick === null ? '' : i === m.a ? 'ok' : i === pick ? 'no' : '')} disabled={pick !== null} onClick={() => (setPick(i), doMinute())}>
            {o}
          </button>
        ))}
      </div>
      {pick !== null && (
        <p className={'fb ' + (pick === m.a ? 'good' : 'bad')} aria-live="polite">
          <b>{pick === m.a ? 'Spot on. ' : 'Good try. '}</b>
          {m.why} Streak safe for today.
        </p>
      )}
    </div>
  );
}

/** Draw the recap as a square PNG. Counts only, nothing personal. */
async function recapImage(lines: string[], tip: string): Promise<Blob | null> {
  const c = document.createElement('canvas');
  c.width = c.height = 1080;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#6a45e8');
  grad.addColorStop(1, '#ff5fa2');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1080, 1080);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.font = '800 72px system-ui, sans-serif';
  g.fillText('My IFD week', 540, 200);
  g.font = '700 58px system-ui, sans-serif';
  lines.forEach((l, i) => g.fillText(l, 540, 360 + i * 110));
  g.font = 'italic 500 40px system-ui, sans-serif';
  g.fillText(`“${tip}”`, 540, 880, 960);
  g.font = '500 30px system-ui, sans-serif';
  g.fillText('Virtual money only. Education, not financial advice.', 540, 1010);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

/** This week at a glance, with a tip from the mascot. Shares as an image with no personal data. */
export function WeekRecap({ s }: { s: State }) {
  const r = recap(s);
  const lines = recapLines(r);
  const share = async () => {
    const blob = await recapImage(lines, r.tip);
    if (!blob) return;
    const file = new File([blob], 'ifd-week.png', { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) return void (await navigator.share({ files: [file], title: 'My IFD week' }));
    } catch {
      return; // the user closed the share sheet
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Recap image saved.');
  };
  return (
    <div className="card recap">
      <h3>This week</h3>
      <div className="recap-grid num">
        <span><b>{r.lessons}</b> lessons</span>
        <span><b>{r.xp}</b> XP</span>
        <span><b>{r.streak}</b> day streak</span>
        <span><b>{r.left === null ? '–' : r.left >= 0 ? gbp(r.left) : '−' + gbp(-r.left)}</b> {r.left === null ? 'no budget yet' : r.left >= 0 ? 'left in plan' : 'over plan'}</span>
      </div>
      <div className="row recap-tip">
        <Mascot id={s.mascot} size={48} />
        <p className="small">{r.tip}</p>
      </div>
      <button className="btn ghost" onClick={share}>
        Share as an image
      </button>
      <p className="muted small">The image shows counts only: no name, goal or amounts.</p>
    </div>
  );
}

/** After a week of use: there are no accounts, so suggest keeping the backup code safe. */
export function BackupNudge({ s }: { s: State }) {
  if (!backupDue(s)) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportSave());
      toast('Backup code copied. Keep it somewhere safe, like your notes app.');
      markSeen(['backupTip']);
    } catch {
      toast('Copy it from Profile, under Backup.');
    }
  };
  return (
    <div className="card fb good" role="note">
      <b>Keep your progress safe</b>
      <p className="small">There are no accounts, so your progress lives only on this device. Copy your backup code and keep it somewhere safe, like your notes app.</p>
      <div className="row" style={{ gap: 8 }}>
        <button className="btn" onClick={copy}>
          Copy backup code
        </button>
        <button className="btn ghost" onClick={() => markSeen(['backupTip'])}>
          Not now
        </button>
      </div>
    </div>
  );
}
