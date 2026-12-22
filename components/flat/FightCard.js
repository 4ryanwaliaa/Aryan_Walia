import { useEffect, useState } from 'react';
import Card from './Card';
import Icon from '../Icons';
import { experience, education } from '../portfolioData';
import styles from '../../styles/FightCard.module.css';

/* Oldest job first: every few punches wins a round and opens the next one. */
const rounds = [...experience].reverse();
const PER_ROUND = 3;

export default function FightCard({ flat, close }) {
  const [hits, setHits] = useState(0);
  const [all, setAll] = useState(false);
  useEffect(() => flat.on((type) => { if (type === 'punch') setHits((n) => n + 1); }), [flat]);
  useEffect(() => {
    const key = (e) => { if (e.key === 'ArrowLeft') flat.send('bag', 'punch', -1); else if (e.key === 'ArrowRight') flat.send('bag', 'punch', 1); else return; e.preventDefault(); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [flat]);

  const open = all ? rounds.length : Math.min(rounds.length, 1 + Math.floor(hits / PER_ROUND));
  const current = rounds[open - 1];
  return (
    <Card title={all ? 'All rounds' : `Round ${open}`} close={close}>
      <div className={styles.score}>
        <p><b className="display">{hits}</b> {hits === 1 ? 'punch' : 'punches'}</p>
        <div>
          <button type="button" className="btn btn-primary" onClick={() => flat.send('bag', 'punch', -1)}>Left</button>
          <button type="button" className="btn btn-primary" onClick={() => flat.send('bag', 'punch', 1)}>Right</button>
        </div>
      </div>
      <ol className={styles.rounds} aria-live="polite">
        {(all ? rounds.map((r, i) => [r, i + 1]).reverse() : [[current, open]]).map(([job, n]) => (
          <li key={job.org}>
            <i className="display" aria-hidden="true">{n}</i>
            <div>
              <h3>{job.role}</h3><p className={styles.org}>{job.org}</p><p className={`mono ${styles.when}`}>{job.period}</p>
              {job.points.length > 0 && <ul>{job.points.map((p) => <li key={p}>{p}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol>
      {all && <div className={styles.school}><h3>Education</h3>{education.map((e) => <p key={e.name}><b>{e.name}</b><br />{e.org}, {e.period}</p>)}</div>}
      <button type="button" className={styles.skip} onClick={() => setAll(!all)}>{all ? 'Back to the fight' : 'Show all rounds'} <Icon name={all ? 'up' : 'down'} size={15} /></button>
      {!all && <p className={styles.hint}>{open < rounds.length ? 'Three punches win the round. Click the bag, or use the arrow keys.' : 'Final round. This is where I work now.'}</p>}
    </Card>
  );
}
