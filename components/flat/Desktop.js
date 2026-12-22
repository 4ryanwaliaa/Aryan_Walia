import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import Image from 'next/image';
import DesktopWindow, { inside } from './DesktopWindow';
import DesktopTerminal from './DesktopTerminal';
import { MailApp, ProjectApp, RakshakApp, ResumeApp } from './DesktopApps';
import { SHELF, fit, layerTop, layout, loadLogos, paintIcon, paintWall, screenFonts, timeNow } from './DesktopScreen';
import { LOGOS, byId } from '../shared';
import { click, thud } from '../../flat/sound';
import styles from '../../styles/Desktop.module.css';

/* The laptop, live. Once the camera has landed this lies exactly on the 3D screen, painted with the
   same picture, so nothing seems to change except that everything now works. */
const APPS = [
  { id: 'rakshak', name: 'Rakshak', size: [900, 620] },
  { id: 'terminal', name: 'Terminal', size: [680, 480], glyph: 'M2 4h20v16H2zM5.4 8.2 9.2 12l-3.8 3.8L7 17.4l5.4-5.4L7 6.6zM13 15h6v2.4h-6z' },
  { id: 'mail', name: 'Mail', size: [600, 570], glyph: 'M2 5h20v2.6l-10 6-10-6zM2 10.2l10 6 10-6V19H2z' },
  { id: 'resume', name: 'Resume', size: [520, 390], glyph: 'M5 2h8.5L19 7.5V22H5zM8 11v2h8v-2zM8 15v2h8v-2zM12.5 4v4.5H17z' },
];
const appOf = (id) => APPS.find((a) => a.id === id);
const titleOf = (id) => (id.startsWith('p:') ? byId(id.slice(2)).name : appOf(id).name);
const Glyph = ({ d }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={d} /></svg>;
const cursor = (path, x, y, back) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='${path}' fill='${back}' stroke='#0b0a0d' stroke-width='2.5' stroke-linejoin='round'/></svg>`)}") ${x} ${y}, ${back === '#f2362b' ? 'pointer' : 'default'}`;
const ARROW = 'M4 3v22l5.6-5 4 9 5-2.2-4-8.8H23z', CURSORS = { '--arrow': cursor(ARROW, 4, 3, '#f1e9dc'), '--hand': cursor(ARROW, 4, 3, '#f2362b') };

/* Open windows. The list keeps its order for good: moving an iframe in the page would reload it. */
let kept = { list: [], z: 1, n: 0 };
function reduce(s, a) {
  const edit = (f) => ({ ...s, list: s.list.map((w) => (w.id === a.id ? { ...w, ...f(w) } : w)) });
  switch (a.type) {
    case 'open': {
      if (s.list.some((w) => w.id === a.id)) return { ...edit(() => ({ min: false, z: s.z + 1 })), z: s.z + 1 };
      const { w: W, h: H } = a.area, project = a.id.startsWith('p:'), [w, h] = project ? [Math.min(880, Math.max(640, W * 0.71)), H - 40] : appOf(a.id).size, step = (s.n % 4) * 28;
      const win = inside({ id: a.id, w, h, x: W - w - 34 - step, y: 18 + step + (project ? 0 : 30), from: a.from }, a.area);
      return { list: [...s.list, { ...win, z: s.z + 1, min: false, max: false }], z: s.z + 1, n: s.n + 1 };
    }
    case 'raise': return s.list.find((w) => w.id === a.id)?.z === s.z ? s : { ...edit(() => ({ z: s.z + 1 })), z: s.z + 1 };
    case 'place': return edit(() => ({ x: a.x, y: a.y }));
    case 'fill': return edit((w) => ({ max: !w.max }));
    case 'min': return edit(() => ({ min: true }));
    case 'shut': return { ...s, list: s.list.filter((w) => w.id !== a.id) };
    case 'clear': return { ...s, list: s.list.map((w) => ({ ...w, min: a.on })) };
    default: return s;
  }
}
const topOf = (list) => list.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];

/* A canvas that paints its own patch (x, y, w, h) of the shared picture. */
const Patch = memo(function Patch({ x = 0, y = 0, w, h, paint, className }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const c = ref.current, d = Math.min(3, window.devicePixelRatio || 1), g = c.getContext('2d');
    c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, -x * d, -y * d); paint(g);
  }, [x, y, w, h, paint]);
  return <canvas ref={ref} className={className} style={{ width: w, height: h }} aria-hidden="true" />;
});

