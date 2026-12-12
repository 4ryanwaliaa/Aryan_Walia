import React, { useEffect, useRef, useState } from 'react';
import { useMotionSettings } from './Motion';
import BrandIcon from './Icons';
import PinPhoto from './PinPhoto';
import styles from '../styles/PinSheet.module.css';

const SLIDE_MS = 5000;
const number = (value) => String(value).padStart(2, '0');
const posted = (date) =>
  date ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

// Open with two night shots if they are still in the feed.
const lead = ['760967668380308704', '760967668380308661'];

const symbols = {
  play: 'M6 3v18l14-9z',
  pause: 'M8 4v16M16 4v16',
  film: 'M3 4h18v16H3z M3 8h18M3 16h18M8 4v4m0 8v4m8-16v4m0 8v4',
  grid: 'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
  expand: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  close: 'm5 5 14 14M5 19 19 5',
  next: 'M4 12h16m-7-7 7 7-7 7',
  previous: 'M20 12H4m7-7-7 7 7 7',
  external: 'M5 19 19 5M8 5h11v11',
};

function Icon({ name }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={symbols[name]} />
    </svg>
  );
}

function PinLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
      {children}
      <Icon name="external" />
    </a>
  );
}

function FrameInfo({ pin, index, total, playing = false }) {
  return (
    <div className={styles.info} aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
      <span className={styles.counter}>
        <span>Frame {number(index + 1)}</span> / {number(total)}
      </span>
      <strong>{pin.title}</strong>
      {pin.date && <time dateTime={pin.date}>{posted(pin.date)}</time>}
      <PinLink href={pin.url}>Open pin</PinLink>
    </div>
  );
}

function Step({ direction, preview, onClick }) {
  return (
    <button
      type="button"
      aria-label={direction === 'previous' ? 'Previous photo' : 'Next photo'}
      className={styles[direction]}
      onClick={onClick}
    >
      {preview && <PinPhoto pin={preview} key={preview.id} decorative />}
      <span className={styles.iconButton}><Icon name={direction} /></span>
    </button>
  );
}

