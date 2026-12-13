import Container from '@/components/ui/Container'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'
import { SITE } from '@/lib/site'

// Only facts the storefront itself establishes are stated here. Delivery times,
// costs and a returns window are the owner's to set; none are invented.
const FACTS = [
  {
    title: 'Made to order',
    body: 'Nothing sits in a warehouse. Each piece is printed and made after you order it, then shipped straight to you.',
  },
  {
    title: 'Where we ship',
    body: 'We currently ship to addresses in the United States.',
  },
  {
    title: 'Shipping cost and tax',
    body: 'Shipping is worked out from what’s in your bag, and tax from your shipping address. Both are shown at checkout, before you pay.',
  },
  {
    title: 'Order confirmation',
    body: 'You’ll get an email with your order reference once your payment goes through.',
  },
]

export default function ShippingReturnsPage() {
  const mailto = `mailto:${SITE.supportEmail}?subject=${encodeURIComponent('Order help')}`
  return (
    <>
      <Seo title="Shipping & returns" description="How Dingersville orders are made and shipped, and who to contact about an order." path="/shipping-returns" />
      <Container className="pb-section pt-10 lg:pt-14">
        <SectionLabel className="text-orange-deep">Help</SectionLabel>
        <h1 className="mt-4 text-display-lg">Shipping &amp; returns</h1>

        <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-12">
          <dl className="border-t border-ink/15 lg:col-span-7">
            {FACTS.map(fact => (
              <div key={fact.title} className="grid gap-x-8 gap-y-1 border-b border-ink/15 py-6 sm:grid-cols-[14rem_1fr]">
                <dt className="display text-xl">{fact.title}</dt>
                <dd className="leading-relaxed text-ink/80">{fact.body}</dd>
              </div>
            ))}
          </dl>

          <aside className="self-start rounded-brand bg-fairway p-7 text-cream on-dark lg:col-span-5">
            <h2 className="text-display-sm">Something not right with an order?</h2>
            <p className="mt-3 leading-relaxed text-cream/80">
              Email us with your order reference (it starts with DING-) and what happened, and we&rsquo;ll help.
            </p>
            <a href={mailto} className="mt-5 inline-flex min-h-11 items-center text-[0.9375rem] font-semibold">
              <span className="link-underline pb-0.5" style={{ backgroundSize: '100% 1px' }}>{SITE.supportEmail}</span>
            </a>
          </aside>
        </div>
      </Container>
    </>
  )
}
