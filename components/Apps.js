import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { apps, profile } from './portfolioData';
import Icon from './Icons';
import SectionHead from './SectionHead';
import Sheet from './Sheet';
import { ArrowIcon, LOGOS, PlayIcon, StarIcon, byId, videoUrl } from './shared';
import styles from '../styles/Apps.module.css';

/* Store artwork from the live Google Play listings. Static imports so the basePath applies. */
import myrecon1 from '../public/apps/myrecon-1.jpg';
import myrecon2 from '../public/apps/myrecon-2.jpg';
import myrecon3 from '../public/apps/myrecon-3.jpg';
import myrecon4 from '../public/apps/myrecon-4.jpg';
import wakeme1 from '../public/apps/wakeme-1.jpg';
import wakeme2 from '../public/apps/wakeme-2.jpg';
import wakeme3 from '../public/apps/wakeme-3.jpg';
import wakeme4 from '../public/apps/wakeme-4.jpg';

/* The page frames just the app screens within the original Google Play artwork.
   The viewer always presents the entire poster. Crops are [x, y, width, height] in pixels,
   and `skew` straightens a phone that was drawn at an angle. */
const POSTERS = {
  myrecon: [
    { src: myrecon1, alt: 'Username search in dark mode and email search in light mode', crop: [31, 269, 252, 634], skew: -2.2 },
    { src: myrecon2, alt: 'Email breach details', crop: [87, 208, 367, 718] },
    { src: myrecon3, alt: 'QR code link analysis' },
    { src: myrecon4, alt: 'Device security checks' },
  ],
  wakeme: [
    { src: wakeme1, alt: 'Home screen with a morning alarm and quick naps', crop: [113, 256, 314, 659] },
    { src: wakeme2, alt: 'Math mission to dismiss the alarm' },
    { src: wakeme3, alt: 'Wake Check confirmation' },
    { src: wakeme4, alt: 'Dream journal' },
  ],
};

function Phone({ poster }) {
  const { src, crop: [x, y, w, h], skew } = poster;
  return (
    <span className={styles.phone} style={{ aspectRatio: `${w}/${h}` }}>
      <Image
        src={src}
        alt=""
        sizes={`${Math.round((380 * src.width) / w)}px`}
        style={{
          width: `${(src.width / w) * 100}%`,
          height: `${(src.height / h) * 100}%`,
          left: `${(-x / w) * 100}%`,
          top: `${(-y / h) * 100}%`,
          transform: skew && `skewY(${skew}deg)`,
        }}
      />
    </span>
  );
}

const LEVELS = {
  Easy: () => {
    const a = 2 + Math.floor(Math.random() * 8);
    const b = 2 + Math.floor(Math.random() * 8);
    return { q: `${a} + ${b}`, answer: a + b };
  },
  Medium: () => {
    const a = 12 + Math.floor(Math.random() * 30);
    const b = 11 + Math.floor(Math.random() * 30);
    return { q: `${a} + ${b}`, answer: a + b };
  },
  Hard: () => {
    const a = 6 + Math.floor(Math.random() * 7);
    const b = 4 + Math.floor(Math.random() * 6);
    const c = 5 + Math.floor(Math.random() * 20);
    return { q: `${a} × ${b} + ${c}`, answer: a * b + c };
  },
};

/* Bells, hammer and feet of the alarm clock around the mission. */
function AlarmBells() {
  return (
    <>
      <svg className={styles.bells} viewBox="0 0 400 92" aria-hidden="true">
        <path d="M193 26h14v66h-14zM166 8h68v24h-68z" />
        <path d="M104 60 118 92M296 60 282 92" stroke="var(--ink)" strokeWidth="14" />
        <path d="M-72 0a72 64 0 0 1 144 0z" transform="translate(98 70) rotate(-22)" />
        <path d="M-72 0a72 64 0 0 1 144 0z" transform="translate(302 70) rotate(22)" />
      </svg>
      <svg className={styles.feet} viewBox="0 0 400 30" aria-hidden="true">
        <path d="M48 0h48L56 30H26zM304 0h48l22 30h-30z" />
      </svg>
    </>
  );
}

