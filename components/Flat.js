import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Icon from './Icons';
import { MusicButton } from './Soundtrack';
import { useMotionSettings } from './Motion';
import { SPOTS } from './flat/spots';
import Talk from './flat/Talk';
import styles from '../styles/Flat.module.css';

/* The cards that open beside each object. Each gets { flat, close }. See flat/README.md. */
const loading = () => null;
const CARDS = {
  laptop: dynamic(() => import('./flat/Desktop'), { ssr: false, loading }),
  bag: dynamic(() => import('./flat/FightCard'), { ssr: false, loading }),
  cans: dynamic(() => import('./flat/Cans'), { ssr: false, loading }),
  stove: dynamic(() => import('./flat/Kitchen'), { ssr: false, loading }),
  board: dynamic(() => import('./flat/Board'), { ssr: false, loading }),
  phone: dynamic(() => import('./flat/Phone'), { ssr: false, loading }),
  globe: dynamic(() => import('./flat/Globe'), { ssr: false, loading }),
  fridge: dynamic(() => import('./flat/Fridge'), { ssr: false, loading }),
};
const Hunt = dynamic(() => import('./flat/Hunt'), { ssr: false, loading });

function supported() {
  try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; }
}

/* Where links to the old pages and sections lead now: an object, or an app on the laptop. */
const OLD = { work: 'laptop', apps: 'phone', skills: 'globe', journey: 'bag', photos: 'fridge', journal: 'fridge', about: 'me', contact: 'laptop/mail', resume: 'laptop/resume' };

