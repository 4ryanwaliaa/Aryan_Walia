import Image from 'next/image';
import Link from 'next/link';
import SectionHead from './SectionHead';
import Sheet from './Sheet';
import Icon from './Icons';
import { apps, now } from './portfolioData';
import city from '../public/rooftop.webp';

const app = apps.find((a) => a.id === 'myrecon');
const chapters = [
  ['2021 to 2024', 'Getting started on the web', 'I studied web development at The NorthCap University. In 2022, I joined Headway as an intern and built responsive components for brand websites.'],
  ['2024 to 2026', 'A change of focus', 'I moved into cybersecurity for my MCA at NMIMS. An internship at Niveshan and a network engineering role at Ogma took me from classroom work to incident response and networking.'],
  ['Today', 'Work and side projects', `I’m an ${now.role.toLowerCase()} at ${now.org}. Outside work I am building BugSnaps and Android apps like MyRecon and Wake Me, a math alarm clock.`],
];

export default function MyPath() {
  return (
    <Sheet id="path" tone="bone">
      <SectionHead title="My path">
        <Link className="text-link" href="/#journey">Experience <Icon name="arrow" size={16} /></Link>
      </SectionHead>
      <div className="path-layout">
        <ol>
          {chapters.map(([when, title, text]) => (
            <li key={when} data-rise="">
              <span className="mono">{when}</span>
              <h3>{title}</h3>
              <p className="lede">{text}</p>
            </li>
          ))}
        </ol>
        <a href={app.url} className="path-art" target="_blank" rel="noopener noreferrer" data-rise="">
          <span className="path-frame"><Image alt="" src={city} fill sizes="(max-width: 800px) 100vw, 44vw" /></span>
          <span className="caption-box">
            <strong className="display">{app.downloads.toLocaleString('en-US')}<b>+</b></strong>
            <span>MyRecon downloads on Google Play <Icon name="arrow" size={18} /></span>
          </span>
        </a>
      </div>
    </Sheet>
  );
}
