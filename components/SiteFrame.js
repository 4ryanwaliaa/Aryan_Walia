import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { profile, socials } from './portfolioData';
import CommandPalette from './CommandPalette';
import { ScrollProgress, useActiveSection } from './fx';
import Xray from './Xray';
import { MusicButton } from './Soundtrack';
import Icon from './Icons';
import logo from '../public/aw.svg';

const HOME = ['top', 'work', 'apps', 'skills', 'journey', 'videos', 'journal', 'contact'];
const ABOUT = ['about', 'photos', 'music', 'path', 'skills', 'videos', 'code'];
const RESUME = ['resume'];
const navigation = [
  ['top', 'The flat', '/'],
  ['work', 'Work', '/'],
  ['apps', 'Apps', '/'],
  ['skills', 'Skills', '/'],
  ['journey', 'Experience', '/'],
  ['about', 'About', '/about'],
  ['photos', 'Gallery', '/about'],
];

/* On the home page the way back into the 3D flat is a view change, not a new page. */
const enter = (onFlat) => (onFlat ? (e) => { e.preventDefault(); onFlat(); } : undefined);

function Wordmark({ onFlat }) {
  return (
    <Link className="wordmark" href="/" aria-label="Aryan Walia, home" onClick={enter(onFlat)}>
      <Image src={logo} alt="" width={63} height={30} priority />
    </Link>
  );
}

function Navigation({ onCommand, onLens, lens, onFlat }) {
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const active = useActiveSection(pathname === '/' ? HOME : pathname === '/about' ? ABOUT : RESUME);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [open]);

  const go = (action) => {
    if (open) trigger.current?.focus();
    setOpen(false);
    action();
  };
  const currentId = pathname === '/about'
    ? (['photos', 'skills'].includes(active) ? active : 'about')
    : ({ videos: 'work', journal: 'photos' }[active] || active);
  const items = navigation.map(([id, label, route]) => {
    const current = currentId === id;
    const props = { className: 'nav-item', 'aria-current': current ? 'location' : undefined, onClick: () => setOpen(false) };
    if (id === 'top') return <Link key={id} href="/" {...props} aria-current={undefined} onClick={onFlat ? enter(onFlat) : props.onClick}>{label}</Link>;
    return route === pathname || (pathname === '/about' && id === 'skills')
      ? <a key={id} href={`#${id}`} {...props}>{label}</a>
      : <Link key={id} href={id === 'top' || id === 'about' ? route : `${route}#${id}`} {...props}>{label}</Link>;
  });

  return (
    <header className={`navbar tone-ink ${solid || open || pathname !== '/' ? 'is-solid' : ''}`}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="wrap nav-row">
        <div onClick={() => setOpen(false)}><Wordmark onFlat={onFlat} /></div>
        <nav className="nav-wide" aria-label="Main">{items}</nav>
        <div className="nav-actions">
          <MusicButton />
          <button className="nav-tool nav-scan" onClick={onLens} aria-pressed={lens} title="X-ray this page (X)" aria-label="X-ray this page">
            <Icon name="lens" />
          </button>
          <button className="nav-tool" onClick={() => go(onCommand)} title="Command menu (Ctrl K)" aria-label="Open command menu">
            <Icon name="terminal" />
          </button>
          <Link className="btn btn-ghost nav-talk" href="/#contact" onClick={() => setOpen(false)}>Let&apos;s talk <Icon name="arrow" size={16} /></Link>
          <button className="nav-tool nav-menu" ref={trigger} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} size={23} /></button>
        </div>
      </div>
      {open && <nav className="nav-mobile wrap" aria-label="Main">
        {items}
        <Link href="/resume" className="nav-item" onClick={() => setOpen(false)}>Resume</Link>
        <button className="nav-item" onClick={() => go(onLens)} aria-pressed={lens}>X-ray <Icon name="lens" /></button>
      </nav>}
    </header>
  );
}

export function SocialLinks() {
  return (
    <div className="socials">
      {[
        ['github', 'GitHub', profile.github],
        ['linkedin', 'LinkedIn', profile.linkedin],
        ['instagram', 'Instagram', socials.instagram],
        ['mail', 'Email', `mailto:${profile.email}`],
      ].map(([icon, label, href]) =>
        <a key={icon} href={href} aria-label={label} title={label} target="_blank" rel="noopener noreferrer">
          <Icon name={icon} size={21} />
        </a>
      )}
    </div>
  );
}

function Footer({ onFlat }) {
  return (
    <footer className="site-footer tone-ink" data-xray="footer">
      <div className="wrap">
      <div className="footer-top">
        <Wordmark onFlat={onFlat} />
        <div className="footer-links">
          <Link href="/about">About me</Link>
          <Link href="/about#photos">Photos</Link>
          <Link href="/resume">Resume</Link>
          <a href={profile.playDeveloper} target="_blank" rel="noopener noreferrer">Google Play</a>
          <a href={profile.bugsnaps} target="_blank" rel="noopener noreferrer">BugSnaps</a>
          <a href={profile.myosint} target="_blank" rel="noopener">MyOSINT username search</a>
        </div>
        <button className="icon-button" onClick={() => window.scrollTo({ top: 0 })} aria-label="Back to top"><Icon name="up" /></button>
      </div>
      <div className="footer-legal">
        <span>© {new Date().getFullYear()} Aryan Walia</span>
        <p>This is a personal site. The projects and views here are my own and are not affiliated with or endorsed by my employer.</p>
      </div>
      </div>
    </footer>
  );
}

export default function SiteFrame({ children, onFlat, asleep }) {
  const [commands, setCommands] = useState(false);
  const [lens, setLens] = useState(false);
  const toggleLens = useCallback(() => setLens((value) => !value), []);
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <ScrollProgress />
      {/* Keyboard shortcuts stay off while the flat covers the page. */}
      {!asleep && <Xray open={lens} setOpen={setLens} />}
      {!asleep && <CommandPalette open={commands} setOpen={setCommands} onXray={toggleLens} />}
      <Navigation onCommand={() => setCommands(true)} onLens={toggleLens} lens={lens} onFlat={onFlat} />
      <main id="main">{children}</main>
      <Footer onFlat={onFlat} />
    </>
  );
}
