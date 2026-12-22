import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Card from './Card';
import Icon from '../Icons';
import { skills } from '../Studio';
import styles from '../../styles/Globe.module.css';

export default function Globe({ flat, close }) {
  const { basePath } = useRouter();
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  useEffect(() => {
    setActive(flat.send('globe', 'state') || 0);
    return flat.on((type, data) => { if (type === 'skill') setActive(data); });
  }, [flat]);
  useEffect(() => {
    const key = (e) => {
      const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!dir) return;
      const next = flat.send('globe', 'step', dir);
      if (tabs.current.includes(document.activeElement)) tabs.current[next]?.focus();
      e.preventDefault();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [flat]);

  const { title, label, href, tools } = skills[active];
  const away = href.startsWith('https');
  return (
    <Card title={title} close={close}>
      <div className={styles.skills} role="group" aria-label="Skills">
        {skills.map((s, i) => (
          <button key={s.title} type="button" ref={(el) => { tabs.current[i] = el; }} aria-pressed={i === active} onClick={() => flat.send('globe', 'pick', i)}>{s.title}</button>
        ))}
      </div>
      <ul className={styles.tools} aria-live="polite" aria-label={`Tools for ${title}`}>
        {tools.map(([name, slug]) => (
          <li key={name}><i aria-hidden="true" style={{ maskImage: `url(${basePath}/tools/${slug}.svg)`, WebkitMaskImage: `url(${basePath}/tools/${slug}.svg)` }} /><span>{name}</span></li>
        ))}
      </ul>
      {away ? <a className={`btn btn-primary ${styles.proof}`} href={href} target="_blank" rel="noopener noreferrer">{label} <Icon name="arrow" size={15} /></a>
        : <button type="button" className={`btn btn-primary ${styles.proof}`} onClick={() => flat.go(href.endsWith('#apps') ? 'phone' : 'bag')}>{label} <Icon name="next" size={16} /></button>}
      <p className={styles.hint}>Press a craft to bring it down, or use the arrow keys.</p>
    </Card>
  );
}
