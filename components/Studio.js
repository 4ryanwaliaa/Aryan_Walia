import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Orbit from './Orbit';
import Icon from './Icons';
import SectionHead from './SectionHead';
import { byId } from './shared';
import styles from '../styles/Studio.module.css';

const skills = [
  {
    title: 'Security',
    label: 'Experience',
    href: '/#journey',
    tools: [['Splunk', 'splunk', '#a4d75d'], ['Fortinet', 'fortinet', '#ff534e'], ['AWS', 'amazonwebservices', '#ffb55e']],
  },
  {
    title: 'Web',
    label: 'BugSnaps',
    href: byId('bugsnaps').live,
    tools: [['Next.js', 'nextdotjs', '#ffffff'], ['TypeScript', 'typescript', '#5ba5ff'], ['Flask', 'flask', '#f6f6f6']],
  },
  {
    title: 'Mobile',
    label: 'Google Play apps',
    href: '/#apps',
    tools: [['Android', 'android', '#45dc8e'], ['Kotlin', 'kotlin', '#af8cff'], ['Firebase', 'firebase', '#ffad43']],
  },
  {
    title: 'Machine learning',
    label: 'Rakshak',
    href: byId('rakshak').live,
    tools: [['PyTorch', 'pytorch', '#ff6747'], ['ONNX', 'onnx', '#f3f3f3'], ['scikit-learn', 'scikitlearn', '#ffb45e']],
  },
];

export function Skills() {
  const [active, setActive] = useState(0);
  const { basePath } = useRouter();
  return (
    <section id="skills" className="site-section">
      <SectionHead title="My toolkit" />
      <div className={styles.toolkit} data-rise="">
        <div className={styles.globe} aria-hidden="true">
          <Orbit active={active} />
          <div className="mono">0{active + 1} / 0{skills.length}</div>
          <span className="mono">{skills[active].title}</span>
        </div>
        <div className={styles.skills}>
          {skills.map(({ title, label, href, tools }, i) => (
            <div className={styles.group} key={title} data-active={active === i}
              onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <h3>{title}</h3>
              <ul>
                {tools.map(([name, slug, color]) => (
                  <li key={name}>
                    <span aria-hidden="true" style={{ backgroundColor: color, maskImage: `url(${basePath}/tools/${slug}.svg)` }} />
                    {name}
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
    </section>
  );
}