function MathMission() {
  const mission = useRef(null);
  const [level, setLevel] = useState('Easy');
  const [problem, setProblem] = useState({ q: '12 + 8', answer: 20 });
  const [input, setInput] = useState('');
  const [state, setState] = useState('ringing'); // ringing | wrong | awake
  const [solved, setSolved] = useState(0);

  /* Keys disappear when the state flips. Focus only ever moves in reply to the visitor. */
  const holdFocus = () => mission.current?.focus({ preventScroll: true });

  const next = (lvl = level) => {
    setProblem(LEVELS[lvl]());
    setInput('');
    setState('ringing');
    holdFocus();
  };

  const press = (key) => {
    if (state === 'awake') return;
    if (key === 'del') {
      setInput((v) => v.slice(0, -1));
      setState('ringing');
      return;
    }
    if (key === 'ok') {
      if (!input) return;
      if (Number(input) === problem.answer) {
        setState('awake');
        setSolved((n) => n + 1);
        holdFocus();
      } else {
        setState('wrong');
        setInput('');
      }
      return;
    }
    setState('ringing');
    setInput((v) => (v.length >= 4 ? v : v + key));
  };

  const onKeyDown = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    /* a focused key or toggle already handles its own Enter and Space */
    if (e.target !== e.currentTarget && (e.key === 'Enter' || e.key === ' ')) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (state === 'awake') next();
      else press('ok');
    }
  };

  const awake = state === 'awake';
  return (
    <div
      ref={mission}
      className={`${styles.mission} ${awake ? 'tone-red' : 'tone-ink'}`}
      role="group"
      aria-label="Wake Me math mission"
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-state={state}
    >
      <AlarmBells />
      <div className={styles.face}>
        <p className={`display ${styles.time}`}>7:00 AM</p>
        {/* The puzzle keeps its space while it is hidden, so solving it never moves the page. */}
        <div className={styles.puzzle}>
          <h4>Math mission</h4>
          <p>Solve the problem to stop the alarm.</p>
          <div className={styles.difficulty} role="group" aria-label="Difficulty">
            {Object.keys(LEVELS).map((l) => (
              <button key={l} type="button" aria-pressed={l === level} onClick={() => { setLevel(l); next(l); }}>
                {l}
              </button>
            ))}
          </div>
          <p className={`display ${styles.problem}`} aria-live="polite">{problem.q} = ?</p>
          <output aria-live="polite" aria-label="Answer" data-empty={!input}>
            {state === 'wrong' ? 'Not quite. Try again' : input || 'Your answer'}
          </output>
          <div className={styles.keys}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map((key) => (
              <button
                key={key}
                type="button"
                aria-label={key === 'del' ? 'Delete' : key === 'ok' ? 'Check answer' : key}
                onClick={() => press(key)}
              >
                {key === 'del' ? '⌫' : key === 'ok' ? '✓' : key}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.solved} role="status">
          {awake && (
            <>
              <h4 className="display">Good morning.</h4>
              <p>Alarm dismissed. You solved {solved} {solved === 1 ? 'mission' : 'missions'}.</p>
              <button type="button" className="btn btn-primary" onClick={() => next()}>Ring it again</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function MediaDialog({ app, onClose }) {
  const dialog = useRef(null);
  const start = useRef(null);
  const [index, setIndex] = useState(0);
  const frames = POSTERS[app.id];
  const move = (delta) => setIndex((i) => (i + delta + frames.length) % frames.length);

  useEffect(() => {
    const el = dialog.current;
    const opener = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = prev;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`tone-ink ${styles.dialog}`}
      aria-label={`${app.name} screenshots`}
      onCancel={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      }}
    >
      <div className={styles.viewerBar}>
        <span className="mono">{app.name}</span>
        <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot"><Icon name="back" /></button>
        <span className="mono" aria-live="polite">{index + 1} / {frames.length}</span>
        <button type="button" onClick={() => move(1)} aria-label="Next screenshot"><Icon name="next" /></button>
        <button type="button" onClick={onClose} aria-label="Close viewer"><Icon name="close" /></button>
      </div>
      <Image
        key={index}
        src={frames[index].src}
        alt={frames[index].alt}
        loading="eager"
        className={styles.poster}
        onTouchStart={(e) => { start.current = e.touches.length === 1 ? e.touches[0] : null; }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const touch = e.changedTouches[0];
          const dx = touch.clientX - start.current.clientX;
          const dy = touch.clientY - start.current.clientY;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      />
    </dialog>
  );
}

/* The inked page behind a spread. Everything else sits above it, free to break its edges. */
function Page({ tone, slant }) {
  return (
    <div className={`tone-${tone} ${styles.page}`} aria-hidden="true">
      <div className="panel ink-in" style={slant}>
        <span className="panel-ink" />
        <span className="panel-art"><span className="halftone" /></span>
      </div>
    </div>
  );
}

function Gallery({ app, onOpen }) {
  const frames = POSTERS[app.id];
  return (
    <button
      type="button"
      className={styles.gallery}
      onClick={() => onOpen(app)}
      aria-haspopup="dialog"
      aria-label={`View ${app.name} screenshots (${frames.length})`}
    >
      {frames.filter((poster) => poster.crop).map((poster) => <Phone key={poster.src.src} poster={poster} />)}
      <span className={styles.label}>Screenshots ({frames.length})</span>
    </button>
  );
}

const Rating = ({ app }) => (
  <div>
    <dt>{app.reviews} reviews</dt>
    <dd title="Rating on Google Play India">{app.rating}<StarIcon /></dd>
  </div>
);

const Downloads = ({ app }) => (
  <div><dt>Downloads</dt><dd>{app.downloads.toLocaleString('en-US')}+</dd></div>
);

const Updated = ({ app }) => (
  <div data-small><dt>Updated</dt><dd>{app.updated}</dd></div>
);

function Store({ app, icon }) {
  return (
    <p className={styles.store}>
      <Image src={icon} width={52} height={52} alt="" />
      {app.storeName.replace(`${app.name}: `, '')}
    </p>
  );
}

function Actions({ app, children }) {
  const { video } = byId(app.id);
  return (
    <div className={styles.actions}>
      <a href={app.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" aria-label={`Get ${app.name} on Google Play`}>
        <PlayIcon /> Google Play
      </a>
      {children}
      {video && (
        <a href={videoUrl(video.id)} target="_blank" rel="noopener noreferrer" className="text-link">
          <Icon name="youtube" size={17} /> {video.label}
        </a>
      )}
    </div>
  );
}

function Features({ app }) {
  return (
    <div className={styles.features}>
      <h4>Features</h4>
      <ul>{app.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <a className="text-link" href={profile.playDeveloper} target="_blank" rel="noopener noreferrer">
        {profile.name} · {app.category} <ArrowIcon />
      </a>
    </div>
  );
}

function MyRecon({ app, onOpen }) {
  return (
    <article className={styles.recon} aria-labelledby="app-myrecon" data-xray={app.name}>
      <Page tone="ink" slant={{ '--c': '7%' }} />
      <div className={`tone-ink ${styles.reconText}`}>
        <Store app={app} icon={LOGOS.myreconAndroid} />
        <h3 id="app-myrecon" className="display">{app.name}</h3>
        <p className={styles.pitch}>{app.pitch}</p>
        <Actions app={app}>
          <a className="btn btn-ghost" href={profile.myosint} target="_blank" rel="noopener noreferrer">
            MyOSINT web <ArrowIcon />
          </a>
        </Actions>
        <dl className={styles.numbers} aria-label="Google Play India">
          <Downloads app={app} /><Rating app={app} /><Updated app={app} />
        </dl>
      </div>
      <div className={`tone-ink ${styles.reconPhones}`}><Gallery app={app} onOpen={onOpen} /></div>
      <figure className={styles.balloon}>
        <svg viewBox="0 0 60 48" aria-hidden="true"><path d="M10 48 4 3l46 45" /></svg>
        <blockquote>&ldquo;{app.review.quote}&rdquo;</blockquote>
        <figcaption>{app.review.by}</figcaption>
      </figure>
      <Features app={app} />
    </article>
  );
}

function WakeMe({ app, onOpen }) {
  const [first, second] = app.name.split(' ');
  return (
    <article className={`tone-bone ${styles.wake}`} aria-labelledby="app-wakeme" data-xray={app.name}>
      <Page tone="bone" slant={{ '--a': '5%' }} />
      <div className={styles.lockup}>
        <h3 id="app-wakeme" className="display">{first} <span>{second}</span></h3>
        <dl className={styles.numbers} aria-label="Google Play India rating"><Rating app={app} /></dl>
      </div>
      <div className={styles.alarm}>
        <MathMission />
        <Gallery app={app} onOpen={onOpen} />
      </div>
      <div className={styles.wakeText}>
        <Store app={app} icon={LOGOS.wakeme} />
        <p className={styles.pitch}>{app.pitch}</p>
        <Actions app={app} />
        <dl className={styles.numbers} aria-label="Google Play India"><Downloads app={app} /><Updated app={app} /></dl>
        <Features app={app} />
      </div>
    </article>
  );
}

export default function Apps() {
  const [viewing, setViewing] = useState(null);
  const [myrecon, wakeme] = apps;

  return (
    <Sheet id="apps" tone="red">
      <SectionHead title="Android apps">
        <a className="text-link" href={profile.playDeveloper} target="_blank" rel="noopener noreferrer">
          Google Play<span className="hidden sm:inline -ml-1">India</span> <Icon name="arrow" size={16} />
        </a>
      </SectionHead>
      <MyRecon app={myrecon} onOpen={setViewing} />
      <WakeMe app={wakeme} onOpen={setViewing} />
      {viewing && <MediaDialog app={viewing} onClose={() => setViewing(null)} />}
    </Sheet>
  );
}
