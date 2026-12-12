import Head from 'next/head';
import Videos from '../components/Videos';
import { Skills } from '../components/Studio';
import Hero from '../components/Hero';
import SiteFrame from '../components/SiteFrame';
import Milestones from '../components/Milestones';
import Apps from '../components/Apps';
import Work from '../components/Work';
import { Journey, Journal, Contact } from '../components/Sections';
import { profile, now } from '../components/portfolioData';

const SITE_URL = 'https://4ryanwaliaa.github.io/Aryan_Walia/';
const DESCRIPTION =
  'Aryan Walia is an Analyst at Deloitte and the founder of BugSnaps. He designs, builds and secures products end to end: the MyPentest pentesting platform, MyOSINT on the web, MyRecon on Google Play, EndpointRadar, PhishLens and the Wake Me Android app.';
/* What a shared link says before anyone clicks it. */
const SHARE_TITLE = "Aryan Walia · I build and break software.";
const SHORT = 'I build and break software: BugSnaps, MyOSINT, MyRecon, Android apps, web platforms, security tools and AI models. Analyst at Deloitte, CEH certified.';

/* Tells search engines this page is about one real, verifiable person. */
const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: SITE_URL,
  jobTitle: now.role,
  worksFor: { '@type': 'Organization', name: now.org },
  founder: { '@type': 'Organization', name: 'BugSnaps', url: profile.bugsnaps },
  address: { '@type': 'PostalAddress', addressRegion: 'Delhi NCR', addressCountry: 'IN' },
  sameAs: [profile.linkedin, profile.github, profile.playDeveloper, profile.bugsnaps],
};

export default function Home() {
  return (
    <SiteFrame>
      <Head>
        <title>Aryan Walia · Security Engineer & Product Builder</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content={SHARE_TITLE} />
        <meta property="og:description" content={SHORT} />
        {/* Link previews need absolute URLs, so these point at the deployed site. */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:site_name" content="Aryan Walia" />
        <meta property="og:image" content={`${SITE_URL}aryan-walia.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Aryan Walia. I build and break software. Analyst at Deloitte, founder of BugSnaps." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SHARE_TITLE} />
        <meta name="twitter:description" content={SHORT} />
        <meta name="twitter:image" content={`${SITE_URL}aryan-walia.jpg`} />
        <link rel="canonical" href={SITE_URL} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_SCHEMA) }} />
      </Head>

      <Hero />
      <Milestones />
      <div className="wrap">
        <Work />
        <Apps />
        <Skills />
        <Journey />
        <Videos />
        <Journal />
        <Contact />
      </div>
    </SiteFrame>
  );
}
