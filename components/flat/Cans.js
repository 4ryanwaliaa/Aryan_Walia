import { useEffect, useRef, useState } from 'react';
import Card from './Card';
import Icon from '../Icons';
import { shelf } from '../../flat/shelf';
import styles from '../../styles/Cans.module.css';

const total = shelf.length, drinks = shelf.filter((c) => c.monster).length;
const EMPTY = { held: null, opened: [], refusals: 0, back: false };

export default function Cans({ flat, close }) {
  const [s, setS] = useState(EMPTY);
  const now = useRef(s); now.current = s;
  useEffect(() => {
    setS(flat.send('cans', 'state') || EMPTY);
    return flat.on((type, data) => { if (type === 'cans') setS(data); });
  }, [flat]);

  const n = total;
  const step = (dir) => { const h = now.current.held; flat.send('cans', 'pick', h == null ? (dir > 0 ? 0 : n - 1) : (h + dir + n) % n); };
  const stepRef = useRef(step); stepRef.current = step;
  useEffect(() => {
    const key = (e) => { if (e.key === 'ArrowLeft') stepRef.current(-1); else if (e.key === 'ArrowRight') stepRef.current(1); else return; e.preventDefault(); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  const cert = s.held == null ? null : shelf[s.held];
  const isOpen = cert && s.opened.includes(s.held);
  const issuer = cert?.issuer?.split(',')[0];
  return (
    <Card title="Cans" close={close}>
      <div className={styles.score}>
        <p><b className="display">{s.opened.length}</b> of {total} opened<br /><span>{total - drinks} certificates, {drinks} just Monster</span></p>
        <div>
          <button type="button" className={styles.step} onClick={() => step(-1)} aria-label="Previous can"><Icon name="back" size={18} /></button>
          <button type="button" className={styles.step} onClick={() => step(1)} aria-label="Next can"><Icon name="next" size={18} /></button>
        </div>
      </div>

      <div className={styles.held} aria-live="polite">
        {cert ? (
          <>
            <h3>{cert.name}</h3>
            {issuer && <p className={styles.issuer}>{issuer}</p>}
            <p className={styles.state}>{cert.monster ? (isOpen ? 'Opened. Renewed daily.' : 'No exam needed for this one.') : isOpen ? 'Completed. This can is open.' : 'Completed.'}</p>
          </>
        ) : <p>I drink a lot of Monster and keep the cans. On this shelf, every certificate is a can. Take one, turn it round to read it, or crack it open.</p>}
      </div>
      {cert && (
        <div className={styles.acts}>
          <button type="button" className="btn btn-primary" disabled={!!isOpen} onClick={() => flat.send('cans', 'open')}>{isOpen ? 'Opened' : 'Crack it open'}</button>
          <button type="button" className="btn" onClick={() => flat.send('cans', 'turn')}>{s.back ? 'See the front' : 'Read the back'}</button>
          <button type="button" className="btn" onClick={() => flat.send('cans', 'back')}>Put it down</button>
        </div>
      )}

      <ul className={styles.list} aria-label="Everything on the shelf">
        {shelf.map((c, i) => (
          <li key={c.name}>
            <button type="button" aria-pressed={s.held === i} onClick={() => flat.send('cans', 'pick', i)}>
              <span>{c.name}</span><small>{s.opened.includes(i) ? 'Opened' : 'Closed'}</small>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.hint}>Drag a can to turn it. Press its lid to open it. The arrow keys go through all {n}.</p>
    </Card>
  );
}