export default function PinSheet({ pins, profileUrl, initialPin }) {
  const first = lead.map((id) => pins.find((pin) => pin.id === id)).filter(Boolean);
  const frames = [...first, ...pins.filter((pin) => !lead.includes(pin.id))];
  const total = frames.length;
  const [grid, setGrid] = useState(false);
  const initialIndex = Math.max(0, frames.findIndex((pin) => pin.id === initialPin));
  const [index, setIndex] = useState(initialIndex);
  useEffect(() => { setIndex(initialIndex); }, [initialIndex]);
  const [expanded, setExpanded] = useState(false);
  const { enabled } = useMotionSettings();
  const [playing, setPlaying] = useState(false);
  const strip = useRef(null);
  const lightbox = useRef(null);
  const gesture = useRef(null);
  const selected = frames[index];

  // Scroll the strip alone. Using scrollIntoView here can jump the entire page to Photos on load.
  useEffect(() => {
    const rail = strip.current;
    const thumb = rail?.children[index];
    if (!thumb) return;
    if (rail.contains(document.activeElement)) thumb.focus({ preventScroll: true });
    rail.scrollTo({ left: thumb.offsetLeft - (rail.clientWidth - thumb.offsetWidth) / 2 });
  }, [grid, index]);

  useEffect(() => {
    if (!expanded) return undefined;
    const saved = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = saved; };
  }, [expanded]);

  useEffect(() => {
    if (!expanded || !enabled) setPlaying(false);
  }, [expanded, enabled]);

  useEffect(() => {
    if (!playing || !expanded || !enabled) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % total), SLIDE_MS);
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', pause);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [playing, expanded, enabled, index, total]);

  function open(i, autoplay = false) {
    setPlaying(autoplay);
    setIndex(i);
    setExpanded(true);
    lightbox.current.showModal();
  }

  const adjacent = (delta) => (index + delta + total) % total;
  const selectFrame = (i) => { setPlaying(false); setIndex(i); };
  const previous = () => selectFrame(adjacent(-1));
  const next = () => selectFrame(adjacent(1));

  function navigate(event) {
    if ((grid && !expanded) || event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowLeft': previous(); break;
      case 'ArrowRight': next(); break;
      case 'Home': selectFrame(0); break;
      case 'End': selectFrame(total - 1); break;
      default: return;
    }
    event.preventDefault();
  }

  const swipe = {
    onTouchStart(event) {
      gesture.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchEnd(event) {
      const origin = gesture.current;
      gesture.current = null;
      if (!origin) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) {
        if (event.cancelable) event.preventDefault();
        if (dx < 0) next();
        else previous();
      }
    },
  };

  if (!total) return <PinLink href={profileUrl}><BrandIcon name="pinterest" size={18} />Pinterest</PinLink>;

  return (
    <div className={styles.gallery} role="region" aria-label="My Pinterest photos" onKeyDown={navigate}>
      <div className={styles.toolbar}>
        <div role="group" aria-label="Gallery layout">
          <button type="button" aria-pressed={!grid} onClick={() => setGrid(false)}>
            <Icon name="film" /> Filmstrip
          </button>
          <button type="button" aria-pressed={grid} onClick={() => setGrid(true)}>
            <Icon name="grid" /> Grid
          </button>
        </div>
        {total > 1 && enabled && (
          <button type="button" className={styles.play} aria-haspopup="dialog" onClick={() => open(index, true)}
            title="Start slideshow" aria-label="Start slideshow">
            <Icon name="play" /><span>Slideshow</span>
          </button>
        )}
        <PinLink href={profileUrl}><BrandIcon name="pinterest" size={18} />Pinterest</PinLink>
      </div>

      {!grid && (
        <div className={styles.stage}>
          {total > 1 && <Step direction="previous" onClick={previous} preview={frames[adjacent(-1)]} />}
          <button
            className={styles.feature}
            data-portrait={selected.h > selected.w}
            type="button"
            aria-label={`Expand photo ${index + 1}, ${selected.title || posted(selected.date)}`}
            aria-haspopup="dialog"
            onClick={() => open(index)}
            {...swipe}
          >
            <PinPhoto key={selected.id} pin={selected} large />
            <span className={styles.iconButton}><Icon name="expand" /></span>
          </button>
          {total > 1 && <Step direction="next" onClick={next} preview={frames[adjacent(1)]} />}
          <FrameInfo pin={selected} index={index} total={total} />
        </div>
      )}

      <div className={grid ? styles.grid : styles.strip} ref={grid ? null : strip} role="group" aria-label="Choose a photo">
        {frames.map((pin, i) => (
          <button
            key={pin.id}
            type="button"
            className={styles.thumb}
            style={{ '--aspect': pin.w && pin.h ? pin.w / pin.h : 16 / 9 }}
            aria-label={`${grid ? 'Expand' : 'Show'} photo ${i + 1} of ${total}, ${pin.title || pin.alt || posted(pin.date)}`}
            aria-current={i === index ? 'true' : undefined}
            aria-haspopup={grid ? 'dialog' : undefined}
            tabIndex={grid || i === index ? 0 : -1}
            onClick={() => grid ? open(i) : setIndex(i)}
          >
            <PinPhoto pin={pin} decorative />
            <span>{number(i + 1)}</span>
          </button>
        ))}
      </div>

      <dialog ref={lightbox} className={styles.lightbox} aria-label="Expanded photo" onClose={() => setExpanded(false)}>
        <button type="button" aria-label="Close photo" className={styles.iconButton} onClick={() => lightbox.current.close()}>
          <Icon name="close" />
        </button>
        {expanded && (
          <>
            {total > 1 && enabled && (
              <button type="button" className={styles.playback} onClick={() => setPlaying(!playing)}
                aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}>
                <Icon name={playing ? 'pause' : 'play'} /> {playing ? 'Pause' : 'Play'}
              </button>
            )}
            {playing && <span key={selected.id} aria-hidden="true" className={styles.timer} style={{ animationDuration: SLIDE_MS + 'ms' }} />}
            {total > 1 && <Step direction="previous" onClick={previous} />}
            <div
              className={styles.full}
              onClick={(event) => { if (event.currentTarget === event.target) lightbox.current.close(); }}
              {...swipe}
            >
              <PinPhoto key={selected.id} pin={selected} large eager />
            </div>
            {total > 1 && <Step direction="next" onClick={next} />}
            <FrameInfo pin={selected} index={index} total={total} playing={playing} />
          </>
        )}
      </dialog>
    </div>
  );
}
