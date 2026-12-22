import { useState } from 'react';
import { videoUrl } from './shared';
import { socials } from './portfolioData';
import Icon from './Icons';
import SectionHead from './SectionHead';
import Sheet from './Sheet';
import social from './social.json';
import styles from '../styles/Videos.module.css';

const PlayMark = () => (
  <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M3 1v16l13-8z" /></svg>
);

/* YouTube only keeps the large cover for some uploads. When it is missing it answers with a
   120px placeholder instead of an error, so check the size as well. */
function Cover({ id, large }) {
  const [size, setSize] = useState(large ? 'maxresdefault' : 'hqdefault');
  const [failed, setFailed] = useState(false);
  const fallback = () => (size === 'hqdefault' ? setFailed(true) : setSize('hqdefault'));
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`https://i.ytimg.com/vi/${id}/${size}.jpg`} alt="" loading="lazy" onError={fallback}
      onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) fallback(); }} />
  );
}

export default function Videos({ limit = 4 }) {
  const [more, setMore] = useState(false);
  const videos = social.youtube?.videos || [];
  const unique = videos.filter((v, i) => videos.findIndex((item) => item.title.toLowerCase() === v.title.toLowerCase()) === i);
  if (!unique.length) return null;
  return (
    <Sheet id="videos" tone="ink">
      <SectionHead title="Videos" align="end">
        <a href={socials.youtube} target="_blank" rel="noopener noreferrer" className="text-link">YouTube <Icon name="arrow" size={16} /></a>
      </SectionHead>
      <div className={styles.reel}>
        {unique.slice(0, more ? undefined : limit).map((v, i) => (
          <a href={videoUrl(v.id)} target="_blank" rel="noopener noreferrer" key={v.id} className={i ? styles.clip : styles.lead}>
            <span className={styles.cover}>
              <Cover id={v.id} large={!i} />
              <span className={styles.play}><PlayMark /></span>
            </span>
            <span className={styles.label}>
              <strong>{v.title}</strong>
              <time className="mono">{v.published}</time>
            </span>
          </a>
        ))}
      </div>
      {unique.length > limit && <button className="btn btn-ghost mt-10" onClick={() => setMore(!more)} aria-expanded={more}>
        {more ? 'Show fewer videos' : 'All videos'} <Icon name={more ? 'up' : 'down'} size={16} />
      </button>}
    </Sheet>
  );
}
