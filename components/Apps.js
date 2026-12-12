import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { apps, profile } from './portfolioData';
import Icon from './Icons';
import SectionHead from './SectionHead';
import { PlayGlyph } from './ProjectModal';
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

/* The showcase frames just the app screens within the original Google Play artwork.
   The viewer always presents the entire poster. Crops are [x, y, width, height] in pixels. */
const POSTERS = {
  myrecon: [
    { src: myrecon1, alt: 'Username search in dark mode and email search in light mode', crop: [35, 270, 240, 620] },
    { src: myrecon2, alt: 'Email breach details', crop: [87, 208, 367, 718] },
    { src: myrecon3, alt: 'QR code link analysis' },
    { src: myrecon4, alt: 'Device security checks' },
  ],
  wakeme: [
    { src: wakeme1, alt: 'Home screen with a morning alarm and quick naps', crop: [113, 256, 314, 659] },
    { src: wakeme2, alt: 'Math mission to dismiss the alarm' },
    { src: wakeme3, alt: 'Wake Check confirmation' },
    { src: wakeme4, alt: 'Dream journal', crop: [87, 269, 365, 691] },
  ],
};

function Phone({ poster }) {
  const { src, crop: [x, y, w, h] } = poster;
  return (
    <span className={styles.phone} style={{ aspectRatio: `${w}/${h}` }}>
      <Image
        src={src}
        alt=""
        sizes="340px"
        style={{
          width: `${(src.width / w) * 100}%`,
          height: `${(src.height / h) * 100}%`,
          left: `${(-x / w) * 100}%`,
          top: `${(-y / h) * 100}%`,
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

function MathMission() {
  const mission = useRef(null);
  const [level, setLevel] = useState('Easy');
  const [problem, setProblem] = useState({ q: '12 + 8', answer: 20 });
  const [input, setInput] = useState('');
  const [state, setState] = useState('ringing'); // ringing | wrong | awake
  const [solved, setSolved] = useState(0);

  useEffect(() => {
    mission.current?.focus();
  }, [solved, problem]);

  const next = (lvl = level) => {
    setProblem(LEVELS[lvl]());
    setInput('');
    setState('ringing');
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

  return (
    <div ref={mission} className={styles.mission} role="group" aria-label="Wake Me math mission" tabIndex={0} onKeyDown={onKeyDown}>
      <p className="mono">7:00 AM</p>
      {state === 'awake' ? (
        <div role="status">
          <h3 className="display">Good morning.</h3>
          <p>Alarm dismissed. You solved {solved} {solved === 1 ? 'mission' : 'missions'}.</p>
          <button type="button" className="btn btn-primary" onClick={() => next()}>Ring it again</button>
        </div>
      ) : (
        <>
          <h3 className="display">Math mission</h3>
          <p>Solve the problem to stop the alarm.</p>
          <div className={styles.difficulty} role="group" aria-label="Difficulty">
            {Object.keys(LEVELS).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === level}
                onClick={() => { setLevel(l); next(l); }}
              >
                {l}
              </button>
            ))}
          </div>
          <p className={styles.problem} aria-live="polite">{problem.q} = ?</p>
          <output aria-live="polite" aria-label="Answer" data-error={state === 'wrong'}>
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
        </>
      )}
    </div>
  );
}

function MediaDialog({ app, demo, onClose }) {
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
    if (demo) el.querySelector('[role="group"]')?.focus();
    return () => {
      el.close();
      document.body.style.overflow = prev;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [demo]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={`${app.name} ${demo ? 'interactive demo' : 'screenshots'}`}
      onCancel={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (demo) return;
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      }}
    >
      <div className={styles.viewerBar}>
        <span className="mono">{app.name}</span>
        {!demo && (
          <>
            <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot"><Icon name="back" /></button>
            <span className="mono" aria-live="polite">{index + 1} / {frames.length}</span>
            <button type="button" onClick={() => move(1)} aria-label="Next screenshot"><Icon name="next" /></button>
          </>
        )}
        <button type="button" onClick={onClose} aria-label="Close viewer"><Icon name="close" /></button>
      </div>
      {demo ? <MathMission /> : (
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
      )}
    </dialog>
  );
}

function AppCard({ app, open }) {
  const { video } = byId(app.id);
  const frames = POSTERS[app.id];
  const isAlarm = app.id === 'wakeme';
  return (
    <article className={styles.panel} aria-labelledby={`app-${app.id}`} data-xray={app.name}>
      <button
        type="button"
        className={styles.gallery}
        data-app={app.id}
        onClick={() => open('gallery')}
        aria-haspopup="dialog"
        aria-label={`View ${app.name} screenshots (${frames.length})`}
      >
        <span className={styles.pair} aria-hidden="true">
          {frames.filter((poster) => poster.crop).map((poster) => (
            <Phone key={poster.src.src} poster={poster} />
          ))}
        </span>
        <span className={styles.badge}>
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6" />
          </svg>
          Screenshots ({frames.length})
        </span>
      </button>
      <div className={styles.info}>
        <div className={styles.identity}>
          <Image src={isAlarm ? LOGOS.wakeme : LOGOS.myreconAndroid} width={56} height={56} alt="" />
          <div>
            <h3 id={`app-${app.id}`} className="display">{app.name}</h3>
            <p>{app.storeName.replace(`${app.name}: `, '')}</p>
          </div>
        </div>
        <p>{app.pitch}</p>
        <dl className={styles.metrics} aria-label="Google Play India">
          <div>
            <dt>{app.reviews} reviews</dt>
            <dd title="Rating on Google Play India">{app.rating} <StarIcon /></dd>
          </div>
          <div><dt>Downloads</dt><dd>{app.downloads.toLocaleString('en-US')}+</dd></div>
          <div><dt>Updated</dt><dd>{app.updated}</dd></div>
        </dl>
        <div className={styles.actions}>
          <a href={app.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" aria-label={`Get ${app.name} on Google Play`}>
            <PlayIcon /> Google Play
          </a>
          {isAlarm ? (
            <button type="button" className="btn btn-ghost" onClick={() => open('demo')} aria-haspopup="dialog">
              <PlayGlyph /> Try demo
            </button>
          ) : (
            <a className="btn btn-ghost" href={profile.myosint} target="_blank" rel="noopener noreferrer">
              MyOSINT web <ArrowIcon />
            </a>
          )}
          {video && (
            <a href={videoUrl(video.id)} target="_blank" rel="noopener noreferrer" className={styles.link}>
              <Icon name="youtube" size={17} /> {video.label}
            </a>
          )}
        </div>
        <details className={styles.extras}>
          <summary>{app.review ? 'Features & review' : 'Features'}</summary>
          <ul>{app.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          {app.review && (
            <figure>
              <blockquote>&ldquo;{app.review.quote}&rdquo;</blockquote>
              <figcaption>{app.review.by}</figcaption>
            </figure>
          )}
          <a className={styles.link} href={profile.playDeveloper} target="_blank" rel="noopener noreferrer">
            {profile.name} · {app.category} <ArrowIcon />
          </a>
        </details>
      </div>
    </article>
  );
}

export default function Apps() {
  const [viewer, setViewer] = useState(null);

  return (
    <section id="apps" className="site-section">
      <SectionHead title="Android apps">
        <a className="text-link" href={profile.playDeveloper} target="_blank" rel="noopener noreferrer">
          Google Play<span className="hidden sm:inline -ml-1">India</span> <Icon name="arrow" size={16} />
        </a>
      </SectionHead>
      <div className={styles.showcase}>
        {apps.map((app) => <AppCard key={app.id} app={app} open={(mode) => setViewer({ app, mode })} />)}
      </div>
      {viewer && <MediaDialog app={viewer.app} demo={viewer.mode === 'demo'} onClose={() => setViewer(null)} />}
    </section>
  );
}
