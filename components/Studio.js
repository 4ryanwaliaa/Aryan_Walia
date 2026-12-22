import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Orbit from './Orbit';
import Icon from './Icons';
import SectionHead from './SectionHead';
import Sheet from './Sheet';
import { byId } from './shared';
import styles from '../styles/Studio.module.css';

export const skills = [
  {
    title: 'Security',
    label: 'Experience',
    href: '/#journey',
    tools: [['Splunk', 'splunk'], ['Fortinet', 'fortinet'], ['AWS', 'amazonwebservices']],
  },
  {
    title: 'Web',
    label: 'BugSnaps',
    href: byId('bugsnaps').live,
    tools: [['Next.js', 'nextdotjs'], ['TypeScript', 'typescript'], ['Flask', 'flask']],
  },
  {
    title: 'Mobile',
    label: 'Google Play apps',
    href: '/#apps',
    tools: [['Android', 'android'], ['Kotlin', 'kotlin'], ['Firebase', 'firebase']],
  },
  {
    title: 'Machine learning',
    label: 'Rakshak',
    href: byId('rakshak').live,
    tools: [['PyTorch', 'pytorch'], ['ONNX', 'onnx'], ['scikit-learn', 'scikitlearn']],
  },
];

/* The open panel turns to bone paper and its contents scale up; the strip itself never changes size. */
export function Skills() {
  const [active, setActive] = useState(0);
  const { basePath } = useRouter();
  return (
    <Sheet id="skills" tone="ink" wrap={false} className={styles.page}>
      <div className={styles.globe} aria-hidden="true"><Orbit active={active} /></div>
      <div className={`wrap ${styles.front}`}>
        <SectionHead title="My toolkit" />
        <div className={styles.strip} data-rise="">
          {skills.map(({ title, label, href, tools }, i) => (
            <div key={title} className={`panel ${styles.frame} ${active === i ? 'tone-bone' : 'tone-ink'}`} data-active={active === i}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
              <div className="panel-ink" />
              <div className="panel-art"><div className="halftone" /></div>
              <h3 className="display">{title}</h3>
              <ul>
                {tools.map(([name, slug]) => (
                  <li key={name}>
                    <i aria-hidden="true" style={{ maskImage: `url(${basePath}/tools/${slug}.svg)` }} />
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
              <Link href={href} {...(href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {label} <Icon name="arrow" size={14} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
