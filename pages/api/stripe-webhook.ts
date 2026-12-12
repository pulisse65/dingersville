import type { NextApiRequest, NextApiResponse } from 'next'
import Stripe from 'stripe'
import { byId } from '@/lib/products'
import { shouldFulfillCheckout } from '@/lib/stripe-webhook-guards'
import {
  assertManualPrintifyApprovalMode,
  createPrintifyOrder,
  fulfillCheckoutSession,
  sendOrderConfirmationEmail,
  type FulfillmentLedger,
} from '@/lib/printify-orders'

const stripeSecretKey = process.env.STRIPE_SECRET_KEY
if (!stripeSecretKey) {
  throw new Error('STRIPE_SECRET_KEY is not set. Configure it in Netlify project settings -> Environment variables.')
}

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2024-10-28.acacia',
})

export const config = {
  api: {
    bodyParser: false,
  },
}

async function getRawBody(req: NextApiRequest): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body
  if (typeof req.body === 'string') return Buffer.from(req.body)

  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is missing')
    return res.status(500).json({ error: 'Webhook is not configured' })
  }

  const signature = req.headers['stripe-signature']
  if (typeof signature !== 'string') {
    return res.status(400).json({ error: 'missing stripe-signature header' })
  }

  let event: Stripe.Event
  try {
    const rawBody = await getRawBody(req)
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed:', err instanceof Error ? err.message : 'unknown error')
    return res.status(400).json({ error: 'Webhook signature verification failed' })
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    if (!event.livemode) {
      return res.status(200).json({ received: true, ignored: 'test-mode event' })
    }
    const sessionId = (event.data.object as Stripe.Checkout.Session).id

    // The event is only the trigger. Its payload is shaped by the webhook
    // endpoint's API version, which is set in the Stripe Dashboard and can differ
    // from this client's pinned version (e.g. 2025-03-31.basil moved
    // shipping_details under collected_information). Re-reading the session
    // through the pinned client gives one known shape and the current state.
    let session: Stripe.Checkout.Session
    let paymentIntent: Stripe.PaymentIntent
    try {
      session = await stripe.checkout.sessions.retrieve(sessionId)
      if (session.payment_status !== 'paid') {
        return res.status(200).json({ received: true, ignored: 'payment not complete' })
      }

      const paymentIntentId = typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id
      if (!paymentIntentId) throw new Error('paid Checkout Session has no PaymentIntent')

      paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId, { expand: ['latest_charge'] })
      const latestCharge = typeof paymentIntent.latest_charge === 'string'
        ? await stripe.charges.retrieve(paymentIntent.latest_charge)
        : paymentIntent.latest_charge
      if (!latestCharge) throw new Error('PaymentIntent has no latest charge')

      if (!shouldFulfillCheckout({
        livemode: event.livemode,
        checkoutPaymentStatus: session.payment_status,
        paymentIntentStatus: paymentIntent.status,
        amountRefunded: latestCharge.amount_refunded,
      })) {
        return res.status(200).json({ received: true, ignored: 'payment is not settled or was refunded' })
      }
    } catch (err) {
      console.error(`Could not verify payment state for ${sessionId}:`, err instanceof Error ? err.message : 'unknown error')
      return res.status(500).json({ error: 'Payment state could not be verified; retry is safe' })
    }

    const token = process.env.PRINTIFY_API_TOKEN
    const shopId = process.env.PRINTIFY_SHOP_ID
    if (!token || !shopId) {
      console.error(`Printify fulfillment is not configured: missing ${[!token && 'PRINTIFY_API_TOKEN', !shopId && 'PRINTIFY_SHOP_ID'].filter(Boolean).join(' and ')}`)
      return res.status(500).json({ error: 'Fulfillment is not configured' })
    }
    try {
      assertManualPrintifyApprovalMode(process.env.PRINTIFY_ORDER_APPROVAL_MODE)
    } catch (err) {
      console.error(err instanceof Error ? err.message : 'Printify approval mode is not confirmed')
      return res.status(500).json({ error: 'Printify order approval must be set to Manual first' })
    }

    // Progress is kept on the PaymentIntent, so a redelivered event skips whatever
    // already succeeded and it is visible on the payment in the Stripe Dashboard.
    const ledger: FulfillmentLedger = {
      printifyOrderId: paymentIntent.metadata.printify_order_id || undefined,
      confirmationEmail: paymentIntent.metadata.confirmation_email === 'sent' ? 'sent' : undefined,
    }
    const paymentIntentId = paymentIntent.id

    try {
      const result = await fulfillCheckoutSession(session, {
        lookupProduct: id => byId(id),
        createOrder: payload => createPrintifyOrder(payload, { token, shopId }),
        sendEmail: sendOrderConfirmationEmail,
        ledger,
        recordLedger: async entry => {
          const metadata: Record<string, string> = {}
          if (entry.printifyOrderId) metadata.printify_order_id = entry.printifyOrderId
          if (entry.confirmationEmail) metadata.confirmation_email = entry.confirmationEmail
          await stripe.paymentIntents.update(paymentIntentId, { metadata })
        },
      })
      console.log(`Printify order ${result.orderId} ${result.created ? 'created' : 'already existed'} for Checkout Session ${session.id}; confirmation email ${result.email}`)
      if (result.email === 'failed') {
        // Deliberately still a 200: the order is placed. Resending this event from
        // the Stripe Dashboard retries only the email.
        console.error(`Order confirmation email failed for Checkout Session ${session.id}:`, result.emailError)
      }
    } catch (err) {
      const reason = (err instanceof Error ? err.message : 'unknown error').slice(0, 300)
      console.error(`Checkout fulfillment failed for ${session.id}:`, reason)
      // Safe to retry: the ledger and Printify's duplicate-external_id 409 both
      // resolve a retry to the existing order instead of creating a second one.
      // The reason is returned as well as logged: this point is only reached by a
      // signature-verified request, so the only reader is the Stripe Dashboard's
      // delivery view, which is where a failed order gets diagnosed.
      return res.status(500).json({ error: 'Fulfillment failed; retry is safe', reason })
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object as Stripe.PaymentIntent
    console.error('Payment failed for intent:', paymentIntent.id)
  }

  return res.status(200).json({ received: true })
}
