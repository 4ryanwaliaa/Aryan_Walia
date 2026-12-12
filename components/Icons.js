import Image from 'next/image';
import pinterest from '../public/brand/pinterest.png';
import { GithubIcon } from './shared';

const paths = {
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.4-5.4h.01',
  linkedin: 'M3.7 9h3v12h-3zM5.2 3a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM10.6 9h3.2v1.7c1-1.3 2-1.9 3.5-1.9 3 0 3.8 2 3.8 5V21h-3.3v-6.5c0-1.7-.5-2.6-1.9-2.6s-2.1 1.1-2.1 2.6V21h-3.2z',
  spotify: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM7.5 9.8c3-.9 6.4-.6 9 .9M8.3 12.6c2.4-.7 4.9-.4 6.9.8M9.1 15.2c1.7-.5 3.4-.3 4.8.6',
  youtube: 'M2 12q0-5 2-6t16 0q2 1 2 6t-2 6q-8 1-16 0-2-1-2-6ZM10 9v6l5-3z',
  mail: 'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM3 6l9 7 9-7',
  menu: 'M3 8h18M3 16h18',
  close: 'm5 5 14 14M5 19 19 5',
  down: 'M12 3v18m-7-7 7 7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  next: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  arrow: 'M5 19 19 5M6 5h13v13',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  terminal: 'M4 5l7 7-7 7M12 19h9',
  lens: 'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4M3 12h18',
  location: 'M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  plus: 'M4 12h16M12 4v16',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  check: 'm3 12 6 6L21 6',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 7v4',
  file: 'M5 2h9l5 5v15H5zM13 3v5h5M9 12h6M9 16h4',
};

export default function Icon({ name, size = 20 }) {
  if (name === 'pinterest') return <Image src={pinterest} alt="" width={size} height={size} />;
  if (name === 'github') return <GithubIcon className="github-icon" />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}
      strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
