import type { GetServerSideProps } from 'next'
import Image from 'next/image'
import { useEffect } from 'react'
import { Stripe } from 'stripe'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import Seo from '@/components/ui/Seo'
import { useCart } from '@/lib/cart'
import { SITE } from '@/lib/site'
import { formatPrice } from '@/lib/utils'

// Only what the page shows is sent to the browser. The Checkout Session itself
// (customer email, name, shipping address) stays on the server.
interface SuccessPageProps {
  amountTotal: number
  /** Matches the reference in the order confirmation email. */
  reference: string
}

export default function CheckoutSuccess({ amountTotal, reference }: SuccessPageProps) {
  const { clearCart } = useCart()

  useEffect(() => {
    clearCart()
  }, [clearCart])

  return (
    <>
      <Seo title="Order confirmed" noindex />
      <Container className="py-section-sm">
        <div className="mx-auto max-w-2xl text-center">
          <div className="relative mx-auto h-40 w-40">
            <div aria-hidden="true" className="absolute inset-2 rounded-full bg-gold" />
            <Image src="/brand/dinger-don-hero.webp" alt="" fill priority sizes="160px" className="object-contain" />
          </div>
          <p className="eyebrow mt-8 text-orange-deep">Order confirmed</p>
          <h1 className="mt-4 text-display-lg">That&rsquo;s a dinger.</h1>
          <p className="mx-auto mt-5 max-w-md text-lead text-ink/80">
            Thanks for your order. Your gear is made to order, so it&rsquo;s being made for you now. We&rsquo;ll email your confirmation.
          </p>

          <dl className="mx-auto mt-10 max-w-sm border-t border-ink/15 text-left">
            <div className="flex items-baseline justify-between gap-6 border-b border-ink/15 py-4">
              <dt className="eyebrow text-muted">Order reference</dt>
              <dd className="font-medium tabular-nums">{reference}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-ink/15 py-4">
              <dt className="eyebrow text-muted">Amount paid</dt>
              <dd className="font-medium tabular-nums">{formatPrice(amountTotal)}</dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button href="/shop" arrow>Keep shopping</Button>
            <Button href="/" variant="outline">Back to the clubhouse</Button>
          </div>
          <p className="mt-8 text-sm text-muted">
            Question about your order? Email{' '}
            <a href={`mailto:${SITE.supportEmail}?subject=${encodeURIComponent(`Order ${reference}`)}`} className="font-medium text-ink underline underline-offset-4">{SITE.supportEmail}</a>{' '}
            with your order reference.
          </p>
        </div>
      </Container>
    </>
  )
}

export const getServerSideProps: GetServerSideProps<SuccessPageProps> = async ({ query }) => {
  const sessionId = query.session_id as string
  if (!sessionId) {
    return { redirect: { destination: '/cart', permanent: false } }
  }
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-10-28.acacia' })
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (!session || session.payment_status !== 'paid') {
      return { redirect: { destination: '/cart', permanent: false } }
    }
    return {
      props: {
        amountTotal: session.amount_total ?? 0,
        reference: `DING-${session.id.slice(-8).toUpperCase()}`,
      },
    }
  } catch {
    return { redirect: { destination: '/cart', permanent: false } }
  }
}
