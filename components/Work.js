import Image from 'next/image';
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { projects } from './portfolioData';
import { byId, LOGOS, ProjectMark, videoUrl } from './shared';
import Icon from './Icons';
import SectionHead from './SectionHead';
import ProjectModal, { PlayGlyph } from './ProjectModal';
import styles from '../styles/Work.module.css';

const featured = [
  ['bugsnaps', 'Security platform', 'The company I founded to bring security testing, reporting and fixes into one place.'],
  ['myrecon', 'Digital privacy', 'Explore your digital footprint on myosintapp.com or use MyRecon on Android.'],
  ['mypentest', 'Web & API security', 'Automated security testing with evidence and a fix for each finding.'],
];
const allWork = [
  ...featured.map(([id]) => byId(id)),
  ...projects.filter((p) => !featured.some(([id]) => id === p.id)),
];

function ProjectList({ onSelect }) {
  return (
    <ul>
      {allWork.map((project) => (
        <li key={project.id} className={styles.row}>
          <button onClick={() => onSelect(project)} aria-label={`Open ${project.name} details`}>
            <ProjectMark project={project} size={44} rounded="rounded-lg" />
            <span className={styles.name}>{project.name}<small>{project.tagline}</small></span>
          </button>
          <div className={styles.links}>
            {project.video && <a className="text-link" href={videoUrl(project.video.id)} target="_blank" rel="noopener noreferrer"><PlayGlyph /> Video</a>}
            {project.github && <a className="text-link" href={project.github} target="_blank" rel="noopener noreferrer"><Icon name="github" /> Code</a>}
            {project.live && <a className="text-link" href={project.live} target="_blank" rel="noopener noreferrer">Visit <Icon name="arrow" size={15} /></a>}
          </div>
          <Icon name="next" />
        </li>
      ))}
    </ul>
  );
}

export default function Work() {
  const [active, setActive] = useState(null);
  const [all, setAll] = useState(false);

  return (
    <section id="work" className="site-section">
      <SectionHead title={all ? 'All projects' : 'Selected work'}>
        <button className={styles.switch} onClick={() => setAll(!all)} aria-controls="project-view" aria-expanded={all}>
          {all ? 'Featured only' : <>View all <span>projects</span></>}
          <Icon name={all ? 'grid' : 'next'} size={17} />
        </button>
      </SectionHead>
      <div id="project-view">
        {all ? <ProjectList onSelect={setActive} /> : (
          <div className={styles.cards}>
            {featured.map(([id, kind, description]) => {
              const project = byId(id);
              return (
                <button key={id} className={styles.card} onClick={() => setActive(project)}
                  aria-label={`Open ${project.name} details`} data-xray={project.name}>
                  <span className={styles.art} data-project={id}>
                    <span className={styles.rings} aria-hidden="true" />
                    <Image src={LOGOS[id]} alt={`${project.name} logo`} width={110} height={110} />
                  </span>
                  <span className={styles.caption}>
                    <span className="mono">{kind}</span>
                    <span className={styles.projectTitle}>{project.name} <Icon name="arrow" size={22} /></span>
                    <span>{description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <AnimatePresence>{active && <ProjectModal project={active} onClose={() => setActive(null)} />}</AnimatePresence>
    </section>
  );
}
