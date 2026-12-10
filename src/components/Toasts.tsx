import { useEffect, useRef, useState } from 'react';
import { savedAt, useStore } from '../state/store';
import { useToasts } from '../ui/toast';

// Opening the app saves too (daily resets); only changes after that get the note.
const opened = Date.now();

/** A quiet "Saved on this device" after changes, at most every 20 seconds. */
function SavedNote() {
  const s = useStore();
  const [on, setOn] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    if (Date.now() - opened < 3000 || !savedAt || Date.now() - last.current < 20_000) return;
    last.current = Date.now();
    setOn(true);
    const t = setTimeout(() => setOn(false), 1800);
    return () => clearTimeout(t);
  }, [s]);
  return on ? <div className="saved-note" role="status">✓ Saved on this device</div> : null;
}

export function Toasts() {
  const items = useToasts();
  return (
    <div id="toasts" aria-live="polite">
      <SavedNote />
      {items.slice(-3).map((t) => (
        <div className="toast" key={t.id}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
