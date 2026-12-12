import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import styles from '../styles/Soundtrack.module.css';

const Music = createContext(null);
const VIDEO = 'f5KwRjl9WWk';
const TITLE = 'Dancing With Myself (Uptown Mix)';
const VOLUME = 12;
let youtube;

// Reuse the official IFrame API across visits to the different pages.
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

const PAUSE_KEY = 'portfolio.music.paused';

function pausedInTab() {
  try { return sessionStorage.getItem(PAUSE_KEY) === '1'; } catch { return false; }
}

function rememberPause(paused) {
  try {
    if (paused) sessionStorage.setItem(PAUSE_KEY, '1');
    else sessionStorage.removeItem(PAUSE_KEY);
  } catch { /* The current page still remembers the visitor's choice. */ }
}

export function MusicButton() {
  const { status, toggle } = useContext(Music);
  const playing = status === 'playing';
  const pending = status === 'preparing' || status === 'starting';
  const action = playing ? 'Pause music' : pending ? 'Cancel music' : status === 'error' ? 'Close music' : 'Play music';
  return (
    <button type="button" data-music-control="" className={`nav-tool ${styles.trigger}`} onClick={toggle} aria-label={action}
      title={`${action} · ${TITLE} · Generation X & Billy Idol`}>
      <MusicGlyph playing={playing} />
      <span>{playing ? 'Pause' : 'Music'}</span>
    </button>
  );
}

// One player for the whole visit, including client-side route changes.
export function Soundtrack({ children }) {
  const [status, setStatus] = useState('closed');
  const mount = useRef(null);
  const panel = useRef(null);
  const player = useRef(null);
  const wantsMusic = useRef(false);
  const manual = useRef(false);
  const active = useRef(false);
  const open = status !== 'closed';

  useEffect(() => {
    if (pausedInTab()) return;
    wantsMusic.current = true;
    setStatus('preparing');
  }, []);

  function play() {
    const api = player.current;
    if (!api || !wantsMusic.current || document.hidden) return;
    // Show the embed before requesting playback, even during a user gesture.
    panel.current.hidden = false;
    active.current = false;
    setStatus('starting');
    api.playVideo();
  }

  function pause() {
    wantsMusic.current = false;
    rememberPause(true);
    active.current = false;
    player.current?.pauseVideo();
    setStatus(player.current ? 'paused' : 'closed');
  }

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
      setStatus(manual.current ? 'error' : 'closed');
    };
    const deadline = window.setTimeout(fail, 30000);
    let resume = false;
    const visibility = () => {
      if (!wantsMusic.current || !player.current) return;
      if (document.hidden) {
        resume = active.current || !panel.current.hidden;
        active.current = false;
        player.current.pauseVideo();
        if (resume) setStatus('away');
      } else if (resume) {
        resume = false;
        play();
      }
    };
    document.addEventListener('visibilitychange', visibility);
    loadPlayer().then((YT) => {
      if (cancelled) return;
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
            if (document.hidden) {
              resume = true;
              setStatus('away');
            } else play();
          },
          onStateChange: ({ data, target: api }) => {
            if (cancelled) return;
            if (data === YT.PlayerState.PLAYING) {
              if (!wantsMusic.current || document.hidden || panel.current.hidden) {
                api.pauseVideo();
                return;
              }
              active.current = true;
              setStatus('playing');
            }
            if (data === YT.PlayerState.PAUSED && !document.hidden && wantsMusic.current && active.current) {
              active.current = false;
              // The visitor can also pause with the embedded player's own controls.
              wantsMusic.current = false;
              rememberPause(true);
              setStatus('paused');
            }
          },
          onAutoplayBlocked: () => {
            if (!cancelled && wantsMusic.current && !active.current) setStatus('blocked');
          },
          onError: fail,
        },
      });
    }).catch(fail);
    return () => {
      cancelled = true;
      clearTimeout(deadline);
      document.removeEventListener('visibilitychange', visibility);
      if (instance && container.childElementCount) instance.destroy();
      container.replaceChildren();
      player.current = null;
      active.current = false;
    };
  }, [open]);

  // Some browsers don't emit onAutoplayBlocked. Keep the icon usable in that case too.
  useEffect(() => {
    if (status !== 'starting') return;
    const timer = setTimeout(() => {
      if (!active.current && wantsMusic.current) {
        player.current?.pauseVideo();
        setStatus('blocked');
      }
    }, 35000);
    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (status !== 'blocked' && status !== 'starting') return;
    // A visitor may interact before the browser reports its autoplay decision.
    let retried = false;
    function retry(event) {
      if (retried || active.current || !event.isTrusted || document.hidden || !wantsMusic.current) return;
      if (event.target.closest?.('[data-music-control], input, textarea, select, [contenteditable]')) return;
      if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        ['Escape', 'Control', 'Meta', 'Alt', 'Shift', 'Tab'].includes(event.key))) return;
      retried = true;
      play();
    }
    document.addEventListener('click', retry, true);
    document.addEventListener('keydown', retry, true);
    return () => {
      document.removeEventListener('click', retry, true);
      document.removeEventListener('keydown', retry, true);
    };
  }, [status]);

  const close = () => {
    wantsMusic.current = false;
    rememberPause(true);
    setStatus('closed');
  };
  const toggle = () => {
    if (status === 'error') return close();
    if (['playing', 'preparing', 'starting'].includes(status)) return pause();
    wantsMusic.current = true;
    manual.current = true;
    rememberPause(false);
    if (player.current) play();
    else setStatus('preparing');
  };
  const visible = ['playing', 'starting', 'error'].includes(status);
  return (
    <Music.Provider value={{ status, toggle }}>
      {children}
      {open && (
        <aside ref={panel} data-music-control="" hidden={!visible} className={styles.player} aria-label="Portfolio music">
          <div className={styles.media} hidden={status === 'error'} ref={mount} />
          <div className={styles.footer}>
            {status === 'error' ? <span role="status">Player unavailable</span> :
              <button type="button" onClick={toggle} title={TITLE}>
                {status === 'playing' ? 'Pause track' : 'Cancel'}
              </button>}
            <a href="https://open.spotify.com/track/5nh1Z4SVGBgHbsbmAyeIPd" target="_blank" rel="noopener noreferrer" title={`${TITLE} · Generation X & Billy Idol`}>
              Spotify <Icon name="arrow" size={14} />
            </a>
            <button type="button" onClick={close} aria-label="Close music player"><Icon name="close" size={17} /></button>
          </div>
        </aside>
      )}
    </Music.Provider>
  );
}
