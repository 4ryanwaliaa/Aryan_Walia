import { useEffect, useRef, useState } from 'react';
import Card from './Card';
import Icon from '../Icons';
import { LOGOS, ProjectMark, byId } from '../shared';
import styles from '../../styles/Kitchen.module.css';

/* The recipe card for the stove. The pot itself, and every rule about it, lives in flat/objects/stove.js. */
const FLAMES = ['off', 'low', 'medium', 'high'];
const EMPTY = { phase: 'idle', pot: [], matches: [], dish: null, whistle: 0, level: 1, panLevel: 0 };
const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const src = (img) => img?.src || img;

function Served({ dish, flat, send }) {
  const p = byId(dish.id), head = useRef(null), missing = dish.need.filter((t) => !dish.had.includes(t));
  useEffect(() => { head.current?.focus({ preventScroll: true }); head.current?.closest('[role="dialog"]')?.lastElementChild?.scrollTo(0, 0); }, []);
  return (
    <>
      <div className={styles.dish}>
        <ProjectMark project={p} size={64} rounded="" className={p.id === 'mypentest' ? styles.ondark : ''} />
        <div><h3 ref={head} tabIndex={-1}>{p.name}</h3><p>{p.tagline}</p></div>
      </div>
      <p className={styles.blurb}>{p.blurb}</p>
      <h4 className={styles.label}>Made of</h4>
      <ul className={styles.recipe}>{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
      {missing.length > 0 && <p className={styles.note}>You had {dish.had.length} of {dish.need.length} in the pot. The real one also takes {list(missing)}.</p>}
      <div className={styles.links}>
        {p.live && <a className="btn btn-primary" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel} <Icon name="arrow" size={15} /></a>}
        {p.android && <a className="btn btn-ghost" href={p.android} target="_blank" rel="noreferrer">{p.androidLabel} <Icon name="arrow" size={15} /></a>}
        {p.github && <a className="btn btn-ghost" href={p.github} target="_blank" rel="noreferrer">Code on GitHub <Icon name="arrow" size={15} /></a>}
        <button type="button" className="btn btn-ghost" onClick={() => flat.go('laptop')}>Open it on the laptop</button>
      </div>
      <div className={styles.again}>
        <button type="button" className="btn btn-primary" onClick={() => send('pick')}>Pick another for me</button>
        <button type="button" className="btn btn-ghost" onClick={() => send('empty')}>Empty the pot</button>
      </div>
    </>
  );
}

export default function Kitchen({ flat, close }) {
  const [groups] = useState(() => flat.send('stove', 'pantry')?.groups || []);
  const [s, setS] = useState(() => flat.send('stove', 'state') || EMPTY);
  useEffect(() => {
    flat.send('stove', 'logos', Object.fromEntries(Object.entries(LOGOS).map(([k, v]) => [k, src(v)])));
    const now = flat.send('stove', 'state'); if (now) setS(now);
    return flat.on((type, data) => { if (type === 'stove') setS(data); });
  }, [flat]);
  // Emptying the pot removes the button that was pressed, so hand its focus to the next useful one.
  const pick = useRef(null), refocus = useRef(false);
  useEffect(() => { if (refocus.current && pick.current) { refocus.current = false; pick.current.focus({ preventScroll: true }); } }, [s]);
  const send = (action, data) => { if (action === 'empty') refocus.current = true; flat.send('stove', action, data); };

  const busy = s.phase === 'picking' || s.phase === 'cooking', top = s.matches.slice(0, 3);
  const title = s.phase === 'served' ? 'Served' : busy ? 'Cooking' : 'Cook a project';
  return (
    <Card title={title} close={close}>
      <p className={styles.live} role="status">
        {s.phase === 'served' ? `${s.dish.name} is served.` : busy ? `Cooking ${s.dish.name}.` : top.length ? `${s.pot.length} in the pot. Closest: ${top[0].name}, ${top[0].got} of ${top[0].total}.` : ''}
      </p>
      {s.phase === 'served' ? <Served key={s.dish.id} dish={s.dish} flat={flat} send={send} /> : (
        <>
          <div className={styles.stove}>
            {busy ? (
              <div className={styles.busy}>
                <h3>{s.dish.name}</h3>
                <p>{s.phase === 'picking' ? 'Everything it is made of is going in.' : s.whistle ? `Whistle ${s.whistle} of 3` : 'Lid on.'}</p>
                <div className={styles.whistles} aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} data-on={s.whistle >= n || undefined} />)}</div>
              </div>
            ) : top.length ? (
              <ul className={styles.matches}>
                {top.map((m) => (
                  <li key={m.id}>
                    <div><strong>{m.name}</strong><span>{m.got} of {m.total}</span></div>
                    <div className={styles.bar} aria-hidden="true">{Array.from({ length: m.total }, (_, i) => <i key={i} data-on={i < m.got || undefined} />)}</div>
                    <button type="button" onClick={() => send('finish', m.id)} aria-label={m.missing.length ? `Add the rest of ${m.name}` : `Cook ${m.name}`}>{m.missing.length ? 'Add the rest' : 'Cook it'}</button>
                  </li>
                ))}
              </ul>
            ) : <p className={styles.intro}>Throw in some tech and see which of my projects it makes.</p>}
            <div className={styles.actions}>
              <button type="button" className="btn btn-primary" onClick={() => send('cook')} disabled={busy || !s.pot.length}>Cook</button>
              <button type="button" ref={pick} className={`btn ${s.pot.length ? 'btn-ghost' : 'btn-primary'}`} onClick={() => send('pick')} disabled={busy}>Pick for me</button>
              {(s.pot.length > 0 || busy) && <button type="button" className="btn btn-ghost" onClick={() => send('empty')}>Empty the pot</button>}
            </div>
          </div>
          <div className={styles.pantry}>
            {groups.map((g) => (
              <section key={g.name} aria-label={g.name}>
                <h4 className={styles.label}>{g.name}</h4>
                <ul>
                  {g.items.map((t) => {
                    const on = s.pot.includes(t);
                    return <li key={t}><button type="button" className={styles.item} aria-pressed={on} aria-disabled={busy || undefined} onClick={() => { if (!busy) send(on ? 'remove' : 'add', t); }}>{on && <Icon name="check" size={15} />}{t}</button></li>;
                  })}
                </ul>
              </section>
            ))}
            <div className={styles.tools}>
              <button type="button" className="btn btn-ghost" onClick={() => send('stir')} disabled={busy}>Stir the pot</button>
              <button type="button" className="btn btn-ghost" onClick={() => send('flame')} disabled={busy}>Flame: {FLAMES[s.level]}</button>
              <button type="button" className="btn btn-ghost" onClick={() => send('pan')}>Pan: {FLAMES[s.panLevel]}</button>
            </div>
            <p className={styles.note}>You can also tap the jars, the pot and the knobs.</p>
          </div>
        </>
      )}
    </Card>
  );
}
