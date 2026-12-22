import { useEffect, useRef, useState } from 'react';
import Card from './Card';
import Icon from '../Icons';
import { profile, socials } from '../portfolioData';
import styles from '../../styles/Board.module.css';

const TRICKS = [
  { id: 'ollie', name: 'Ollie', turn: 0, key: 'Up' },
  { id: 'kickflip', name: 'Kickflip', turn: -90, key: 'Left' },
  { id: 'heelflip', name: 'Heelflip', turn: 90, key: 'Right' },
  { id: 'shove', name: 'Pop shove-it', turn: 180, key: 'Down' },
  { id: 'tre', name: '360 flip', turn: -135, key: 'Down and left together' },
  { id: 'manual', name: 'Manual', hold: true, key: 'Hold M' },
];
const KEYS = { ArrowUp: 'ollie', ArrowLeft: 'kickflip', ArrowRight: 'heelflip', ArrowDown: 'shove' };
const LINKS = [...socials.links, { id: 'linkedin', name: 'LinkedIn', href: profile.linkedin, line: 'My work profile, and an easy way to message me.' }];

export default function Board({ flat, close }) {
  const [landed, setLanded] = useState(() => flat.send('board', 'state')?.landed || []);
  const [last, setLast] = useState(null);
  const [stickers, setStickers] = useState(() => flat.send('board', 'state')?.mode === 'stand');
  const [lit, setLit] = useState(null);
  const held = useRef(false), released = useRef(-1e4);

  useEffect(() => flat.on((type, e) => {
    if (type !== 'board') return;
    if (e.type === 'landed') { setLanded(e.landed); setLast(e.id); }
    if (e.type === 'mode') setStickers(e.mode === 'stand');
    if (e.type === 'peel') setLit(e.id);
  }), [flat]);

  useEffect(() => {
    const down = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const id = KEYS[e.key], m = e.key === 'm' || e.key === 'M';
      if (!id && !m) return;
      e.preventDefault(); if (e.repeat) return;
      if (m) flat.send('board', 'hold'); else flat.send('board', 'trick', id);
    };
    const letGo = () => { held.current = false; flat.send('board', 'drop'); };
    const up = (e) => { if (e.key === 'm' || e.key === 'M') letGo(); };
    document.addEventListener('keydown', down); document.addEventListener('keyup', up); window.addEventListener('blur', letGo);
    return () => { document.removeEventListener('keydown', down); document.removeEventListener('keyup', up); window.removeEventListener('blur', letGo); };
  }, [flat]);

  /* The manual lasts as long as the button is held. A bare click (screen reader, switch) gets a short one. */
  const hold = () => { held.current = true; flat.send('board', 'hold'); };
  const drop = () => { if (!held.current) return; held.current = false; released.current = performance.now(); flat.send('board', 'drop'); };
  const press = (e) => (e.key === ' ' || e.key === 'Enter');
  const holding = {
    onPointerDown: hold, onPointerUp: drop, onPointerLeave: drop, onPointerCancel: drop, onBlur: drop, onContextMenu: (e) => e.preventDefault(),
    onKeyDown: (e) => { if (press(e) && !e.repeat) hold(); }, onKeyUp: (e) => { if (press(e)) drop(); },
    onClick: () => { if (!held.current && performance.now() - released.current > 400) flat.send('board', 'trick', 'manual'); },
  };
  const point = (id) => { setLit(id); flat.send('board', 'peel', id); };
  const lastName = TRICKS.find((t) => t.id === last)?.name;

  return (
    <Card title="Skateboard" close={close}>
      {!stickers && (
        <>
          <p className={styles.how}>Flick the board. Drag it slowly to roll, or hold for a manual.</p>
          <ul className={styles.tricks}>
            {TRICKS.map((t) => (
              <li key={t.id}>
                <button type="button" data-landed={landed.includes(t.id) || undefined} title={`Key: ${t.key}`} {...(t.hold ? holding : { onClick: () => flat.send('board', 'trick', t.id) })}>
                  {t.hold ? <kbd aria-hidden="true">M</kbd> : <span className={styles.way} style={{ '--turn': `${t.turn}deg` }} aria-hidden="true"><Icon name="up" size={18} /></span>}
                  <b>{t.name}</b>
                  {landed.includes(t.id) && <span className={styles.done}><Icon name="check" size={16} /><span className={styles.hidden}>, landed</span></span>}
                </button>
              </li>
            ))}
          </ul>
          <p className={styles.count} role="status">
            {landed.length ? <>You have landed <b>{landed.length} of {TRICKS.length}</b>{lastName && <span>. Last one: {lastName}</span>}.</> : 'None landed yet. Flick the way the arrows point, or use your arrow keys.'}
          </p>
        </>
      )}
      <button type="button" className={`btn btn-primary ${styles.flip}`} onClick={() => flat.send('board', 'stickers', !stickers)}>
        {stickers ? 'Put it back on its wheels' : 'Show the stickers'}
      </button>
      <h3 className={styles.where}>{stickers ? 'Tap a sticker, or pick one here' : 'Where to find me'}</h3>
      <ul className={styles.links}>
        {LINKS.map((s) => (
          <li key={s.id}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" data-lit={(stickers && lit === s.id) || undefined}
              onPointerEnter={() => point(s.id)} onPointerLeave={() => point(null)} onFocus={() => point(s.id)} onBlur={() => point(null)}>
              <i aria-hidden="true"><Icon name={s.id} size={22} /></i>
              <span><b>{s.name}</b> <em>{socials.handle}</em><small>{s.line}</small></span>
              <Icon name="arrow" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
