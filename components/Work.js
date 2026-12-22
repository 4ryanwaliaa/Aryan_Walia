import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { projects } from './portfolioData';
import { byId, LOGOS, SHOTS, videoUrl } from './shared';
import Icon from './Icons';
import SectionHead from './SectionHead';
import Sheet from './Sheet';
import ProjectModal, { PlayGlyph } from './ProjectModal';
import styles from '../styles/Work.module.css';

/* `crop` is the part of the screenshot a panel shows: [x, y, width, height] in image pixels. */
const featured = [
  { id: 'bugsnaps', tone: 'red', crop: [0, 0, 1200, 750], description: 'The platform I am building to bring security testing, reporting and fixes into one place.' },
  { id: 'myrecon', tone: 'bone', crop: [0, 0, 760, 850], description: 'Explore your digital footprint on myosintapp.com or use MyRecon on Android.' },
  { id: 'mypentest', tone: 'ink', crop: [612, 160, 560, 560], description: 'Automated security testing with evidence and a fix for each finding.' },
];

/* Everything else, except Wake Me, which has its own spread in the Android section below. */
const index = projects.filter(({ id }) => id !== 'wakeme' && !featured.some((f) => f.id === id));
const CROPS = {
  endpointradar: [24, 60, 590, 690],
  phishlens: [10, 90, 700, 660],
  personal: [24, 70, 590, 680],
  rakshak: [290, 40, 640, 700],
};
/* The index shows its picture panel from this width up. Matches Work.module.css. */
const WIDE = '(min-width: 1101px)';

function Shot({ id, crop: [x, y, w, h] }) {
  const { src } = SHOTS[id][0];
  return (
    <span className={styles.shot} style={{ aspectRatio: `${w}/${h}` }}>
      <Image src={src} alt="" sizes="1200px"
        style={{ width: `${(src.width / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </span>
  );
}

function Feature({ id, tone, crop, description, onSelect }) {
  const project = byId(id);
  return (
    <button className={`panel tone-${tone} ${styles.feature} ${styles[id]}`} onClick={() => onSelect(project)}
      aria-label={`Open ${project.name} details`} data-xray={project.name}>
      <span className={`ink-in ${styles.art}`}>
        <span className="panel-ink" />
        <span className="panel-art">
          <span className="halftone" />
          <Shot id={id} crop={crop} />
        </span>
      </span>
      <span className={`caption-box tone-bone ${styles.caption}`}>
        <span className={styles.title}>
          <Image src={LOGOS[id]} alt="" width={64} height={64} data-mark={id} />
          <span className="display">{project.name}</span>
          <Icon name="arrow" size={26} />
        </span>
        <span>{description}</span>
      </span>
    </button>
  );
}

function ProjectIndex({ onSelect }) {
  /* One row is always lit beside the picture panel. Narrow screens only light the row in use. */
  const [lit, setLit] = useState(null);
  useEffect(() => {
    const wide = window.matchMedia(WIDE);
    const reset = () => setLit(wide.matches ? index[0].id : null);
    reset();
    wide.addEventListener('change', reset);
    return () => wide.removeEventListener('change', reset);
  }, []);
  const leave = () => { if (!window.matchMedia(WIDE).matches) setLit(null); };

  return (
    <div className={styles.index}>
      <ul>
        {index.map((project) => (
          <li key={project.id} className={`${styles.row} ${lit === project.id ? 'tone-bone' : ''}`} data-xray={project.name}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setLit(project.id); }} onPointerLeave={leave}
            onFocus={(e) => { if (e.target.matches(':focus-visible')) setLit(project.id); }} onBlur={leave}>
            <Image src={LOGOS[project.id]} alt="" width={52} height={52} />
            <button onClick={() => onSelect(project)} aria-label={`Open ${project.name} details`}>
              <span className="display">{project.name}</span>
              <span>{project.tagline}</span>
            </button>
            <div className={styles.links}>
              {project.video && <a className="text-link" href={videoUrl(project.video.id)} target="_blank" rel="noopener noreferrer"><PlayGlyph /> Video</a>}
              {project.github && <a className="text-link" href={project.github} target="_blank" rel="noopener noreferrer"><Icon name="github" /> Code</a>}
              {project.live && <a className="text-link" href={project.live} target="_blank" rel="noopener noreferrer">Visit <Icon name="arrow" size={15} /></a>}
            </div>
          </li>
        ))}
      </ul>
      <div className={`panel tone-red ${styles.preview}`} aria-hidden="true" onClick={() => onSelect(byId(lit))}>
        <span className="panel-ink" />
        <span className="panel-art">
          <span className="halftone" />
          {index.map(({ id }) => (
            <span key={id} className={styles.slide} data-on={lit === id}>
              {SHOTS[id] ? <Shot id={id} crop={CROPS[id]} /> : <Image className={styles.emblem} src={LOGOS[id]} alt="" width={260} height={260} />}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

export default function Work() {
  const [active, setActive] = useState(null);

  return (
    <Sheet id="work" tone="ink">
      <SectionHead title="Selected work" />
      <div className={styles.page}>
        {featured.map((item) => <Feature key={item.id} {...item} onSelect={setActive} />)}
      </div>
      <ProjectIndex onSelect={setActive} />
      <AnimatePresence>{active && <ProjectModal key={active.id} project={active} onClose={() => setActive(null)} />}</AnimatePresence>
    </Sheet>
  );
}
