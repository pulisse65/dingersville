import Image from 'next/image'
import Link from 'next/link'
import { COLLECTIONS } from '@/lib/collections'
import { SITE } from '@/lib/site'
import Container from './ui/Container'

const linkClass = 'link-underline inline-flex min-h-9 items-center pb-0.5 text-[0.9375rem] text-cream/80 transition-colors duration-fast hover:text-cream'

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="eyebrow font-body text-cream/55">{title}</h2>
      <ul className="mt-4 space-y-0.5">{children}</ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="on-dark grain bg-fairway text-cream">
      <Container className="relative z-10 pb-8 pt-section-sm">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr] lg:gap-16">
          <div>
            <Link href="/" className="inline-flex items-center gap-3" aria-label="Dingersville home">
              <Image src="/brand/dinger-don-nav.png" alt="" width={48} height={48} className="h-12 w-12 object-contain" />
              <span className="display text-3xl font-semibold tracking-[-0.03em]">Dingersville</span>
            </Link>
            <p className="display mt-6 max-w-sm text-display-sm italic text-cream/90">The unofficial country club.</p>
            <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-cream/70">
              Colorful golf apparel for players who care about the game but not the dress code.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            <Column title="Shop">
              <li><Link href="/shop" className={linkClass}>Shop all</Link></li>
              <li><Link href="/shop?sort=newest" className={linkClass}>Latest drop</Link></li>
              {COLLECTIONS.map(collection => (
                <li key={collection.slug}>
                  <Link href={`/collections/${collection.slug}`} className={linkClass}>{collection.name}</Link>
                </li>
              ))}
            </Column>
            <Column title="Clubhouse">
              <li><Link href="/about" className={linkClass}>Our story</Link></li>
              <li><Link href="/contact" className={linkClass}>Contact</Link></li>
            </Column>
            <Column title="Help">
              <li><Link href="/shipping-returns" className={linkClass}>Shipping &amp; returns</Link></li>
              <li><a href={`mailto:${SITE.supportEmail}`} className={linkClass}>{SITE.supportEmail}</a></li>
            </Column>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-cream/15 pt-6 text-[0.8125rem] text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Dingersville</p>
          <p>Made to order. Secure checkout by Stripe.</p>
        </div>
      </Container>
    </footer>
  )
}
