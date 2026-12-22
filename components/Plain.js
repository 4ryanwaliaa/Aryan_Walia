import { apps, building, certifications, contactTopics, education, experience, profile, projects, socials } from './portfolioData';
import styles from '../styles/Plain.module.css';

/* The same facts as plain text. It lies under the flat for search engines and screen readers of the source,
   and is only ever seen where a browser cannot draw 3D or has JavaScript switched off. No link leads here. */
const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export default function Plain({ shown }) {
  return (
    <main className={`tone-bone ${styles.plain}`}>
      {shown && <p className={styles.note}>My site is a 3D room, and this browser has 3D graphics switched off. Here is everything in it as text.</p>}
      <h1 className="display">{profile.name}</h1>
      <p className={styles.lead}>{profile.title}. {profile.location}.</p>
      <p>{profile.summary}</p>
      <p className={styles.links}>
        <a href={`mailto:${profile.email}?subject=${encodeURIComponent(contactTopics.find((t) => t.id === 'other').subject)}`}>{profile.email}</a>
        <a href="./Aryan_Walia.pdf">Resume (PDF)</a>
        <Out href={profile.linkedin}>LinkedIn</Out>
        {socials.links.map((s) => <Out key={s.id} href={s.href}>{s.name}</Out>)}
      </p>

      <h2 className="display">Projects</h2>
      <ul>{projects.map((p) => (
        <li key={p.id}>
          <h3>{p.name}</h3>
          <p>{p.blurb}</p>
          <p className={styles.links}>
            {p.live && <Out href={p.live}>{p.liveLabel}</Out>}
            {p.android && <Out href={p.android}>{p.androidLabel}</Out>}
            {p.github && <Out href={p.github}>Code on GitHub</Out>}
          </p>
        </li>
      ))}</ul>

      <h2 className="display">Android apps</h2>
      <ul>{apps.map((a) => <li key={a.id}><h3>{a.storeName}</h3><p>{a.pitch}</p><p className={styles.links}><Out href={a.url}>{a.name} on Google Play</Out></p></li>)}</ul>

      <h2 className="display">Experience</h2>
      <ul>{experience.map((e) => <li key={e.org + e.role}><h3>{e.role}, {e.org}</h3><p>{e.period}</p>{e.points.map((t) => <p key={t}>{t}</p>)}</li>)}</ul>
      <h3>What I am building: {building.name}</h3>
      {building.points.map((t) => <p key={t}>{t}</p>)}

      <h2 className="display">Education</h2>
      <ul>{education.map((e) => <li key={e.name}><h3>{e.name}</h3><p>{e.org}, {e.period}</p></li>)}</ul>

      <h2 className="display">Certifications</h2>
      <ul>{certifications.map((c) => <li key={c.name}><p>{c.name}{c.issuer && `, ${c.issuer}`}</p></li>)}</ul>
      <p className={styles.legal}>This is a personal site. The projects and views here are my own and are not affiliated with or endorsed by my employer.</p>
    </main>
  );
}
