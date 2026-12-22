import Head from 'next/head';

/* An address that used to be a page of its own. The flat is the whole site now, so it leads there. */
export default function Moved({ to = '../' }) {
  return (
    <>
      <Head>
        <title>Aryan Walia</title>
        <meta httpEquiv="refresh" content={`0;url=${to}`} />
        <meta name="robots" content="noindex" />
        <link rel="canonical" href="https://4ryanwaliaa.github.io/Aryan_Walia/" />
      </Head>
      <p style={{ padding: 24 }}><a href={to}>Go to Aryan Walia&apos;s flat</a></p>
    </>
  );
}
