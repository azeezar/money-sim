import { useRef, useState } from 'react';
import { MASCOTS, MOODS, MOVE_NAMES, Mascot, MascotPicker, buddyName, type Mood, type Move } from '../components/Mascot';
import { ITEMS, SLOTS, isOpen, nextUnlock, rarity, type Item } from '../components/wardrobe';
import { PERKS, PERK_TAG } from '../lib/perks';
import { BADGES } from '../data/badges';
import { MAX_OUTFITS, buyItem, deleteOutfit, saveOutfit, setMascot, setNick, surpriseMe, wear, wearOutfit } from '../state/actions';
import { useStore } from '../state/store';
import type { MascotId, Slot } from '../state/types';
import { Icon } from '../ui/Icon';

/** Each mascot's personality, in a few words. */
const STYLE: Record<MascotId, string> = { cat: 'smooth', fox: 'sly and bouncy', frog: 'squishy', panda: 'lazy and rolling', penguin: 'waddly', robot: 'glitchy' };
const MOVE_IDS: Move[] = ['i1', 'i2', 'i3', 't1', 't2', 't3', 't4', 'tap'];
const MOOD_NAMES: Record<Mood, string> = { happy: 'Happy', sad: 'Sad', thinking: 'Thinking', surprised: 'Surprised', celebrating: 'Celebrating', sleepy: 'Sleepy' };

