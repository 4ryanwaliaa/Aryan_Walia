import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import SectionHead from './SectionHead';
import Icon from './Icons';
import { SocialLinks } from './SiteFrame';
import { profile, experience, education, certifications, contactTopics } from './portfolioData';
import PinPhoto from './PinPhoto';
import board from './pins.json';
import styles from '../styles/Sections.module.css';

function Role({ item }) {
  const label = (
    <>
      <span className={styles.job}>
        <strong>{item.role}</strong>
        <span>{item.org}</span>
      </span>
      <span className={`mono ${styles.period}`} data-current={item.current}>{item.period}</span>
    </>
  );
  if (!item.points.length) return <div className={styles.fixedRole}>{label}</div>;
  return (
    <details open={item.current}>
      <summary>{label}<Icon name="plus" size={17} /></summary>
      <ul>{item.points.map((text) => <li key={text}>{text}</li>)}</ul>
    </details>
  );
}

export function Journey() {
  return (
    <section id="journey" className="site-section">
      <SectionHead title="Experience">
        <Link href="/resume" className="text-link">Resume <Icon name="arrow" size={16} /></Link>
      </SectionHead>
      <div className={styles.journey}>
        <div className={styles.history}>
          {experience.map((item) => <Role key={item.org} item={item} />)}
        </div>
        <aside className={styles.training}>
          <h3 className="mono">Education</h3>
          {education.map((e) => (
            <div key={e.name}>
              <div><strong>{e.name}</strong><span className="mono">{e.period}</span></div>
              <div><span>{e.org}</span><span className="mono">{e.note}</span></div>
            </div>
          ))}
          <h3 className="mono">Certifications</h3>
          <ul>
            {certifications.map((c) => <li key={c.name}><strong>{c.name}</strong>{c.issuer && <span>{c.issuer}</span>}</li>)}
          </ul>
        </aside>
      </div>
    </section>
  );
}

// Stable IDs keep the photo selection intact when a build imports new pins.
const picks = ['760967668380308661', '760967668380546064', '760967668380308660', '760967668380648511'];
const originals = picks.map((id) => board.pins.find((pin) => pin.id === id)).filter(Boolean);
const photos = [...originals, ...board.pins.filter((pin) => !originals.includes(pin))].slice(0, 4);

export function Journal() {
  if (!photos.length) return null;
  return (
    <section id="journal" className="site-section" data-xray="photography">
      <SectionHead title="Off the clock">
        <Link href="/about#photos" className="text-link">Gallery <Icon name="arrow" size={16} /></Link>
      </SectionHead>
      <div className={styles.prints}>
        {photos.map((pin) => (
          <Link key={pin.id} href={{ pathname: '/about', query: { photo: pin.id }, hash: 'photos' }}
            aria-label={`See photo in gallery, ${pin.alt || pin.title}`}>
            <PinPhoto pin={pin} decorative />
            <span className="mono">{pin.date} <Icon name="arrow" size={16} /></span>
          </Link>
        ))}
      </div>
      <div className={styles.journalLinks}>
        <a className="text-link" href={board.created} target="_blank" rel="noopener noreferrer"><Icon name="pinterest" /> My Pinterest</a>
        <Link className="text-link" href="/about#music"><Icon name="spotify" /> Listening</Link>
        <Link className="text-link" href="/about#videos"><Icon name="youtube" /> Videos</Link>
      </div>
    </section>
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
    <section id="contact" className={styles.contact}>
      <div>
        <h2 className="display">Let&apos;s talk<span>.</span></h2>
        <div className={styles.email}>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <button onClick={copy} title="Copy email address" aria-label="Copy email address">
            <Icon name={status === 'Copied' ? 'check' : 'copy'} size={19} />
          </button>
          <span aria-live="polite">{status}</span>
        </div>
        <SocialLinks />
      </div>
      <div className={styles.message}>
        <fieldset>
          <legend className="mono">What&apos;s on your mind?</legend>
          <div className="flex flex-wrap gap-2">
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
    </section>
  );
}
