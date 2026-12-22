import { useEffect, useState } from 'react';
import Card from './Card';
import Icon from '../Icons';
import PinPhoto from '../PinPhoto';
import { socials } from '../portfolioData';
import styles from '../../styles/Fridge.module.css';

const day = (d) => { const t = new Date(`${d}T00:00:00Z`); return d && !Number.isNaN(+t) ? t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''; };

export default function Fridge({ flat, close }) {
  const [s, setS] = useState({ held: -1, open: false, total: 0, pin: null });
  useEffect(() => {
    setS(flat.send('fridge', 'state') || {});
    return flat.on((type, data) => { if (type === 'fridge') setS(data); });
  }, [flat]);
  useEffect(() => {
    const key = (e) => { const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (dir) { flat.send('fridge', 'step', dir); e.preventDefault(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [flat]);

  const { pin, held, total, open } = s;
  return (
    <Card title="Fridge" close={close}>
      <div className={styles.top}>
        <p>{pin ? <><b className="display">{held + 1}</b> of {total}</> : <><b className="display">{total}</b> photos</>}</p>
        <div>
          <button type="button" className={styles.step} onClick={() => flat.send('fridge', 'step', -1)} aria-label="Previous photo"><Icon name="back" size={18} /></button>
          <button type="button" className={styles.step} onClick={() => flat.send('fridge', 'step', 1)} aria-label="Next photo"><Icon name="next" size={18} /></button>
        </div>
      </div>
      <div className={styles.photo} aria-live="polite">
        {pin ? (
          <>
            {!pin.local && <span className={styles.flatPhoto}><PinPhoto pin={pin} eager /></span>}
            <h3>{pin.title || 'Untitled'}</h3>
            <p>{day(pin.date)}</p>
            {pin.alt && <p className="sr-only">{pin.alt}</p>}
          </>
        ) : <p className={styles.intro}>{open ? 'Eggs, leftovers and far too much Monster.' : 'My own photos, straight off my Pinterest. Take one down.'}</p>}
      </div>
      <div className={styles.acts}>
        {pin
          ? <button type="button" className="btn btn-primary" onClick={() => flat.send('fridge', 'back')}>Put it back</button>
          : <button type="button" className="btn btn-primary" onClick={() => flat.send('fridge', 'step', 1)}>Take one down</button>}
        <button type="button" className="btn" aria-pressed={!!open} onClick={() => flat.send('fridge', 'door')}>{open ? 'Close the door' : 'Open the door'}</button>
      </div>
      <a className={styles.all} href={socials.pinterest} target="_blank" rel="noopener noreferrer">All my photos on Pinterest <Icon name="arrow" size={15} /></a>
      <p className={styles.hint}>Press a photo to take it down, or the handle to open the door. The arrow keys go through the photos.</p>
    </Card>
  );
}
