import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../Icons';
import { click, noise, thud, tone } from '../../flat/sound';
import { contactTopics, profile, projects, socials } from '../portfolioData';
import styles from '../../styles/Hunt.module.css';

/* The blacklight hunt. The props and the hidden ink are in flat/objects/hunt.js; the ids match. */
const tool = (id) => projects.find((p) => p.id === id);
const myosint = tool('myrecon'), radar = tool('endpointradar'), lens = tool('phishlens'), pentest = tool('mypentest');
const LEVELS = ['Critical', 'High', 'Medium', 'Low'];
const FINDINGS = [
  {
    id: 'note', spot: 'the note by the desk', level: 'High', title: 'Password on a sticky note',
    why: 'Anyone who walks past, or sees a photo of this desk, can read the laptop password. A word and a year is also one of the first things people guess.',
    fix: 'Use a password manager, and a long password you use nowhere else.',
    tool: 'MyOSINT checks if a password has leaked. It is hashed on your device, and only five characters of the hash leave it.',
    link: 'Check a password on MyOSINT', href: profile.myosint,
  },
  {
    id: 'qr', spot: 'the sticker under the window', level: 'Medium', title: 'QR code from a stranger',
    why: 'Anyone can put a sticker on a wall, and you cannot tell where a code goes by looking at it. It could open a fake Wi-Fi login that takes your password.',
    fix: 'Read the address before you open it, and ask the owner for the Wi-Fi details.',
    note: 'This one is safe to scan. It opens myosintapp.com.',
    tool: 'MyRecon on Android has a QR and suspicious link checker. It decodes the camera picture on the phone.',
    link: myosint.androidLabel, href: myosint.android,
  },
  {
    id: 'usb', spot: 'the corner of the desk', level: 'High', title: 'USB stick beside an open laptop',
    why: 'A stick marked Salaries is bait: someone will plug it in to look. The laptop next to it is unlocked, so whatever is on the stick runs as its owner.',
    fix: 'Do not plug it in. Hand it to IT, and lock the screen when you walk away.',
    tool: 'EndpointRadar shows how exposed a Windows PC is: antivirus, firewall, patches, open ports and installed software. It does not read the stick itself.',
    link: 'Check a Windows PC with EndpointRadar', href: radar.live,
  },
  {
    id: 'letter', spot: 'the card on the floor', level: 'High', title: 'Fake parcel note',
    why: 'It says your parcel is held and asks for a fee today. The rush is the trick: it wants you to pay before you check who is asking.',
    fix: 'Leave the link alone. Look the parcel up on the courier’s own site.',
    tool: 'PhishLens inspects a suspicious link without ever opening it, and explains each warning sign in plain language.',
    link: `${lens.liveLabel} on PhishLens`, href: lens.live,
  },
  {
    id: 'router', spot: 'the box on the right wall', level: 'Critical', title: 'Router with its default login',
    why: 'The label says admin and admin, and nobody changed it. Anyone on this Wi-Fi can open the settings and take over the network.',
    fix: 'Set a new admin password, update the router, and take the label off.',
    tool: 'Web apps have doors left open too. MyPentest tests a site you own for broken access control and session flaws, with evidence and a fix for every finding.',
    link: 'Test your web app with MyPentest', href: pentest.live,
  },
  {
    id: 'handle', spot: 'the empty wall beside the desk', level: 'Low', title: 'One username everywhere',
    why: `I am ${socials.handle} on every platform, so one name leads to all my accounts. I want that. If you want an account to stay private, the same name gives it away.`,
    fix: 'Pick a different name for any account you want to keep separate.',
    tool: `MyOSINT looks for a username on ${myosint.metrics[0].v.split(' ')[0]} platforms in a standard scan.`,
    link: 'Search a username on MyOSINT', href: profile.myosint,
  },
];
const BY_LEVEL = [...FINDINGS].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
const TOTAL = FINDINGS.length, STORE = 'flat.hunt';
const TEETH = 34;
const TORN = `polygon(0 9px, ${Array.from({ length: TEETH }, (_, i) => `${(((i + 0.5) / TEETH) * 100).toFixed(2)}% 0, ${(((i + 1) / TEETH) * 100).toFixed(2)}% 9px`).join(', ')}, 100% 100%, 0 100%)`;
const LINES = 16; // feed steps, must match steps() in Hunt.module.css
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mail = `mailto:${profile.email}?subject=${encodeURIComponent(contactTopics.find((t) => t.id === 'security').subject)}`;

const Out = ({ href, children, ...rest }) => <a href={href} target="_blank" rel="noopener" {...rest}>{children} <Icon name="arrow" size={15} /><span className="sr-only"> (opens in a new tab)</span></a>;