function Clock() {
  const [t, setT] = useState(timeNow);
  useEffect(() => { const i = setInterval(() => setT(timeNow()), 1000); return () => clearInterval(i); }, []);
  return <span className={`mono ${styles.time}`}>{t} IST</span>;
}

/* Where the page must lie, measured from the 3D screen itself. */
function usePlace(flat, settled) {
  const [place, setPlace] = useState(null);
  useEffect(() => {
    if (!settled) return undefined;
    let off = false, timer = 0;
    const measure = () => {
      if (off) return;
      const w = window.innerWidth, h = window.innerHeight, { compact } = fit(w, h), at = flat.screen('laptop'); if (!at) return;
      const [[l, t], , [r, b]] = at.map((p) => p.map(Math.round));
      const top = layerTop(w, h), next = compact ? { compact, left: 0, top, width: w, height: h - top, from: [t - top, w - r, h - b, l] } : { compact, left: l, top: t, width: r - l, height: b - t };
      setPlace((p) => (p && ['compact', 'left', 'top', 'width', 'height'].every((k) => p[k] === next[k]) ? p : next));
    };
    // The 3D side moves on its next frames, so look again once they have been drawn.
    const again = () => { requestAnimationFrame(() => requestAnimationFrame(measure)); clearTimeout(timer); timer = setTimeout(measure, 300); };
    measure(); again(); window.addEventListener('resize', again);
    return () => { off = true; clearTimeout(timer); window.removeEventListener('resize', again); };
  }, [flat, settled]);
  return place;
}

export default function Desktop({ flat, close, settled }) {
  const place = usePlace(flat, settled), [art, setArt] = useState(null);
  useEffect(() => { let off = false; loadLogos().then((a) => { if (!off) setArt(a); }); return () => { off = true; }; }, []);
  return place && art ? <Live flat={flat} place={place} art={art} close={close} /> : null;
}

