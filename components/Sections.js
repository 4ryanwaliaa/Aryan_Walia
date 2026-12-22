import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import SectionHead from './SectionHead';
import Sheet from './Sheet';
import Skyline from './Skyline';
import Icon from './Icons';
import { SocialLinks } from './SiteFrame';
import { profile, building, experience, education, certifications, contactTopics } from './portfolioData';
import PinPhoto from './PinPhoto';
import board from './pins.json';
import styles from '../styles/Sections.module.css';

const [job, ...past] = experience;

function Points({ items }) {
  return <ul>{items.map((text) => <li key={text}>{text}</li>)}</ul>;
}

export function Journey() {
  return (
    <Sheet id="journey" tone="bone" className={styles.journey} wrap={false}>
      <div className="wrap">
        <SectionHead title="Experience">
          <Link href="/resume" className="text-link">Resume <Icon name="arrow" size={16} /></Link>
        </SectionHead>
      </div>
      <div className={styles.now}>
        <article className={`tone-red ink-in ${styles.job}`}>
          <span className={styles.paper} aria-hidden="true"><i className="halftone" /></span>
          <h3 className="display">{job.role}</h3>
          <p><strong>{job.org}</strong><span className="mono">{job.period}</span></p>
        </article>
        <article className={`tone-ink ink-in ${styles.venture}`}>
          <span className={styles.paper} aria-hidden="true" />
          <h3 className="display">{building.name}</h3>
          <p><strong>What I am building</strong><a className="mono" href={profile.bugsnaps} target="_blank" rel="noopener noreferrer">bugsnaps.in</a></p>
          <Points items={building.points} />
        </article>
      </div>
      <div className="wrap">
        <ol className={styles.past}>
          {past.map((item) => (
            <li key={item.org}>
              <span className={`display ${styles.period}`}>{item.period}</span>
              <div>
                <h3>{item.role}</h3>
                <p>{item.org}</p>
              </div>
              <Points items={item.points} />
            </li>
          ))}
        </ol>
        <div className={styles.training}>
          <section>
            <h3 className="display">Education</h3>
            {education.map((e) => (
              <div key={e.name}>
                <strong>{e.name}</strong><span className="mono">{e.period}</span>
                <span>{e.org}</span><span className="mono">{e.note}</span>
              </div>
            ))}
          </section>
          <section>
            <h3 className="display">Certifications</h3>
            <ul>
              {certifications.map((c) => <li key={c.name}><strong>{c.name}</strong>{c.issuer && <span>{c.issuer}</span>}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </Sheet>
  );
}

// Stable IDs keep the photo selection intact when a build imports new pins.
const picks = ['760967668380308661', '760967668380308704', '760967668380308660', '760967668380648511'];
const originals = picks.map((id) => board.pins.find((pin) => pin.id === id)).filter(Boolean);
const photos = [...originals, ...board.pins.filter((pin) => !originals.includes(pin))].slice(0, 4);

export function Journal() {
  if (!photos.length) return null;
  return (
    <Sheet id="journal" tone="ink" data-xray="photography">
      <div className={styles.journalHead}>
        <SectionHead title="Off the clock">
          <Link href="/about#photos" className="text-link">Gallery <Icon name="arrow" size={16} /></Link>
        </SectionHead>
      </div>
      <div className={styles.comic}>
        {photos.map((pin) => (
          <Link key={pin.id} className="ink-in" href={{ pathname: '/about', query: { photo: pin.id }, hash: 'photos' }}
            aria-label={`See photo in gallery, ${pin.alt || pin.title}`}>
            <span className={styles.frame}><span><PinPhoto pin={pin} decorative /></span></span>
            <span className={`mono ${styles.date}`}>{pin.date} <Icon name="arrow" size={14} /></span>
          </Link>
        ))}
      </div>
      <div className={styles.journalLinks}>
        <a className="text-link" href={board.created} target="_blank" rel="noopener noreferrer"><Icon name="pinterest" /> My Pinterest</a>
        <Link className="text-link" href="/about#music"><Icon name="spotify" /> Listening</Link>
        <Link className="text-link" href="/about#videos"><Icon name="youtube" /> Videos</Link>
      </div>
    </Sheet>
  );
}

/* Screentone that thins out from solid ink, so the page above dissolves into the red sky. */
const TONE_ROWS = 17;
const tone = Array.from({ length: TONE_ROWS }, (_, row) => {
  const r = (8.4 * (1 - row / TONE_ROWS)).toFixed(2);
  return (row % 2 ? [8] : [0, 16]).map((x) => <circle key={`${row}-${x}`} cx={x} cy={row * 8} r={r} />);
});

function Dawn() {
  return (
    <div className={styles.dawn} aria-hidden="true">
      <div className={styles.sun}><i className="halftone" /></div>
      <svg className={`tone-ink ${styles.night}`} width="100%" height={TONE_ROWS * 8}>
        <pattern id="night-tone" width="16" height={TONE_ROWS * 8} patternUnits="userSpaceOnUse">{tone}</pattern>
        <rect width="100%" height="100%" fill="url(#night-tone)" />
      </svg>
    </div>
  );
}

export function Contact() {
  const [topic, setTopic] = useState(() => contactTopics.find((item) => item.id === 'other'));
  const [status, setStatus] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('Copied');
    } catch {
      setStatus('Select the address to copy it');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 2300);
  };

  return (
    <Sheet id="contact" tone="red" className={styles.contact} wrap={false}>
      <Dawn />
      <h2 className="display">Let&apos;s talk<span>.</span></h2>
      <div className={styles.reach}>
        <div className={styles.email}>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <button onClick={copy} title="Copy email address" aria-label="Copy email address">
            <Icon name={status === 'Copied' ? 'check' : 'copy'} size={22} />
          </button>
          <span aria-live="polite">{status}</span>
        </div>
        <SocialLinks />
      </div>
      <div className={styles.city} aria-hidden="true">
        <Skyline variant={1} lights="none" className={styles.far} />
        <Skyline className={`tone-ink ${styles.near}`} />
      </div>
      <div className={`tone-ink ${styles.message}`}>
        <fieldset>
          <legend>What&apos;s on your mind?</legend>
          <div className={styles.topics}>
            {contactTopics.map((t) => (
              <label key={t.id}>
                <input type="radio" name="topic" className="sr-only" checked={t.id === topic.id} onChange={() => setTopic(t)} />
                <span>{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <a href={`mailto:${profile.email}?subject=${encodeURIComponent(topic.subject)}`} className="btn btn-primary">
          Send an email <Icon name="arrow" size={16} />
        </a>
      </div>
    </Sheet>
  );
}
