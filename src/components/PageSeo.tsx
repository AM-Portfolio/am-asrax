import { Helmet } from 'react-helmet-async';

const SITE = 'https://asrax.in';
const DEFAULT_IMAGE = `${SITE}/videos/asrax-handshake-poster.jpg`;

type PageSeoProps = {
  title: string;
  description: string;
  /** Path beginning with `/`, e.g. `/features` or `/`. */
  path: string;
  image?: string;
};

/** Per-route title, description, canonical, and Open Graph tags. */
export default function PageSeo({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
}: PageSeoProps) {
  const url = path === '/' ? `${SITE}/` : `${SITE}${path}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  );
}