export function MyMascot() {
  const s = useStore();
  // The move or mood playing on the big mascot; `k` restarts it on a repeat tap.
  const [play, setPlay] = useState<{ k: number; a: Move | Mood } | null>(null);
  const stop = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (a: Move | Mood) => {
    clearTimeout(stop.current);
    setPlay((p) => ({ k: (p?.k ?? 0) + 1, a }));
    stop.current = setTimeout(() => setPlay(null), a === 'sleepy' || a === 'thinking' || a.startsWith('i') ? 4000 : 2400);
  };
  const names = MOVE_NAMES[s.mascot];
  const [tab, setTab] = useState<Slot>('color');
  // The item last tapped in the wardrobe, and whether it is shown on the preview mascot.
  const [sel, setSel] = useState<Item | null>(null);
  const [peek, setPeek] = useState(false);
  const name = buddyName(s.mascot, s.look.nick);
  const tag = MASCOTS.find((m) => m.id === s.mascot)!.tag;
  const next = nextUnlock(s.xp);
  const prev = Math.max(0, ...ITEMS.filter((i) => i.xp <= s.xp).map((i) => i.xp));
  const opened = ITEMS.filter((i) => isOpen(i, s)).length;
  const badgeName = (id: string) => BADGES.find((b) => b.id === id)?.name ?? id;
  // One unlock label for every card: how it opens, or that it is worn or yours.
  const status = (i: Item, ok: boolean, on: boolean) =>
    on ? 'Wearing' : ok ? 'Unlocked'
    : s.xp < i.xp ? `${i.xp} XP`
    : i.badge && !s.badges[i.badge] ? `${badgeName(i.badge)} badge`
    : `${i.stars} ★`;
  const canBuy = (i: Item) => !isOpen(i, s) && !!i.stars && s.xp >= i.xp && (!i.badge || !!s.badges[i.badge]) && s.stars >= i.stars;
  const pick = (i: Item) => {
    setSel(i);
    setPeek(false);
    if (isOpen(i, s)) wear(i.slot, i.id);
  };

  return (
    <>
      <section className="hero h-mascot">
        <span className="tag">My mascot</span>
        <button className="mascot-stage" onClick={() => show('tap')} aria-label={`Tap ${name}`}>
          {play?.a && (MOODS as string[]).includes(play.a) ? (
            <Mascot key={play.k} id={s.mascot} size={150} mood={play.a as Mood} />
          ) : (
            <Mascot key={play?.k ?? 0} id={s.mascot} size={150} move={play?.a as Move | undefined} />
          )}
        </button>
        <h1>{name}</h1>
        <p className="small">
          {tag} · {STYLE[s.mascot]} · tap me
        </p>
        <label className="field">
          <span>Name your mascot</span>
          <input value={s.look.nick} maxLength={16} placeholder={MASCOTS.find((m) => m.id === s.mascot)!.name} onChange={(e) => setNick(e.target.value)} />
        </label>
      </section>

      <div className="card">
        <h3>Moves</h3>
        <p className="muted small">Tap one to see {name} do it. On their own they pick an idle at random, and doze off after a minute untouched.</p>
        <div className="chips">
          {MOVE_IDS.map((m, i) => (
            <button key={m} className={'chip' + (play?.a === m ? ' on' : '')} onClick={() => show(m)}>
              {i < 3 ? 'Idle: ' : i < 7 ? 'Trick: ' : 'Tap: '}
              {names[i]}
            </button>
          ))}
          {MOODS.map((m) => (
            <button key={m} className={'chip' + (play?.a === m ? ' on' : '')} onClick={() => show(m)}>
              {MOOD_NAMES[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3>Wardrobe</h3>
          <span className="chip num">
            {opened} / {ITEMS.length} unlocked
          </span>
        </div>
        {next ? (
          <>
            <p className="muted small">
              {s.xp} XP. Next unlock: <b>{next.name}</b> at {next.xp} XP ({next.xp - s.xp} to go).
            </p>
            <div className="bar pri">
              <i style={{ width: `${Math.min(100, ((s.xp - prev) / (next.xp - prev)) * 100)}%` }} />
            </div>
          </>
        ) : (
          <p className="muted small">Everything XP can unlock is open. Mix and match.</p>
        )}
        <div className="wpreview">
          <Mascot id={s.mascot} size={110} look={peek && sel ? { ...s.look, [sel.slot]: sel.id } : undefined} />
          <div className="col">
            {sel ? (
              <>
                <b>{sel.name}</b>
                <span className="muted small">
                  {rarity(sel)} · {status(sel, isOpen(sel, s), s.look[sel.slot] === sel.id)}
                </span>
                {sel.perk && <span className="small">⚡ {PERKS[sel.perk]}</span>}
                {peek && <span className="tag">Preview</span>}
              </>
            ) : (
              <span className="muted small">Tap an item to wear it, or to see what it takes to unlock.</span>
            )}
          </div>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button className="btn ghost" disabled={!sel} onClick={() => setPeek(!peek)}>
            {peek ? 'Stop preview' : 'Preview on my mascot'}
          </button>
          {sel && canBuy(sel) && (
            <button className="btn" onClick={() => buyItem(sel.slot, sel.id) && setPeek(false)}>
              Buy for {sel.stars} ★
            </button>
          )}
          <button className="btn ghost" onClick={() => (surpriseMe(), setPeek(false))}>
            🎲 Random
          </button>
        </div>
        <p className="muted small">You have {s.stars} ★. Some items need a badge or stars. ⚡ items have a small perk while worn.</p>
        <div className="chips wtabs" role="tablist" aria-label="Wardrobe slots">
          {SLOTS.map(({ slot, name: t }) => (
            <button key={slot} role="tab" aria-selected={tab === slot} className={'chip' + (tab === slot ? ' on' : '')} onClick={() => (setTab(slot), setSel(null), setPeek(false))}>
              {t}
            </button>
          ))}
        </div>
        <div className="mgrid wgrid" role="radiogroup" aria-label={SLOTS.find((x) => x.slot === tab)!.name}>
          {ITEMS.filter((i) => i.slot === tab).map((i) => {
            const ok = isOpen(i, s);
            const on = s.look[tab] === i.id;
            return (
              <button key={i.id} type="button" role="radio" aria-checked={on} className={'mbtn wcard' + (on ? ' on' : '') + (ok ? '' : ' locked') + (sel === i ? ' sel' : '')} onClick={() => pick(i)}>
                <Mascot id={s.mascot} size={52} still look={{ ...s.look, [tab]: i.id }} />
                <b>{i.name}</b>
                <span className={'rar r-' + rarity(i)}>{rarity(i)}</span>
                <span className="row" style={{ gap: 3, justifyContent: 'center' }}>
                  {!ok && <Icon name="lock" size={12} />} {status(i, ok, on)}
                </span>
                <span className="perk">{i.perk ? `⚡ ${PERK_TAG[i.perk]}` : '\u00a0'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3>Saved outfits</h3>
        <p className="muted small">Keep up to {MAX_OUTFITS} looks and switch between them in one tap.</p>
        <div className="mgrid">
          {s.outfits.map((o, i) => (
            <div key={i} className="mbtn">
              <button type="button" className="outfit" onClick={() => wearOutfit(i)} aria-label={`Wear outfit ${i + 1}`}>
                <Mascot id={s.mascot} size={52} still look={{ ...o, nick: '' }} />
                <b>Outfit {i + 1}</b>
              </button>
              <span className="row" style={{ gap: 4, justifyContent: 'center' }}>
                <button type="button" className="linkish" onClick={() => saveOutfit(i)} aria-label={`Replace outfit ${i + 1} with what you are wearing`}>
                  Replace
                </button>
                ·
                <button type="button" className="linkish" onClick={() => deleteOutfit(i)} aria-label={`Delete outfit ${i + 1}`}>
                  Delete
                </button>
              </span>
            </div>
          ))}
          {s.outfits.length < MAX_OUTFITS && (
            <button type="button" className="mbtn" onClick={() => saveOutfit(s.outfits.length)}>
              <Mascot id={s.mascot} size={52} still />
              <b>Save this look</b>
              <span>{MAX_OUTFITS - s.outfits.length} free</span>
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Choose your mascot</h3>
        <p className="muted small">Every mascot has its own moves, and wears whatever you have picked below.</p>
        <MascotPicker value={s.mascot} onChange={setMascot} />
      </div>

    </>
  );
}
