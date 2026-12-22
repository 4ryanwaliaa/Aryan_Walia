import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Card from './Card';
import Icon from '../Icons';
import { ArrowIcon, LOGOS, PlayIcon, StarIcon } from '../shared';
import { apps, profile } from '../portfolioData';
import styles from '../../styles/Phone.module.css';

const ICONS = { myrecon: LOGOS.myreconAndroid, wakeme: LOGOS.wakeme };
const LEVELS = ['Easy', 'Medium', 'Hard'];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
const NAMES = { del: 'Delete', ok: 'Check answer' };

/* The sum. The same keypad is on the 3D phone, and both type into the same answer. */
function Mission({ s, send }) {
  const { q, input, wrong, level, phase } = s;
  return (
    <>
      <p className={`display ${styles.sum}`}>
        <span aria-live="polite">{q} =</span>
        <output aria-live="polite" aria-label="Your answer" data-empty={!input || undefined}>{input || '?'}</output>
      </p>
      <p className={styles.say} role="status">
        {wrong ? <b>Not quite. Try again.</b> : phase === 'quiet' ? 'It rang itself out. The sum is still waiting.' : 'Solve the sum to stop the alarm. That is how Wake Me works.'}
      </p>
      <div className={styles.keys} role="group" aria-label="Keypad">
        {KEYS.map((key) => (
          <button key={key} type="button" data-key={key} aria-label={NAMES[key]} onClick={() => send('key', key)}>
            {key === 'ok' ? <Icon name="check" size={24} /> : key === 'del' ? <Icon name="back" size={22} /> : key}
          </button>
        ))}
      </div>
      <div className={styles.under}>
        <div className={styles.levels} role="group" aria-label="Difficulty">
          {LEVELS.map((l) => <button key={l} type="button" aria-pressed={l === level} onClick={() => send('level', l)}>{l}</button>)}
        </div>
        <button type="button" className={styles.skip} onClick={() => send('skip')}>Skip <Icon name="next" size={16} /></button>
      </div>
    </>
  );
}

function Store({ s, send }) {
  const app = apps.find((a) => a.id === s.app), start = useRef(null);
  const swipe = (e) => {
    const from = start.current, t = e.changedTouches[0]; start.current = null; if (!from) return;
    const dx = t.clientX - from.clientX, dy = t.clientY - from.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) send('app', apps[(apps.indexOf(app) + 1) % apps.length].id);
  };
  return (
    <div onTouchStart={(e) => { start.current = e.touches.length === 1 ? e.touches[0] : null; }} onTouchEnd={swipe}>
      <div className={styles.tabs} role="group" aria-label="App on the phone">
        {apps.map((a) => (
          <button key={a.id} type="button" aria-pressed={a === app} onClick={() => send('app', a.id)}>
            <Image src={ICONS[a.id]} width={34} height={34} alt="" /> {a.name}
          </button>
        ))}
      </div>
      {s.solved && s.app === 'wakeme' && <p className={styles.off} role="status"><Icon name="check" size={17} /> Alarm off. That was a Wake Me math mission.</p>}
      <p className={styles.store}>{app.storeName}</p>
      <dl className={styles.facts} aria-label="On Google Play India">
        <div><dt>{app.reviews} reviews</dt><dd className="display">{app.rating}<StarIcon /></dd></div>
        <div><dt>Downloads</dt><dd className="display">{app.downloads.toLocaleString('en-US')}+</dd></div>
        <div><dt>Updated</dt><dd className={styles.date}>{app.updated}</dd></div>
      </dl>
      <p className={styles.pitch}>{app.pitch}</p>
      <div className={styles.links}>
        <a href={app.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" aria-label={`${app.name} on Google Play`}><PlayIcon /> Google Play</a>
        {app.id === 'myrecon' && <a href={profile.myosint} target="_blank" rel="noopener" className="btn btn-ghost">MyOSINT on the web <ArrowIcon /></a>}
        {app.id === 'wakeme' && <button type="button" className="btn btn-ghost" onClick={() => send('ring')}>{s.solved ? 'Ring it again' : 'Try the alarm'}</button>}
      </div>
      <div className={styles.shots} role="group" aria-label="Screenshots on the phone">
        <button type="button" onClick={() => send('shot', -1)} aria-label="Previous screenshot"><Icon name="back" size={18} /></button>
        <p aria-live="polite"><b>{s.caption}</b><span>Screen {s.shot + 1} of {s.shots}</span></p>
        <button type="button" onClick={() => send('shot', 1)} aria-label="Next screenshot"><Icon name="next" size={18} /></button>
      </div>
      {app.review && <figure className={styles.quote}><blockquote>&ldquo;{app.review.quote}&rdquo;</blockquote><figcaption>{app.review.by}</figcaption></figure>}
      <h3 className={styles.sub}>What it does</h3>
      <ul className={styles.features}>{app.features.map((f) => <li key={f}>{f}</li>)}</ul>
    </div>
  );
}

export default function Phone({ flat, close }) {
  const root = useRef(null);
  const [s, setS] = useState(() => flat.send('phone', 'state'));
  const send = (action, data) => { const next = flat.send('phone', action, data); if (next) setS(next); };
  const latest = useRef(null); latest.current = { s, send };

  useEffect(() => {
    const now = flat.send('phone', 'state'); if (now) setS(now);
    return flat.on((type, data) => { if (type === 'phone') setS(data); });
  }, [flat]);

  useEffect(() => {
    const key = (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || !latest.current.s) return;
      const { s: at, send: act } = latest.current;
      if (at.phase === 'apps') {
        if (e.key === 'ArrowLeft') act('shot', -1); else if (e.key === 'ArrowRight') act('shot', 1); else return;
      // Leave a focused keypad button first, or the Enter that follows would press that button again.
      } else if (/^[0-9]$/.test(e.key)) { root.current?.focus({ preventScroll: true }); act('key', e.key); }
      else if (e.key === 'Backspace') act('key', 'del');
      // A focused button or link already answers its own Enter.
      else if (e.key === 'Enter' && !e.target.closest?.('button, a')) act('key', 'ok');
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [flat]);

  /* The pressed button is gone once the sum gives way to the apps, or the other way round. Pick its focus up again. */
  const sum = s ? s.phase !== 'apps' : null, before = useRef(sum);
  useEffect(() => {
    if (before.current === sum) return;
    before.current = sum;
    if (document.activeElement === document.body) (sum ? root.current : root.current?.querySelector('[aria-pressed="true"]'))?.focus({ preventScroll: true });
  }, [sum]);

  if (!s) return <Card title="Phone" close={close}><p>The phone is switched off.</p></Card>;
  const title = sum ? (s.phase === 'quiet' ? 'Still asleep?' : 'Stop the alarm') : apps.find((a) => a.id === s.app).name;
  return (
    <Card title={title} close={close} className={styles.card}>
      <div ref={root} key={sum ? 'sum' : s.app} tabIndex={-1} className={styles.root}>{sum ? <Mission s={s} send={send} /> : <Store s={s} send={send} />}</div>
    </Card>
  );
}