function Finding({ item, flat, last, close }) {
  const [face, setFace] = useState(null), top = useRef(null);
  useEffect(() => { setFace(flat.send('hunt', 'exhibit', item.id)); top.current?.focus({ preventScroll: true }); }, [flat, item.id]);
  return (
    <aside data-id={item.id} className={`tone-bone ${styles.finding}`} role="dialog" aria-label={`Weak spot: ${item.title}`}>
      <div className={styles.head}>
        <h2 ref={top} tabIndex={-1}>{item.title}</h2>
        <button type="button" onClick={close} aria-label="Close this finding"><Icon name="close" size={18} /></button>
      </div>
      <div className={styles.body}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {face && <img src={face} alt="" className={styles.exhibit} data-id={item.id} />}
        <p className={styles.level} data-level={item.level}>{item.level} risk</p>
        <p>{item.why}</p>
        {item.note && <p><b>{item.note}</b></p>}
        <p><b>Fix:</b> {item.fix}</p>
        <div className={styles.tool}><p>{item.tool}</p><Out href={item.href}>{item.link}</Out></div>
        <button type="button" className={`btn btn-primary ${styles.next}`} onClick={close}>{last ? 'Print the report' : 'Keep looking'}</button>
      </div>
    </aside>
  );
}

function Report({ found, close }) {
  const top = useRef(null), [torn, setTorn] = useState(false);
  const counts = LEVELS.map((l) => `${FINDINGS.filter((f) => f.level === l).length} ${l.toLowerCase()}`).join(', ');
  const tear = useCallback(() => {
    noise({ time: 0.22, gain: 0.16, pass: 'highpass', from: 1800, to: 4200 });
    if (calm()) close(); else setTorn(true);
  }, [close]);
  useEffect(() => {
    top.current?.focus({ preventScroll: true });
    if (calm()) return;
    for (let i = 0; i < LINES; i++) { const delay = 0.1 + i * 0.095; noise({ time: 0.05, gain: 0.07, pass: 'bandpass', from: 2100 + (i % 3) * 260, q: 2.5, delay }); tone({ from: 150, to: 110, time: 0.03, gain: 0.05, type: 'square', delay }); }
  }, []);
  useEffect(() => {
    if (!torn) return undefined;
    const gone = setTimeout(close, 360); // length of the tear animation
    return () => clearTimeout(gone);
  }, [torn, close]);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); tear(); } };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [tear]);
  return (
    <div className={styles.printer} data-torn={torn || undefined}>
      <div className={styles.away} onClick={tear} aria-hidden="true" />
      <div className={styles.feed}>
        <article className={`tone-bone ${styles.slip}`} style={{ clipPath: TORN }} role="dialog" aria-label="Pentest report">
          <header>
            <h2 className="display" ref={top} tabIndex={-1}>Pentest report</h2>
            <dl className="mono">
              <div><dt>Target</dt><dd>Aryan&apos;s flat, Hyderabad</dd></div>
              <div><dt>Tester</dt><dd>You</dd></div>
              <div><dt>Result</dt><dd>{found.length} of {TOTAL} found</dd></div>
              <div><dt>Risks</dt><dd>{counts}</dd></div>
            </dl>
          </header>
          <ol>
            {BY_LEVEL.map((f) => {
              const got = found.includes(f.id);
              return (
                <li key={f.id}>
                  <p className={styles.row}><span className={styles.level} data-level={f.level}>{f.level}</span><span className={styles.got} data-got={got || undefined}>{got ? <><Icon name="check" size={14} /> You found it</> : 'You missed it'}</span></p>
                  <h3>{f.title}</h3>
                  <p>{f.fix}</p>
                  <Out href={f.href}>{f.link}</Out>
                </li>
              );
            })}
          </ol>
          <footer>
            <h3>Now try it on yourself</h3>
            <p>See what a stranger can find from your username.</p>
            <Out href={profile.myosint} className={`btn btn-primary ${styles.wide}`}>Check your own username on MyOSINT</Out>
            <p>Want your website or app tested?</p>
            <a href={mail} className={`btn ${styles.wide} ${styles.dark}`}>Ask me for a security assessment <Icon name="mail" size={16} /></a>
            <p className="mono">{profile.email}</p>
          </footer>
        </article>
      </div>
      <button type="button" className={styles.mouth} onClick={tear}>{found.length === TOTAL ? 'Tear it off' : 'Tear it off and keep looking'}</button>
    </div>
  );
}

