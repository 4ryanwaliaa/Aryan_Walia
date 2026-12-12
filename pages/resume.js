import Head from 'next/head';
import Link from 'next/link';
import SiteFrame from '../components/SiteFrame';
import Icon from '../components/Icons';
import { profile, certifications } from '../components/portfolioData';

export default function Resume() {
  const pdf = '../Aryan_Walia.pdf';
  return (
    <SiteFrame>
      <Head>
        <title>Resume · Aryan Walia</title>
        <meta name="description" content="Resume of Aryan Walia, security engineer and product builder. SOC, SIEM, VAPT, OSINT and security automation." />
      </Head>
      <section id="resume" className="wrap resume-page">
        <div className="resume-intro">
          <div>
            <Link className="text-link" href="/"><Icon name="back" size={17} /> Back to portfolio</Link>
            <h1 className="display">Aryan Walia<span>.</span></h1>
            <p className="lede">{profile.title} · {profile.location}</p>
          </div>
          <a href={pdf} className="btn btn-primary" download="Aryan_Walia_Resume.pdf">Download PDF <Icon name="download" size={17} /></a>
        </div>
        <div className="resume-links flex flex-wrap gap-x-6 gap-y-2 my-5 text-sm">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.myosint} target="_blank" rel="noopener noreferrer">MyOSINT</a>
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          {certifications.map((c) => <span key={c.name} className="chip">{c.name}{c.pending && ' (in preparation)'}</span>)}
        </div>
        <object data={pdf} type="application/pdf" className="w-full h-[82svh] rounded-md bg-[var(--surface)]" aria-label="Aryan Walia resume PDF">
          <div className="p-8 text-center">
            <p className="lede mb-4">The PDF preview is unavailable in this browser.</p>
            <a href={pdf} className="btn btn-ghost">Open resume <Icon name="arrow" size={16} /></a>
          </div>
        </object>
      </section>
    </SiteFrame>
  );
}
