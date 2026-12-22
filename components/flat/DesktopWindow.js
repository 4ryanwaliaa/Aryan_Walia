import { useEffect, useLayoutEffect, useRef } from 'react';
import Icon from '../Icons';
import { click, thud } from '../../flat/sound';
import styles from '../../styles/Desktop.module.css';

const clamp = (v, a, b) => Math.min(Math.max(a, b), Math.max(a, v));
const PAD = 12; // the title sticks out of the window by about this much
export const inside = (w, area) => {
  const width = Math.min(w.w, area.w - PAD * 2), height = Math.min(w.h, area.h - PAD * 2);
  return { ...w, w: width, h: height, x: clamp(w.x, PAD, area.w - width - PAD), y: clamp(w.y, PAD, area.h - height - PAD) };
};

/* One window: a sheet of paper. It leans when you pull it, slides on a little when you let go and
   stops at the edge of the screen. */
export default function DesktopWindow({ win, title, top, compact, calm, area, act, children }) {
  const frame = useRef(null), sheet = useRef(null), run = useRef(null);
  const { id, min } = win, big = win.max && !compact;
  const at = inside(win, area), x = big ? PAD : at.x, y = big ? PAD : at.y;

  // Slap down from wherever it was opened.
  useLayoutEffect(() => {
    if (calm) return undefined;
    const [fx, fy] = win.from || [x + at.w / 2, y + at.h / 2], dx = (fx - x - at.w / 2) * 0.8, dy = (fy - y - at.h / 2) * 0.8;
    const a = sheet.current.animate(compact
      ? [{ transform: 'translateY(100%)' }, { transform: 'translateY(-1.2%)', offset: 0.72 }, { transform: 'none' }]
      : [{ transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-14deg)` }, { transform: 'scale(1.025) rotate(1.1deg)', offset: 0.66 }, { transform: 'none' }],
    { duration: compact ? 330 : 310, easing: 'cubic-bezier(.3,.7,.3,1)' });
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (min || !top) return;
    const el = frame.current; if (!el.contains(document.activeElement)) (el.querySelector('[data-first]') || el).focus({ preventScroll: true });
  }, [min, top]);
  useEffect(() => () => run.current?.(), []);

  const leave = (then) => {
    if (calm) { then(); return; }
    const a = sheet.current.animate([{ transform: 'none' }, { transform: compact ? 'translateY(100%)' : 'translateY(46px) scale(.9) rotate(4deg)', opacity: compact ? 1 : 0 }], { duration: compact ? 190 : 130, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => { then(); a.cancel(); };
  };
  const grab = (e) => {
    if (compact || big || e.button || e.target.closest('button')) return;
    run.current?.();
    const el = frame.current, paper = sheet.current, desk = el.parentElement, id0 = e.pointerId;
    const max = { x: area.w - at.w - PAD, y: area.h - at.h - PAD }, p = { x, y }, off = { x: e.clientX - x, y: e.clientY - y };
    let want = { x, y }, held = true, v = { x: 0, y: 0 }, lean = 0, vl = 0, prev = performance.now(), raf = 0;
    const box = el.getBoundingClientRect(); paper.style.transformOrigin = `${e.clientX - box.left}px ${e.clientY - box.top}px`;
    try { e.currentTarget.setPointerCapture(id0); } catch { /* made-up pointers cannot be captured */ }
    desk.dataset.dragging = ''; el.dataset.held = '';
    const move = (m) => { if (m.pointerId === id0) want = { x: clamp(m.clientX - off.x, PAD, max.x), y: clamp(m.clientY - off.y, PAD, max.y) }; };
    const drop = (m) => { if (m.pointerId !== id0) return; held = false; delete el.dataset.held; delete desk.dataset.dragging; click(); };
    const stop = () => {
      cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', drop); window.removeEventListener('pointercancel', drop);
      delete el.dataset.held; delete desk.dataset.dragging; paper.style.transform = ''; paper.style.transformOrigin = ''; run.current = null;
      act.place(id, p.x, p.y);
    };
    const step = (now) => {
      const dt = Math.min(0.033, (now - prev) / 1000) || 0.001; prev = now;
      if (held) { v = { x: v.x * 0.6 + ((want.x - p.x) / dt) * 0.4, y: v.y * 0.6 + ((want.y - p.y) / dt) * 0.4 }; p.x = want.x; p.y = want.y; }
      else {
        const f = Math.exp(-7 * dt); v.x *= f; v.y *= f; p.x += v.x * dt; p.y += v.y * dt;
        ['x', 'y'].forEach((k) => { const c = clamp(p[k], PAD, max[k]); if (c !== p[k]) { if (Math.abs(v[k]) > 260) { thud(0.18); if (k === 'x') vl += Math.sign(v.x) * 26; } p[k] = c; v[k] *= -0.18; } });
      }
      if (!calm) { vl += (clamp(v.x * 0.0042, -6.5, 6.5) - lean) * 190 * dt - vl * 13 * dt; lean += vl * dt; paper.style.transform = `rotate(${lean.toFixed(3)}deg)`; }
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      if (!held && (calm || (Math.abs(v.x) + Math.abs(v.y) < 6 && Math.abs(lean) < 0.05 && Math.abs(vl) < 0.4))) { p.x = Math.round(p.x); p.y = Math.round(p.y); stop(); return; }
      raf = requestAnimationFrame(step);
    };
    run.current = stop;
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
    raf = requestAnimationFrame(step);
  };

  return (
    <section ref={frame} className={`tone-bone ${styles.win}`} role="dialog" aria-label={title} tabIndex={-1} hidden={min} data-win={id} data-top={top || undefined}
      onPointerDownCapture={() => act.raise(id)} onFocusCapture={() => act.raise(id)}
      style={compact ? { zIndex: win.z } : { zIndex: win.z, width: big ? area.w - PAD * 2 : at.w, height: big ? area.h - PAD * 2 : at.h, transform: `translate(${x}px, ${y}px)` }}>
      <div className={styles.sheet} ref={sheet}>
        <header className={styles.strip} onPointerDown={grab} onDoubleClick={(e) => { if (!compact && !e.target.closest('button')) act.fill(id); }}>
          <h2 className="display">{title}</h2>
          <div>
            {!compact && <button type="button" onClick={() => leave(() => act.min(id))} aria-label={`Put ${title} on the shelf`} title="Put on the shelf"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16h16v4H4z" fill="currentColor" /></svg></button>}
            {!compact && <button type="button" onClick={() => act.fill(id)} aria-label={big ? `Make ${title} smaller` : `Fill the screen with ${title}`} title={big ? 'Smaller' : 'Fill the screen'}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d={big ? 'M4 9h12v11H4zM8 4h12v11h-2V7H8z' : 'M3 4h18v16H3zM6 9v8h12V9z'} fillRule="evenodd" fill="currentColor" /></svg></button>}
            <button type="button" onClick={() => leave(() => act.shut(id))} aria-label={`Close ${title}`} title="Close"><Icon name="close" size={19} /></button>
          </div>
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  );
}
