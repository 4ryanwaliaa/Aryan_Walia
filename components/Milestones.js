import { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import { apps, projects } from './portfolioData';
import { useMotionSettings } from './Motion';

const store = apps.find((app) => app.id === 'myrecon');
const milestones = [
  [store.downloads, 'MyRecon downloads', store.url, '+'],
  [store.reviews, 'Google Play reviews', store.url],
  [apps.length, 'Android apps', '#apps'],
  [projects.length, 'Projects', '#work'],
];

function Count({ value, play }) {
  const ref = useRef(null);
  const counted = useRef(false);
  const formatted = value.toLocaleString('en-US');

  useEffect(() => {
    const el = ref.current;
    if (!play || counted.current) return;
    counted.current = true;
    let handle;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1400));
      el.textContent = Math.round(value * (1 - (1 - t) ** 3)).toLocaleString('en-US');
      if (t < 1) handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(handle);
      el.textContent = formatted;
    };
  }, [value, play, formatted]);

  return <span ref={ref}>{formatted}</span>;
}

export default function Milestones() {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: .5 });
  const { enabled } = useMotionSettings();
  return (
    <section className="milestones" ref={ref} aria-label="Portfolio numbers">
      <div className="wrap">
        {milestones.map(([value, title, url, suffix]) => (
          <a href={url} key={title} aria-label={`${value.toLocaleString('en-US')}${suffix || ''} ${title}`}
            {...(url.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            <strong className="display"><Count value={value} play={seen && enabled} />{suffix && <b>{suffix}</b>}</strong>
            <span className="mono">{title}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
