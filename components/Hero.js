import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import CityMotion from './CityMotion';
import { useMotionSettings } from './Motion';
import { profile, now } from './portfolioData';
import Icon from './Icons';
import { SocialLinks } from './SiteFrame';
import skyline from '../public/rooftop.webp';
import figure from '../public/rooftop-figure.webp';

function LocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata',
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="location mono">
      <Icon name="location" size={16} /> Hyderabad, IN
      <span className="clock">{time} IST</span>
    </div>
  );
}

const lines = ['and break software.', 'security tools.', 'Android apps.', 'web platforms.', 'ML models.'];

function TypeLine() {
  const ref = useRef(null);
  const active = useInView(ref);
  const { enabled } = useMotionSettings();
  const [text, setText] = useState(lines[0]);
  useEffect(() => {
    if (!enabled || !active) return;
    let id;
    let index = 0;
    let count = lines[0].length;
    let removing = true;
    const step = () => {
      const line = lines[index];
      count += removing ? -1 : 1;
      setText(line.slice(0, count));
      let wait = removing ? 34 : 76;
      if (count === 0) {
        removing = false;
        index = (index + 1) % lines.length;
        wait = 180;
      } else if (count === line.length) {
        removing = true;
        wait = index ? 2100 : 4200;
      }
      id = setTimeout(step, wait);
    };
    setText(lines[0]);
    id = setTimeout(step, 3400);
    return () => clearTimeout(id);
  }, [enabled, active]);
  const current = enabled ? text : lines[0];
  return (
    <p className="slogan" ref={ref}>
      <span className="sr-only">I build and break software. I make security tools, Android apps, web platforms and ML models.</span>
      <span aria-hidden="true">I build {current.startsWith('and ')
        ? <>{current.slice(0, 4)}<em>{current.slice(4, 9)}</em>{current.slice(9)}</>
        : <em>{current}</em>}{enabled && <i className="type-caret" />}</span>
    </p>
  );
}

/* The name is printed between two layers of the same artwork: the city and red sun behind it,
   the seated figure in front. Both layers and the lettering are sized from one unit (--u in
   globals.css), so his head crosses the same letter at every width. */
export default function Hero() {
  return (
    <section id="top" className="hero tone-ink" data-xray="identity">
      <div className="scene scene-back" aria-hidden="true">
        <Image src={skyline} alt="" priority fetchPriority="high" />
        <CityMotion />
      </div>
      <h1 className="display hero-name">{profile.name}<span>.</span></h1>
      <div className="scene scene-front" aria-hidden="true">
        <Image src={figure} alt="" priority />
      </div>
      <div className="hero-copy">
        <TypeLine />
        <p className="current">{now.role} at <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">{now.org}</a>, building <a href={profile.bugsnaps} target="_blank" rel="noopener noreferrer">BugSnaps</a>.</p>
        <div className="hero-actions">
          <a href="#work" className="btn btn-primary">View work <Icon name="down" size={17} /></a>
          <a href="./Aryan_Walia.pdf" download="Aryan_Walia_Resume.pdf" className="btn btn-ghost">Resume <Icon name="download" size={18} /></a>
        </div>
        <div className="hero-floor">
          <SocialLinks />
          <LocalTime />
        </div>
      </div>
    </section>
  );
}
