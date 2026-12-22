import { useEffect, useRef, useState } from 'react';
import { profile, projects } from '../portfolioData';
import { tone } from '../../flat/sound';
import styles from '../../styles/Desktop.module.css';

const HELP = [
  ['ls', 'list my projects'],
  ['open <project>', 'open one, for example: open mypentest'],
  ['whoami', 'who built this'],
  ['resume', 'my resume'],
  ['contact', 'write to me'],
  ['clear', 'clear the screen'],
  ['exit', 'close the terminal'],
];
const COMMANDS = ['help', ...HELP.map(([c]) => c.split(' ')[0])];
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const bare = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function find(text) {
  const q = bare(text), names = projects.map((p) => [p, bare(p.name), bare(p.id)]);
  const exact = names.find(([, a, b]) => a === q || b === q); if (exact) return exact[0];
  const near = names.filter(([, a, b]) => a.startsWith(q) || b.startsWith(q));
  return near.length === 1 ? near[0][0] : null;
}
/* How many letters differ, for "did you mean". */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) row = row.reduce((next, _, j) => { next.push(j ? Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i); return next; }, []);
  return row[b.length];
}
const closest = (word, list) => list.map((c) => [c, distance(word, c)]).filter(([, d]) => d <= 2).sort((a, b) => a[1] - b[1])[0]?.[0];

const HELLO = [{ s: 'Type help to see what works here.' }];
// What was typed stays there until the page is reloaded, like a terminal left open.
let log = HELLO, past = [];

export default function DesktopTerminal({ open, shut, compact }) {
  const [lines, setLines] = useState(log), [text, setText] = useState('');
  const input = useRef(null), end = useRef(null), spot = useRef(past.length);
  useEffect(() => { log = lines; if (end.current) end.current.scrollTop = end.current.scrollHeight; }, [lines]);

  const run = (raw) => {
    const [cmd = '', ...rest] = raw.trim().split(/\s+/), arg = rest.join(' '), out = [{ in: raw }], say = (s, bad) => out.push({ s, bad });
    setText('');
    if (raw.trim()) past = [...past.filter((p) => p !== raw.trim()), raw.trim()].slice(-50);
    spot.current = past.length;
    const c = cmd.toLowerCase();
    if (c === 'clear') { setLines([]); return; }
    if (c === 'exit') { log = lines; shut(); return; }
    if (c === 'help') HELP.forEach(([a, b]) => out.push({ a, b }));
    else if (c === 'ls') projects.forEach((p) => out.push({ a: slug(p.name), b: p.tagline, go: p }));
    else if (c === 'whoami') { say(`${profile.name}. ${profile.title}.`); say(profile.location); }
    else if (c === 'resume') { say('Opening the resume.'); open('resume'); }
    else if (c === 'contact') { say(profile.email); open('mail'); }
    else if (c === 'open') {
      const p = arg && find(arg);
      if (p) { say(`Opening ${p.name}.`); open(`p:${p.id}`); }
      else if (!arg) say('Open what? Type ls to see the projects.', true);
      else { const near = closest(slug(arg), projects.map((x) => slug(x.name))); say(near ? `There is no project called ${arg}. Did you mean ${near}?` : `There is no project called ${arg}. Type ls to see them.`, true); }
    } else if (c) { const near = closest(c, COMMANDS); say(near ? `${cmd} is not a command here. Did you mean ${near}?` : `${cmd} is not a command here. Type help to see what is.`, true); }
    if (out.some((l) => l.bad)) tone({ from: 150, to: 96, time: 0.09, gain: 0.08, type: 'square' });
    setLines((l) => [...l, ...out].slice(-200));
  };
  const key = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      spot.current = Math.min(past.length, Math.max(0, spot.current + (e.key === 'ArrowUp' ? -1 : 1))); setText(past[spot.current] || '');
    } else if (e.key === 'Tab' && !e.shiftKey && text.trim()) {
      // Only take the key when there is something to finish, so Tab still leaves an empty line.
      const [, before, word] = text.match(/^(\s*open\s+)?(.*)$/i), list = before ? projects.map((p) => slug(p.name)) : COMMANDS;
      const hits = list.filter((c) => c.startsWith(word.toLowerCase())); if (!hits.length || (hits.length === 1 && hits[0] === word)) return;
      e.preventDefault();
      let same = hits[0]; hits.forEach((h) => { while (!h.startsWith(same)) same = same.slice(0, -1); });
      if (hits.length > 1 && same === word.toLowerCase()) setLines((l) => [...l, { in: text }, { s: hits.join('   ') }]);
      setText(`${before || ''}${same}${hits.length === 1 && same === 'open' ? ' ' : ''}`);
    }
  };
  return (
    <div className={`tone-ink mono ${styles.term}`} onClick={(e) => { if (!compact && !e.target.closest('button') && !String(window.getSelection())) input.current.focus({ preventScroll: true }); }}>
      <div className={styles.lines} ref={end} role="log" aria-label="Terminal output">
        {lines.map((l, i) => (l.in !== undefined
          ? <p key={i}><b>guest $</b> {l.in}</p>
          : l.a ? <p key={i} className={styles.pair}>{l.go ? <button type="button" onClick={() => open(`p:${l.go.id}`)}>{l.a}</button> : <span>{l.a}</span>}<span>{l.b}</span></p>
            : <p key={i} data-bad={l.bad || undefined}>{l.s}</p>))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label htmlFor="desk-term">guest $</label>
        <input id="desk-term" ref={input} data-first={compact ? undefined : ''} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={key} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" aria-label="Type a command" />
      </form>
      <div className={styles.keys}>{['help', 'ls', 'whoami', 'clear'].map((c) => <button type="button" key={c} onClick={() => run(c)}>{c}</button>)}</div>
    </div>
  );
}