export default function Flat({ onPlain }) {
  const canvas = useRef(null), engine = useRef(null), tags = useRef({}), stage = useRef(null), opener = useRef(null);
  const [ready, setReady] = useState(false);
  const [focus, setFocus] = useState(null);
  const [cue, setCue] = useState(null); // the short scene playing before an object opens
  const [lamp, setLamp] = useState(false);
  const bubble = useRef(null), wanted = useRef(null);
  const [settled, setSettled] = useState(false);
  const [uv, setUv] = useState(false);
  const [walked, setWalked] = useState(false);
  const [ids, setIds] = useState([]);
  const { enabled } = useMotionSettings();
  const motion = useRef(enabled); motion.current = enabled;

  const go = useCallback((id, options) => { engine.current?.go(id, options); }, []);
  const close = useCallback(() => { go(null); }, [go]);
  /* What a card may do to the world. Stable for the life of the flat. */
  const flat = useMemo(() => ({
    go, close,
    send: (id, action, data) => engine.current?.send(id, action, data),
    on: (f) => engine.current?.api.on(f) || (() => {}),
    screen: (id) => engine.current?.screen(id),
    /* Walk along the wall on a phone, in steps of one screen: -1 or 1. */
    slide: (dir) => { const f = engine.current; if (f?.slide != null) f.slideTo(f.slide - 2.42 + dir * 2.7); },
    uv: (on) => { setUv(on); engine.current?.uv(on); },
    /* Straight to a window on the laptop, without the short scene: 'mail' or 'resume'. */
    app: (id) => {
      const f = engine.current; wanted.current = id; if (!f) return;
      setUv(false); f.uv(false);
      if (f.focus === 'laptop') f.api.emit('app'); else f.go('laptop', { straight: true });
    },
    takeApp: () => { const id = wanted.current; wanted.current = null; return id; },
  }), [go, close]);

  useEffect(() => {
    if (!supported()) { onPlain(); return undefined; }
    let off = false, made;
    (async () => {
      const [{ default: create }, { default: makers }] = await Promise.all([import('../flat/engine'), import('../flat/objects')]);
      await document.fonts.ready;
      if (off || !canvas.current) return;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let wasFlying = true, first = 0;
      made = create(canvas.current, {
        makers, still,
        onEvent: (type, data) => {
          if (type === 'focus') { setFocus(data); setSettled(false); wasFlying = true; }
          else if (type === 'cue') setCue(data); else if (type === 'lamp') setLamp(data); else if (type === 'lights-out') { setUv(true); engine.current?.uv(true); }
        },
        onFrame: (project, { fly }) => {
          if (wasFlying && fly >= 1) { wasFlying = false; setSettled(true); }
          made?.objects.forEach((o) => {
            const el = tags.current[o.id]; if (!el) return;
            const [x, y, seen] = project(o.anchor);
            el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
            el.style.visibility = seen ? '' : 'hidden';
          });
          const say = bubble.current, him = say && made?.api.object('me');
          if (him) { // keep the whole bubble on screen, with its tail on his head
            const [x, y] = project(him.mouth), w = say.offsetWidth / 2 + 10, wide = canvas.current.clientWidth, left = Math.min(wide - w, Math.max(w, x)), top = Math.max(say.offsetHeight + (wide < 761 ? 116 : 84), y);
            say.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, -100%)`; say.style.setProperty('--tail', `${(x - left).toFixed(1)}px`);
          }
          if (++first === 3) setReady(true);
        },
      });
      engine.current = made; setIds(made.objects.filter((o) => o.label).map((o) => o.id));
      if (process.env.NODE_ENV !== 'production' || window.location.search.includes('debug')) window.flat = made;
    })();
    const vis = () => engine.current?.pause(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => { off = true; document.removeEventListener('visibilitychange', vis); made?.dispose(); engine.current = null; };
  }, [onPlain]);

  // Somebody came in through an old link, or asked to talk before the room was ready.
  useEffect(() => {
    if (!ready) return;
    const [id, app] = (OLD[window.location.hash.slice(1)] || '').split('/');
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    if (app || wanted.current) flat.app(app || wanted.current); else if (id) flat.go(id, { straight: true });
  }, [ready, flat]);

  // Escape steps back out; focus returns to the label that opened the card.
  useEffect(() => {
    const key = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (focus || cue) close(); else if (uv) flat.uv(false);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [focus, cue, uv, close, flat]);
  // He notices you once you have had a moment to look around.
  const free = ready && !focus && !cue && !uv;
  useEffect(() => {
    if (!free) return undefined;
    const id = setTimeout(() => engine.current?.send('me', 'hello'), 1600);
    return () => clearTimeout(id);
  }, [free]);
  useEffect(() => {
    if (focus) opener.current = focus;
    else if (opener.current) { tags.current[opener.current]?.focus({ preventScroll: true }); opener.current = null; }
  }, [focus]);

  /* One pointer handler: move to look, drag sideways on a phone to walk along the wall, tap to pick up. */
  const drag = useRef(null);
  const at = (e) => { const r = stage.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
  const move = (e) => {
    const f = engine.current; if (!f) return;
    const [x, y] = at(e); f.point(x, y);
    if (drag.current) {
      const dx = x - drag.current.last; drag.current.last = x; drag.current.far += Math.abs(dx);
      if (e.pointerType !== 'mouse' && !uv) { f.slideBy(dx); if (drag.current.far > 60) setWalked(true); }
    } else if (e.pointerType === 'mouse' && !f.focus && !f.cue) { const p = f.pick(x, y); f.hover(p?.id || null); canvas.current.style.cursor = p ? 'pointer' : ''; }
  };
  const down = (e) => { const [x, y] = at(e); drag.current = { last: x, far: 0 }; engine.current?.point(x, y); };
  const up = (e) => {
    const f = engine.current, d = drag.current; drag.current = null;
    if (!f || !d || d.far > 9) return;
    if (f.cue) { f.skip(); return; }
    const [x, y, r] = at(e), p = f.pick(x, y);
    f.api.emit('tap', { x, y, hit: p });
    if (f.focus) f.objects.find((o) => o.id === f.focus)?.press?.((x / r.width) * 2 - 1, p);
    else if (p) { f.go(p.object.userData.go || p.id); if (uv && f.focus) flat.uv(false); }
  };

  const Card = focus && CARDS[focus];
  return (
    <section className={styles.flat} ref={stage} aria-label="My flat in Hyderabad" data-ready={ready || undefined} data-focus={focus || cue || undefined} data-uv={uv || undefined} data-settled={settled || undefined}>
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" onPointerMove={move} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { drag.current = null; }} />

      <header className={`tone-ink ${styles.top}`}>
        <div className={styles.who}>
          <p className={styles.name}>Aryan Walia</p>
          <p>Analyst at Deloitte, building BugSnaps</p>
        </div>
        <nav aria-label="Shortcuts">
          <MusicButton />
          <a className={styles.tool} href="./Aryan_Walia.pdf" target="_blank" rel="noopener"><Icon name="file" size={17} /> Resume</a>
          <button type="button" className={`${styles.tool} ${styles.talk}`} onClick={() => flat.app('mail')}>Let&apos;s talk <Icon name="mail" size={16} /></button>
        </nav>
      </header>

      <ul className={styles.tags} aria-label="Things in the flat">
        {SPOTS.filter((s) => ids.includes(s.id)).map((s) => (
          <li key={s.id}>
            <button type="button" ref={(el) => { tags.current[s.id] = el; }} className={styles.tag} tabIndex={focus || cue ? -1 : 0}
              onClick={() => go(s.id)} onPointerEnter={() => engine.current?.hover(s.id)} onPointerLeave={() => engine.current?.hover(null)}
              onFocus={() => engine.current?.slideTo(engine.current.objects.find((o) => o.id === s.id).anchor.x)}>
              <strong>{s.label}</strong><span>{s.what}</span>
            </button>
          </li>
        ))}
      </ul>

      {Card && <div className={styles.cardWrap} data-card={focus} key={focus}><Card flat={flat} close={close} settled={settled} /></div>}
      {ready && <Talk flat={flat} bubble={bubble} hidden={uv} />}
      {cue && <button type="button" className={styles.skip} onClick={() => engine.current?.skip()}>Skip <Icon name="next" size={16} /></button>}
      {(focus || cue) && <button type="button" className={styles.back} onClick={close}><Icon name="back" size={17} /> Back to the room</button>}
      {ready && <Hunt flat={flat} uv={uv} focus={focus || cue} />}
      {free && <button type="button" className={styles.lamp} aria-pressed={lamp} onClick={() => flat.send('lamp', 'toggle')}>Desk lamp {lamp ? 'off' : 'on'}</button>}
      {free && !walked && <p className={styles.swipe} aria-hidden="true"><Icon name="back" size={16} /> Swipe around <Icon name="next" size={16} /></p>}
      {!ready && <p className={styles.wait} role="status">Switching the lights on</p>}
    </section>
  );
}
