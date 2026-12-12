import Head from 'next/head'
import { SITE, absoluteUrl } from '@/lib/site'

/** Per-page title, description, canonical URL and social tags. */
export default function Seo({
  title,
  description = SITE.description,
  path,
  image = SITE.ogImage,
  noindex = false,
}: {
  /** Page name only; the site name is appended. Omit on the homepage. */
  title?: string
  description?: string
  /** Canonical path, e.g. "/shop". Omit for pages that should have none. */
  path?: string
  image?: string
  noindex?: boolean
}) {
  const fullTitle = title ? `${title} — ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`
  const imageUrl = image.startsWith('http') ? image : absoluteUrl(image)
  return (
    <Head>
      <title key="title">{fullTitle}</title>
      <meta key="description" name="description" content={description} />
      {path && <link key="canonical" rel="canonical" href={absoluteUrl(path)} />}
      {noindex && <meta key="robots" name="robots" content="noindex" />}
      <meta key="og:title" property="og:title" content={fullTitle} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:image" property="og:image" content={imageUrl} />
      {path && <meta key="og:url" property="og:url" content={absoluteUrl(path)} />}
      <meta key="twitter:title" name="twitter:title" content={fullTitle} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={imageUrl} />
    </Head>
  )
}
