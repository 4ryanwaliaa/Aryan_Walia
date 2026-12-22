import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Flat from '../components/Flat';
import Plain from '../components/Plain';
import { profile, now } from '../components/portfolioData';

const SITE_URL = 'https://4ryanwaliaa.github.io/Aryan_Walia/';
const DESCRIPTION =
  'Aryan Walia is an Analyst at Deloitte, building BugSnaps. He designs, builds and secures products end to end: the MyPentest pentesting platform, MyOSINT on the web, MyRecon on Google Play, EndpointRadar, PhishLens and the Wake Me Android app.';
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
  address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
  sameAs: [profile.linkedin, profile.github, profile.playDeveloper, profile.bugsnaps],
};

/* The flat is the whole site. Plain is the same facts as text, seen only where 3D cannot run. */
export default function Home() {
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    if (plain) return undefined;
    document.documentElement.dataset.view = 'flat';
    return () => { delete document.documentElement.dataset.view; };
  }, [plain]);
  const noFlat = useCallback(() => setPlain(true), []);

  return (
    <>
      <Head>
        <noscript><style>{'section[aria-label="My flat in Hyderabad"]{display:none}'}</style></noscript>
        <title>Aryan Walia · Analyst at Deloitte, building BugSnaps</title>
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
        <meta property="og:image:alt" content="Aryan Walia. I build and break software. Analyst at Deloitte, building BugSnaps." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SHARE_TITLE} />
        <meta name="twitter:description" content={SHORT} />
        <meta name="twitter:image" content={`${SITE_URL}aryan-walia.jpg`} />
        <link rel="canonical" href={SITE_URL} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_SCHEMA) }} />
      </Head>
      {!plain && <Flat onPlain={noFlat} />}
      <div inert={!plain}><Plain shown={plain} /></div>
    </>
  );
}
