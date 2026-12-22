import type { AppProps } from 'next/app'
import Head from 'next/head'
import { DM_Sans, Fraunces } from 'next/font/google'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/bag/CartDrawer'
import ElevenLabsWidget from '@/components/ElevenLabsWidget'
import { SITE, absoluteUrl } from '@/lib/site'
import { CartProvider } from '@/lib/cart'
import { BagUIProvider } from '@/lib/bag-ui'
import '../styles/globals.css'

const display = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  // Optical size only. The SOFT axis nearly doubled both font files for a barely visible effect.
  axes: ['opsz'],
  display: 'swap',
})

const body = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
})

export default function App({ Component, pageProps }: AppProps) {
  return (
    <CartProvider>
      <BagUIProvider>
      {/* Set on :root so portals and drawers outside the page tree inherit the fonts. */}
      <style jsx global>{`
        :root {
          --font-display: ${display.style.fontFamily};
          --font-body: ${body.style.fontFamily};
        }
      `}</style>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#244B38" />
        {/* Defaults; pages override these through <Seo>. */}
        <title key="title">{`${SITE.name} — ${SITE.tagline}`}</title>
        <meta key="description" name="description" content={SITE.description} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE.name} />
        <meta key="og:title" property="og:title" content={`${SITE.name} — ${SITE.tagline}`} />
        <meta key="og:description" property="og:description" content={SITE.description} />
        <meta key="og:image" property="og:image" content={absoluteUrl(SITE.ogImage)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta key="twitter:title" name="twitter:title" content={`${SITE.name} — ${SITE.tagline}`} />
        <meta key="twitter:description" name="twitter:description" content={SITE.description} />
        <meta key="twitter:image" name="twitter:image" content={absoluteUrl(SITE.ogImage)} />
        <link rel="icon" href="/brand/dinger-don-favicon.png" type="image/png" />
      </Head>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main-content" className="min-h-screen">
        <Component {...pageProps} />
      </main>
      <Footer />
      <CartDrawer />
      <ElevenLabsWidget />
      </BagUIProvider>
    </CartProvider>
  )
}
