import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import styles from '../styles/Soundtrack.module.css';

const Music = createContext(null);
const VIDEO = 'f5KwRjl9WWk';
const TITLE = 'Dancing With Myself (Uptown Mix)';
const VOLUME = 12;
let youtube;

// Load the official player only after a visitor asks for music.
function loadPlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtube) {
    youtube = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => {
        script.remove();
        youtube = null;
        reject(new Error('Player unavailable'));
      };
      document.head.appendChild(script);
    });
  }
  return youtube;
}

function MusicGlyph({ playing }) {
  return playing ? (
    <span className={styles.bars} aria-hidden="true"><i /><i /><i /><i /><i /></span>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13M9 9l12-2" /><ellipse cx="6" cy="18" rx="3" ry="2.5" /><ellipse cx="18" cy="16" rx="3" ry="2.5" />
    </svg>
  );
}

export function MusicButton() {
  const { status, toggle } = useContext(Music);
  const playing = status === 'playing';
  const action = playing ? 'Pause music' : status === 'loading' ? 'Cancel music' : status === 'error' ? 'Close music' : 'Play music';
  return (
    <button type="button" className={`nav-tool ${styles.trigger}`} onClick={toggle} aria-label={action}
      title={`${action} · ${TITLE} · Generation X & Billy Idol`}>
      <MusicGlyph playing={playing} />
      <span>{playing ? 'Pause' : 'Music'}</span>
    </button>
  );
}

// Mounted above the page router so playback and the volume survive navigation.
export function Soundtrack({ children }) {
  const [status, setStatus] = useState('closed');
  const mount = useRef(null);
  const player = useRef(null);
  const open = status !== 'closed';

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let instance;
    const container = mount.current;
    const fail = () => {
      if (cancelled) return;
      cancelled = true;
      instance?.destroy();
      player.current = null;
      setStatus('error');
    };
    const deadline = window.setTimeout(fail, 18000);
    const pauseHidden = () => {
      if (document.hidden) player.current?.pauseVideo();
    };
    document.addEventListener('visibilitychange', pauseHidden);
    loadPlayer().then((YT) => {
      if (cancelled) return;
      // YouTube replaces this inner node. React retains ownership of the host.
      const target = document.createElement('div');
      container.appendChild(target);
      instance = new YT.Player(target, {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        videoId: VIDEO,
        playerVars: { playsinline: 1, origin: window.location.origin, loop: 1, playlist: VIDEO, rel: 0 },
        events: {
          onReady: ({ target: api }) => {
            if (cancelled) return;
            clearTimeout(deadline);
            player.current = api;
            api.getIframe().title = TITLE;
            api.setVolume(VOLUME);
            if (document.hidden) setStatus('paused');
            else api.playVideo();
          },
          onStateChange: ({ data }) => {
            if (cancelled) return;
            if (data === YT.PlayerState.BUFFERING) setStatus('loading');
            if (data === YT.PlayerState.PLAYING) {
              if (document.hidden) pauseHidden();
              else setStatus('playing');
            }
            if (data === YT.PlayerState.PAUSED || data === YT.PlayerState.ENDED) setStatus('paused');
          },
          onAutoplayBlocked: () => { if (!cancelled) setStatus('paused'); },
          onError: fail,
        },
      });
    }).catch(fail);
    return () => {
      cancelled = true;
      clearTimeout(deadline);
      document.removeEventListener('visibilitychange', pauseHidden);
      if (instance && container.childElementCount) instance.destroy();
      container.replaceChildren();
      player.current = null;
    };
  }, [open]);

  const close = () => setStatus('closed');
  const toggle = () => {
    if (!open) setStatus('loading');
    else if (status === 'playing') player.current?.pauseVideo();
    else if (status === 'paused') player.current?.playVideo();
    else close();
  };
  return (
    <Music.Provider value={{ status, toggle }}>
      {children}
      {open && (
        <aside className={styles.player} aria-label="Portfolio music">
          <div className={styles.caption}>
            <div><strong>{TITLE}</strong><span>Generation X &amp; Billy Idol</span></div>
            <button type="button" onClick={close} aria-label="Close music player"><Icon name="close" size={18} /></button>
          </div>
          <div className={styles.media} hidden={status === 'error'} ref={mount} />
          <div className={styles.footer}>
            {status === 'error' ? <span role="status">Player unavailable</span> :
              status === 'loading' ? <span role="status">Loading music…</span> :
                <button type="button" onClick={toggle}>{status === 'playing' ? 'Pause track' : 'Play track'}</button>}
            <a href="https://open.spotify.com/track/5nh1Z4SVGBgHbsbmAyeIPd" target="_blank" rel="noopener noreferrer">
              Spotify <Icon name="arrow" size={14} />
            </a>
          </div>
        </aside>
      )}
    </Music.Provider>
  );
}
