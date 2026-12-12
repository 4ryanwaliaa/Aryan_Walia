import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useMotionSettings } from '../components/Motion';
import SiteFrame from '../components/SiteFrame';
import Icon from '../components/Icons';
import Videos from '../components/Videos';
import { Skills } from '../components/Studio';
import MyPath from '../components/MyPath';
import SectionHead from '../components/SectionHead';
import PinPhoto from '../components/PinPhoto';
import PinSheet from '../components/PinSheet';
import { profile, socials, personal } from '../components/portfolioData';
import board from '../components/pins.json';
import social from '../components/social.json';

const SITE_URL = 'https://4ryanwaliaa.github.io/Aryan_Walia/about/';

const portraits = [
  ['760967668380308661', 'center 54%'],
  ['760967668380546063', '60% center'],
  ['760967668380546064', 'center center'],
  ['760967668380308660', 'center bottom'],
].map(([id, position]) => ({ pin: board.pins.find((p) => p.id === id), position }))
  .filter(({ pin }) => pin);

function Portrait() {
  const ref = useRef(null);
  const visible = useInView(ref);
  const { enabled } = useMotionSettings();
  const [frame, setFrame] = useState(0);
  const running = enabled && visible && portraits.length > 1;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) setFrame((i) => (i + 1) % portraits.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [running]);
  if (!portraits.length) return null;
  return (
    <a href="#photos" className="portrait" aria-label="Browse my photos" ref={ref} data-running={running}>
      {portraits.map(({ pin, position }, i) => (
        <div className="portrait-frame" key={pin.id} data-current={i === frame} style={{ '--crop': position }}>
          <PinPhoto pin={pin} decorative eager={i === 0} />
        </div>
      ))}
      <div className="portrait-meter" aria-hidden="true">
        {portraits.map(({ pin }, i) => <i key={pin.id} data-current={i === frame} />)}
      </div>
      <span className="mono">Photo gallery <Icon name="down" size={16} /></span>
    </a>
  );
}

function Waveform() {
  const ref = useRef(null);
  const visible = useInView(ref);
  const { enabled } = useMotionSettings();
  return (
    <span ref={ref} aria-hidden="true" className="audio-wave" data-running={enabled && visible}>
      {[5, 8, 12, 18, 10, 16, 25, 12, 15, 8, 5, 10, 15, 8, 18, 21, 16, 12, 7, 4].map((height, i) => (
        <i key={i} style={{ height, animationDelay: `-${i * 0.17}s` }} />
      ))}
    </span>
  );
}

function Listening() {
  const [stamp, setStamp] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) {
        setStamp(Date.now());
        setFailed(false);
      }
    }, 90000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="listening">
      <div>
        <div className="mono platform"><Icon name="spotify" size={24} /> Spotify <Waveform /></div>
        <h2 className="display">On my headphones</h2>
        <p className="lede">{failed ? 'My live player is offline. Find me on Spotify.' : personal.listening}</p>
        <a href={socials.spotify} className="text-link" target="_blank" rel="noopener noreferrer">Spotify profile <Icon name="arrow" size={16} /></a>
      </div>
      {!failed && (
        <a className="record" href={socials.spotify} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${socials.spotifyCard}${stamp ? `?t=${stamp}` : ''}`} alt="My most recent Spotify track"
            loading="lazy" width="480" height="170" onError={() => setFailed(true)} />
        </a>
      )}
    </div>
  );
}

function Repos() {
  const gh = social.github;
  if (!gh) return null;
  return (
    <section id="code" className="site-section">
      <SectionHead title="Public code">
        <a href={socials.github} target="_blank" rel="noopener noreferrer" className="text-link">GitHub <Icon name="arrow" size={16} /></a>
      </SectionHead>
      <ul className="repos">
        {gh.repos.map((r) => (
          <li key={r.name}>
            <a href={r.url} target="_blank" rel="noopener noreferrer">
              <h3>{r.name.replace(/-+/g, ' ')} <Icon name="arrow" size={17} /></h3>
              {r.desc && <p>{r.desc}</p>}
              <div className="mono">{r.lang && <span>{r.lang}</span>}<time>{r.pushed}</time></div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function About() {
  const { query } = useRouter();
  return (
    <SiteFrame>
      <Head>
        <title>About & Gallery · Aryan Walia</title>
        <meta name="description" content="Aryan Walia’s personal gallery, music, videos and open source projects." />
        <meta property="og:title" content="About Aryan Walia" />
        <meta property="og:description" content="Photos, music, videos and code by @4ryanwalia." />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content="https://4ryanwaliaa.github.io/Aryan_Walia/aryan-walia.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href={SITE_URL} />
      </Head>
      <div className="wrap">
        <section id="about" className="bio">
          <div>
            <span className="hero-role mono"><span />@{socials.handle}</span>
            <h1 className="display">Hi, I’m Aryan<span>.</span></h1>
            {personal.bio.map((paragraph) => <p key={paragraph} className="lede">{paragraph}</p>)}
            <div className="profile-links">
              {socials.links.map((s) => (
                <a key={s.id} href={s.href} title={s.name} aria-label={s.name} target="_blank" rel="noopener noreferrer">
                  <Icon name={s.id} size={24} />
                </a>
              ))}
            </div>
          </div>
          <Portrait />
        </section>
        <section id="photos" className="site-section" data-xray="original photos">
          <SectionHead title="My photos">
            <span className="section-index mono">{board.pins.length} photos</span>
          </SectionHead>
          <PinSheet initialPin={query.photo} pins={board.pins} profileUrl={board.created || socials.pinterest} />
        </section>
        <section id="music" className="site-section"><Listening /></section>
        <MyPath />
        <Skills />
        <Videos limit={6} />
        <Repos />
        <div className="flex gap-3 flex-wrap py-12">
          <Link href="/#work" className="btn btn-primary">View work <Icon name="arrow" size={16} /></Link>
          <a href={`mailto:${profile.email}`} className="btn btn-ghost">Say hi <Icon name="mail" size={16} /></a>
        </div>
      </div>
    </SiteFrame>
  );
}