function Live({ flat, place, art, close }) {
  const { width: W, height: H, compact } = place, root = useRef(null);
  const calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const area = useMemo(() => ({ w: W, h: H - SHELF - 8 }), [W, H]);
  const [state, dispatch] = useReducer(reduce, kept), [minute, setMinute] = useState(() => timeNow().slice(0, 5));
  const { list } = state, top = topOf(list);
  useEffect(() => { kept = state; }, [state]);
  useEffect(() => { const i = setInterval(() => setMinute(timeNow().slice(0, 5)), 1000); return () => clearInterval(i); }, []);

  const L = useMemo(() => layout(W, H, compact), [W, H, compact]), fonts = useMemo(screenFonts, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const wall = useCallback((c) => paintWall(c, L, fonts), [L, fonts, minute]);
  const icons = useMemo(() => L.icons.map((i) => {
    const x = Math.floor(i.x), y = Math.floor(i.y - i.tile * 0.14);
    return { ...i, box: { x, y, w: Math.ceil(i.w), h: Math.ceil(i.y - y + i.tile + i.text * 3) }, paint: (c) => paintIcon(c, i, fonts, art[i.id]) };
  }), [L, fonts, art]);

  const act = useMemo(() => ({
    raise: (id) => dispatch({ type: 'raise', id }), place: (id, x, y) => dispatch({ type: 'place', id, x, y }), fill: (id) => { click(); dispatch({ type: 'fill', id }); },
    min: (id) => { click(); dispatch({ type: 'min', id }); }, shut: (id) => { click(); dispatch({ type: 'shut', id }); },
  }), []);
  const open = useCallback((id, el) => {
    const r = root.current.getBoundingClientRect(), b = el?.getBoundingClientRect?.();
    thud(0.22); dispatch({ type: 'open', id, area, from: b ? [b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top] : [r.width / 2, r.height] });
  }, [area]);

  // Let's talk in the top bar, or an old link: open that window right away.
  useEffect(() => {
    const ask = () => { const id = flat.takeApp(); if (id) open(id); };
    ask();
    return flat.on((type) => { if (type === 'app') ask(); });
  }, [flat, open]);

  // When a window goes, the next one down gets the keyboard, or else the thing that opened it.
  const was = useRef(null), topId = top?.id;
  useEffect(() => {
    const prev = was.current; was.current = topId || null;
    if (!prev || prev === topId || root.current.querySelector(`[data-win="${prev}"]:not([hidden])`)) return;
    (root.current.querySelector(topId ? `[data-win="${topId}"]` : `[data-opens="${prev}"]`) || root.current).focus({ preventScroll: true });
  }, [topId]);

  // Ahead of the room's own Escape: the top window goes first, then the laptop.
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape' && !e.defaultPrevented && topId) { e.preventDefault(); act.shut(topId); } };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [topId, act]);

  // Waking up. On a phone the little screen grows until it is the whole phone.
  useLayoutEffect(() => {
    const el = root.current; if (!el.querySelector('[data-win]:not([hidden])')) el.focus({ preventScroll: true });
    if (calm) return;
    if (compact) { const [t, r, b, l] = place.from.map((v) => `${Math.max(0, v)}px`); el.animate([{ clipPath: `inset(${t} ${r} ${b} ${l})` }, { clipPath: 'inset(0)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.2,1)' }); }
    el.querySelectorAll('[data-icon] canvas').forEach((c, i) => c.animate([{ transform: 'none' }, { transform: 'translateY(-11px) rotate(-4deg) scale(1.06)', offset: 0.4 }, { transform: 'translateY(2px) scale(.98)', offset: 0.75 }, { transform: 'none' }], { duration: 380, delay: 180 + i * 45, easing: 'ease-out' }));
    // Only once, when the laptop wakes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const busy = list.some((w) => !w.min);
  const mark = (id) => { const w = list.find((o) => o.id === id); return w ? (w.min ? 'shelf' : 'open') : undefined; };
  const tap = (id) => (e) => { if (topId === id && !compact) act.min(id); else open(id, e.currentTarget); };
  return (
    <div ref={root} className={styles.os} role="region" aria-label="Aryan's laptop" tabIndex={-1} data-compact={compact || undefined} style={{ left: place.left, top: place.top, width: W, height: H, ...CURSORS }}>
      <Patch className={styles.wall} w={W} h={H} paint={wall} />
      <div role="group" aria-label="Projects" inert={compact && busy}>
        {icons.map((i) => (
          <button type="button" key={i.id} className={styles.icon} data-icon="" data-opens={`p:${i.id}`} data-open={mark(`p:${i.id}`)} aria-label={i.name} onClick={(e) => open(`p:${i.id}`, e.currentTarget)}
            style={{ left: i.box.x, top: i.box.y, width: i.box.w, height: i.box.h, '--foot': `${i.y - i.box.y + i.tile + i.text * (i.lines.length * 1.08 + 0.75)}px` }}>
            <Patch {...i.box} paint={i.paint} />
          </button>
        ))}
      </div>

      {list.map((w) => (
        <DesktopWindow key={w.id} win={w} title={titleOf(w.id)} top={w === top} compact={compact} calm={calm} area={area} act={act}>
          {w.id.startsWith('p:') ? <ProjectApp id={w.id.slice(2)} open={open} />
            : w.id === 'rakshak' ? <RakshakApp /> : w.id === 'mail' ? <MailApp /> : w.id === 'resume' ? <ResumeApp />
              : <DesktopTerminal open={open} shut={() => act.shut('terminal')} compact={compact} />}
        </DesktopWindow>
      ))}

      <div className={styles.shelf} role="toolbar" aria-label="Shelf">
        <div className={styles.apps}>
          <button type="button" onClick={() => { click(); dispatch({ type: 'clear', on: busy }); }} title={busy ? 'Put the windows on the shelf' : list.length ? 'Bring the windows back' : undefined}><Glyph d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" />Projects</button>
          {APPS.map((a) => <button type="button" key={a.id} data-opens={a.id} data-open={mark(a.id)} onClick={tap(a.id)}>{a.glyph ? <Glyph d={a.glyph} /> : <Image src={LOGOS[a.id]} alt="" width={26} height={26} />}{a.name}</button>)}
          {!compact && list.filter((w) => w.id.startsWith('p:')).map((w) => <button type="button" key={w.id} className={styles.tab} data-open={mark(w.id)} onClick={tap(w.id)} aria-label={titleOf(w.id)} title={titleOf(w.id)}><Image src={LOGOS[w.id.slice(2)]} alt="" width={26} height={26} /></button>)}
        </div>
        {!compact && W > 900 && <Clock />}
        {!compact && <button type="button" className={styles.lid} onClick={close}><Glyph d="M4 4h16v12H4zM1 18h22v3H1z" />Close the lid</button>}
      </div>
    </div>
  );
}