export default function Hunt({ flat, uv, focus }) {
  const [found, setFound] = useState([]);
  const [open, setOpen] = useState(null);
  const [report, setReport] = useState(false);
  const [printed, setPrinted] = useState(false);
  const [miss, setMiss] = useState(null);
  const button = useRef(null), back = useRef(null), reported = useRef(false);
  const item = useMemo(() => FINDINGS.find((f) => f.id === open), [open]);
  const done = found.length === TOTAL;

  useEffect(() => {
    let old = [];
    try { old = JSON.parse(sessionStorage.getItem(STORE)) || []; } catch { /* private mode: start fresh */ }
    old = FINDINGS.map((f) => f.id).filter((id) => old.includes(id));
    if (!old.length) return;
    setFound(old); setPrinted(old.length === TOTAL); flat.send('hunt', 'restore', old);
  }, [flat]);

  const find = useCallback((id) => {
    setMiss(null); setOpen(id); flat.send('hunt', 'find', id);
    thud(0.8); tone({ from: 520, to: 780, time: 0.14, gain: 0.09, type: 'triangle', delay: 0.09 });
    setFound((list) => {
      if (list.includes(id)) return list;
      const next = [...list, id];
      try { sessionStorage.setItem(STORE, JSON.stringify(next)); } catch { /* not saved */ }
      return next;
    });
  }, [flat]);
  useEffect(() => flat.on((type, data) => {
    if (type === 'weak') { back.current = button.current; flat.uv(true); find(data.id); } // spotted with the lights on: it counts, and the torch comes on
    else if (type === 'weak-miss') { click(); setMiss({ ...data, n: Date.now() }); }
  }), [flat, find]);

  const toggle = useCallback(() => {
    noise({ time: 0.04, gain: 0.16, pass: 'highpass', from: uv ? 1500 : 2300 });
    if (!uv) tone({ from: 96, to: 120, time: 0.5, gain: 0.07, type: 'sawtooth', delay: 0.03 });
    if (uv) { setOpen(null); setMiss(null); }
    flat.uv(!uv);
  }, [flat, uv]);
  const shut = useCallback(() => {
    click(); setOpen(null);
    if (done && !printed) { setPrinted(true); setReport(true); } else back.current?.focus({ preventScroll: true });
  }, [done, printed]);
  const leave = useCallback(() => setReport(false), []);
  // The bar is inert while the report is up, so focus can only return to it after it has closed.
  useEffect(() => {
    if (report) reported.current = true;
    else if (reported.current) { reported.current = false; button.current?.focus({ preventScroll: true }); }
  }, [report]);
  const show = () => { setOpen(null); setReport(true); if (done) setPrinted(true); };

  // Picking something up puts the torch away.
  useEffect(() => { if (focus) { setOpen(null); setReport(false); setMiss(null); if (uv) flat.uv(false); } }, [focus, uv, flat]);
  // Listens before the flat does, so Escape closes the finding first and the blacklight second.
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape' && open) { e.preventDefault(); shut(); return; }
      if (e.key.toLowerCase() !== 'b' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || focus || report) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault(); toggle();
    };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [open, shut, toggle, focus, report]);

  if (focus) return null;
  return (
    <div className={styles.hunt} data-on={uv || undefined} data-report={report || undefined}>
      {miss && uv && <i key={miss.n} className={styles.miss} style={{ left: miss.x, top: miss.y }} aria-hidden="true" onAnimationEnd={() => setMiss(null)} />}
      {report && <Report found={found} close={leave} />}
      <div className={styles.corner} inert={report}>
        {uv && item && <Finding key={item.id} item={item} flat={flat} last={done && !printed} close={shut} />}
        {uv && !item && found.length === 0 && <p className={styles.tip}>Six security mistakes are hidden in this room. Move the light around and pick what looks wrong.</p>}
        {uv && (
          <div className={styles.keys} role="group" aria-label="Weak spots">
            {FINDINGS.map((f, i) => (
              <button key={f.id} type="button" onFocus={() => flat.send('hunt', 'aim', f.id)} onBlur={() => flat.send('hunt', 'aim', null)}
                onClick={(e) => { back.current = e.currentTarget; find(f.id); }}>
                Look at {f.spot}{found.includes(f.id) ? ' (found)' : ` (${i + 1} of ${TOTAL})`}
              </button>
            ))}
          </div>
        )}
        <div className={styles.bar}>
          <button type="button" ref={button} className={styles.torch} aria-pressed={uv} onClick={toggle} aria-label={`Lights off, blacklight on. ${found.length} of ${TOTAL} security mistakes found`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M8.5 12.5 3 18l3 3 5.5-5.5M7.5 11.5l5 5 3-1.5 1.5-3-5-5-3 1.5z" fill={uv ? 'currentColor' : 'none'} /><path d="M16 6.5 18 4.5M18.5 10H21M14 5.5V3" /></svg>
            <span><b>{uv ? 'Turn the lights on' : 'Turn the lights off'}</b><small>{!uv && !found.length ? `Find ${TOTAL} security mistakes` : `${found.length} of ${TOTAL} mistakes found`}</small></span>
            <kbd aria-hidden="true">B</kbd>
          </button>
          {uv && <button type="button" className={styles.show} onClick={show}>Show the report</button>}
          {!uv && done && <button type="button" className={styles.show} onClick={show}>Report</button>}
          {uv && <span className={styles.walk}><button type="button" onClick={() => flat.slide?.(-1)} aria-label="Look left"><Icon name="back" size={20} /></button><button type="button" onClick={() => flat.slide?.(1)} aria-label="Look right"><Icon name="next" size={20} /></button></span>}
        </div>
      </div>
      <p className="sr-only" role="status">{found.length ? `${found.length} of ${TOTAL} weak spots found` : ''}</p>
    </div>
  );
}
