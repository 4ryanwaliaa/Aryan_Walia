import Head from 'next/head';
import localFont from 'next/font/local';
import { Soundtrack } from '../components/Soundtrack';
import { MotionProvider } from '../components/Motion';
import '@/styles/globals.css';
import '@/styles/lens.css';
import '@/styles/about.css';
import mark from '../public/aw.svg';

const display = localFont({
  src: '../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2',
  variable: '--font-display',
});
const sans = localFont({
  src: '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
  variable: '--font-sans',
});
const mono = localFont({
  src: '../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',
  weight: '500',
  variable: '--font-plex',
});

export default function App({ Component, pageProps }) {
  return (
    <MotionProvider>
      <Head>
        <meta name="theme-color" content="#090a0c" />
        <link rel="icon" type="image/svg+xml" href={mark.src} />
      </Head>
      <div className={`site ${display.variable} ${sans.variable} ${mono.variable}`}>
        <Soundtrack>
          <Component {...pageProps} />
        </Soundtrack>
      </div>
    </MotionProvider>
  );
}
