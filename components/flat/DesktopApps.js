import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Icon from '../Icons';
import { ArrowIcon, GithubIcon, LOGOS, PlayIcon, SHOTS, byId } from '../shared';
import { contactTopics, profile } from '../portfolioData';
import wake1 from '../../public/apps/wakeme-1.jpg';
import wake2 from '../../public/apps/wakeme-2.jpg';
import wake3 from '../../public/apps/wakeme-3.jpg';
import wake4 from '../../public/apps/wakeme-4.jpg';
import styles from '../../styles/Desktop.module.css';

const PHONES = { wakeme: [wake1, wake2, wake3, wake4] };
const Out = ({ href, main, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className={`btn ${main ? 'btn-primary' : 'btn-ghost'}`}>{children}</a>;

/* The site's own music stops while a demo plays, and comes back afterwards if we were the ones who
   stopped it. The player may still be starting up, so look again a few times. */
function useHush(on) {
  useEffect(() => {
    if (!on) return undefined;
    let hushed = false;
    const button = () => document.querySelector('button[data-music-control][aria-label$=" music"]');
    const look = () => { const b = button(); if (b && /^(Pause|Cancel)/.test(b.getAttribute('aria-label'))) { hushed = true; b.click(); } };
    const timers = [0, 350, 1300].map((t) => setTimeout(look, t));
    return () => { timers.forEach(clearTimeout); const b = button(); if (hushed && b?.getAttribute('aria-label') === 'Play music') b.click(); };
  }, [on]);
}

function Panel({ project }) {
  const [playing, setPlaying] = useState(false), [n, setN] = useState(0);
  const shots = SHOTS[project.id] || [], phones = PHONES[project.id], shot = shots[n];
  useHush(playing);
  return (
    <figure className={styles.panel} data-playing={playing || undefined}>
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${project.video.id}?autoplay=1&rel=0&playsinline=1`} title={`${project.name}, ${project.video.label}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : phones ? (
        <div className={styles.phones} role="group" aria-label={`Screenshots of ${project.name}`} tabIndex={0}>{phones.map((p, i) => <Image key={p.src} src={p} alt={`${project.name} screenshot ${i + 1} of ${phones.length}`} sizes="220px" />)}</div>
      ) : shot ? (
        <Image className={styles.shot} src={shot.src} alt={`Screenshot of ${shot.url}`} sizes="(min-width: 900px) 760px, 100vw" />
      ) : (
        <div className={`tone-red ${styles.crest}`}><span className="halftone" /><Image src={LOGOS[project.id]} alt="" width={132} height={132} /></div>
      )}
      <figcaption>
        {project.video && (
          <button type="button" data-music-control="" className={styles.play} onClick={() => setPlaying(!playing)}>
            {playing ? <Icon name="close" size={18} /> : <PlayTriangle />}{playing ? 'Stop the demo' : 'Play the demo'}
          </button>
        )}
        {!playing && shot && <span className="mono">{shot.url}</span>}
        {!playing && shots.length > 1 && <button type="button" className={styles.flip} onClick={() => setN((n + 1) % shots.length)} aria-label={`Next screenshot, ${n + 1} of ${shots.length} showing`}>{n + 1}/{shots.length} <Icon name="next" size={16} /></button>}
      </figcaption>
    </figure>
  );
}
const PlayTriangle = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 2.5v19L22 12z" /></svg>;

export function ProjectApp({ id, open }) {
  const project = byId(id);
  return (
    <div className={styles.project}>
      <Panel project={project} />
      <div className={styles.lead}>
        <p className={`mono ${styles.status}`}><span className={styles.mark}><Image src={LOGOS[id]} alt="" width={44} height={44} /></span>{project.status}</p>
        <h3 className="display">{project.tagline}</h3>
        <p>{project.blurb}</p>
      </div>
      <div className={styles.links}>
        {id === 'rakshak' && <button type="button" className="btn btn-primary" onClick={(e) => open('rakshak', e.currentTarget)}><PlayTriangle /> Run it here</button>}
        {project.live && <Out href={project.live} main={id !== 'rakshak'}>{project.liveLabel} <ArrowIcon className="w-3.5 h-3.5" /></Out>}
        {project.android && <Out href={project.android}><PlayIcon className="w-4 h-4" /> {project.androidLabel}</Out>}
        {project.github && <Out href={project.github} main={!project.live}><GithubIcon /> Source</Out>}
      </div>
      <dl className={styles.facts}>{project.metrics.map(({ k, v }) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className={styles.how}>
        <h4 className="display">How it works</h4>
        <ul>{project.highlights.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className={`mono ${styles.tech}`}>{project.tech.join(', ')}</p>
      </div>
    </div>
  );
}

export function RakshakApp() {
  const project = byId('rakshak'), [ready, setReady] = useState(false);
  return (
    <div className={styles.live}>
      <div>
        {!ready && <p role="status">Loading the demo</p>}
        <iframe src={project.live} title={`${project.name}, ${project.tagline}`} onLoad={() => setReady(true)} allow="camera" />
      </div>
      <a href={project.live} target="_blank" rel="noopener noreferrer">Open it in a new tab <ArrowIcon className="w-3.5 h-3.5" /></a>
    </div>
  );
}

export function MailApp() {
  const [topic, setTopic] = useState(contactTopics.find((t) => t.id === 'other')), [text, setText] = useState(''), [note, setNote] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setNote('Copied'); } catch { setNote('Select the address to copy it'); }
    clearTimeout(timer.current); timer.current = setTimeout(() => setNote(''), 2300);
  };
  const body = text.trim() ? `&body=${encodeURIComponent(text)}` : '';
  return (
    <div className={styles.mail}>
      <div className={styles.to}><span>To</span><strong>{profile.email}</strong><button type="button" onClick={copy}><Icon name={note === 'Copied' ? 'check' : 'copy'} size={17} /> <span aria-live="polite">{note || 'Copy'}</span></button></div>
      <fieldset>
        <legend>What&apos;s it about?</legend>
        {contactTopics.map((t) => <label key={t.id}><input type="radio" name="desk-topic" className="sr-only" checked={t.id === topic.id} onChange={() => setTopic(t)} /><span>{t.label}</span></label>)}
      </fieldset>
      <label className={styles.letter}><span>Your message</span><textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} /></label>
      <div className={styles.send}>
        <a className="btn btn-primary" href={`mailto:${profile.email}?subject=${encodeURIComponent(topic.subject)}${body}`}>Send an email <Icon name="arrow" size={16} /></a>
        <p>Opens your own mail app with this filled in.</p>
      </div>
    </div>
  );
}

export function ResumeApp() {
  return (
    <div className={styles.resume}>
      <h3 className="display">{profile.name}</h3>
      <p><strong>{profile.title}</strong></p>
      <p>{profile.summary}</p>
      <div className={styles.links}>
        <a className="btn btn-primary" href="./Aryan_Walia.pdf" target="_blank" rel="noopener">Read it <Icon name="arrow" size={16} /></a>
        <a className="btn btn-ghost" href="./Aryan_Walia.pdf" download="Aryan_Walia_Resume.pdf">Download PDF <Icon name="download" size={17} /></a>
      </div>
    </div>
  );
}
