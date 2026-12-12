import { useState } from 'react';
import { videoUrl } from './shared';
import { socials } from './portfolioData';
import Icon from './Icons';
import SectionHead from './SectionHead';
import social from './social.json';

export default function Videos({ limit = 3 }) {
  const [more, setMore] = useState(false);
  const videos = social.youtube?.videos || [];
  const unique = videos.filter((v, i) => videos.findIndex((item) => item.title.toLowerCase() === v.title.toLowerCase()) === i);
  if (!unique.length) return null;
  return (
    <section id="videos" className="site-section">
      <SectionHead title="Videos">
        <a href={socials.youtube} target="_blank" rel="noopener noreferrer" className="text-link">YouTube <Icon name="arrow" size={16} /></a>
      </SectionHead>
      <div className="videos" data-rise="">
        {unique.slice(0, more ? undefined : limit).map((v) => (
          <a href={videoUrl(v.id)} target="_blank" rel="noopener noreferrer" key={v.id}>
            <div className="video-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy"
                onError={(e) => { e.currentTarget.hidden = true; }} />
              <span><svg width="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M3 1v16l13-8z" /></svg></span>
            </div>
            <h3>{v.title}</h3>
            <time className="mono">{v.published}</time>
          </a>
        ))}
      </div>
      {unique.length > limit && <button className="btn btn-ghost mt-7" onClick={() => setMore(!more)} aria-expanded={more}>
        {more ? 'Show fewer videos' : 'All videos'} <Icon name={more ? 'up' : 'down'} size={16} />
      </button>}
    </section>
  );
}
