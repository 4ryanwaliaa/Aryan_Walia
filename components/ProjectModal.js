import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import ScanReplay from './ScanReplay';
import { EASE } from './fx';
import Icon from './Icons';
import { ArrowIcon, GithubIcon, LOGOS, PlayIcon, SHOTS, videoUrl } from './shared';
import styles from '../styles/Work.module.css';

/* A small filled triangle for "watch". */
export const PlayGlyph = () => (
  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 4.5v15l13-7.5z" />
  </svg>
);

/* A screenshot panel that links to the page it shows. */
function ShotPanel({ project, shot }) {
  return (
    <a className={`panel ${styles.plate}`} href={project.live || `https://${shot.url}`} target="_blank" rel="noopener noreferrer">
      <span className="panel-ink" />
      <span className="panel-art">
        <Image src={shot.src} alt={`Screenshot of ${shot.url}`} sizes="(min-width: 900px) 540px, 100vw" />
      </span>
      <span className={`caption-box mono ${styles.source}`}>{shot.url}</span>
    </a>
  );
}

/* ─── MODAL ─── */
export default function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    closeRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === 'Tab' && dialog) {
        const focusable = Array.from(
          dialog.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((element) => element.getClientRects().length > 0);
        if (!focusable.length) {
          e.preventDefault();
          dialog.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prev;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const [cover, ...shots] = SHOTS[project.id] || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`tone-bone ${styles.modal}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} details`}
      ref={dialogRef}
      tabIndex={-1}
    >
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 16 }}
        transition={{ duration: 0.35, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
        className={styles.book}
      >
        <div className={styles.closeRail}>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close details" className="tone-ink">
            <Icon name="close" />
          </button>
        </div>

        <header className={`tone-red ${styles.cover}`}>
          <span className="halftone" />
          <div className={styles.intro}>
            <p className={`mono ${styles.status}`}>
              <Image src={LOGOS[project.id]} alt="" width={52} height={52} data-mark={project.id} />
              {project.status}
            </p>
            <h3 className="display">{project.name}</h3>
            <p className={styles.tagline}>{project.tagline}</p>
            <p className={styles.blurb}>{project.blurb}</p>
          </div>
          {cover
            ? <ShotPanel project={project} shot={cover} />
            : <Image className={styles.crest} src={LOGOS[project.id]} alt="" width={260} height={260} />}
        </header>

        <div className={styles.body}>
          <div className={styles.actions}>
            {project.live && (
              <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                {project.liveLabel}
                <ArrowIcon className="w-3.5 h-3.5" />
              </a>
            )}
            {project.android && (
              <a href={project.android} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <PlayIcon className="w-4 h-4" />
                {project.androidLabel}
              </a>
            )}
            {project.video && (
              <a href={videoUrl(project.video.id)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <PlayGlyph />
                {project.video.label}
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <GithubIcon />
                Source
              </a>
            )}
          </div>

          <dl className={styles.facts}>
            {project.metrics.map(({ k, v }) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>

          {project.id === 'mypentest' && (
            <div className={styles.strip}>
              <div className={`tone-ink ${styles.replay}`}><ScanReplay /></div>
              {shots.map((shot) => <ShotPanel key={shot.url} project={project} shot={shot} />)}
            </div>
          )}

          <h4 className="display">How it works</h4>
          <ul className={styles.highlights}>
            {project.highlights.map((text) => <li key={text}>{text}</li>)}
          </ul>
          <p className={`mono ${styles.tech}`}>{project.tech.join(' · ')}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
