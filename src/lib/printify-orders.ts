import nodemailer from 'nodemailer'

export type FulfillmentProduct = {
  id: string
  name: string
  printifyId: string
  variants?: Array<{ id: string; title: string }>
  // Display only, used by the confirmation email. Fulfillment never reads these.
  image?: string
  priceCents?: number
}

export type ProductLookup = (id: string) => FulfillmentProduct | undefined

type CheckoutSession = {
  id?: string
  payment_status?: string
  customer_email?: string | null
  customer_details?: {
    email?: string | null
    name?: string | null
    phone?: string | null
  } | null
  // Stripe API versions before 2025-03-31.basil put shipping details here...
  shipping_details?: ShippingDetails | null
  // ...and 2025-03-31.basil onwards moved them here. Webhook payloads follow the
  // webhook endpoint's API version, not this code's SDK version, so accept both.
  collected_information?: { shipping_details?: ShippingDetails | null } | null
  metadata?: { items?: string | null } | null
  // Display only, used by the confirmation email.
  amount_total?: number | null
  currency?: string | null
  total_details?: { amount_shipping?: number | null; amount_tax?: number | null } | null
}

type ShippingDetails = {
  name?: string | null
  address?: {
    line1?: string | null
    line2?: string | null
    city?: string | null
    state?: string | null
    postal_code?: string | null
    country?: string | null
  } | null
}

function shippingDetails(session: CheckoutSession): ShippingDetails | null {
  return session.shipping_details ?? session.collected_information?.shipping_details ?? null
}

type CheckoutItem = { p?: string; v?: string; q?: number; productId?: string; variantId?: string; qty?: number }

type ResolvedItem = {
  productId: string
  printifyProductId: string
  variantId: string
  printifyVariantId: number
  quantity: number
  productName: string
  variantTitle: string
  image?: string
  unitPriceCents?: number
}

export type PrintifyOrderPayload = {
  external_id: string
  line_items: Array<{
    product_id: string
    variant_id: number
    quantity: number
    external_id: string
  }>
  shipping_method: 1
  send_shipping_notification: false
  address_to: {
    first_name: string
    last_name: string
    email: string
    phone: string
    country: string
    region: string
    address1: string
    address2: string
    city: string
    zip: string
  }
}

function resolveCheckoutItems(session: CheckoutSession, lookupProduct: ProductLookup): ResolvedItem[] {
  if (!session.id) throw new Error('Checkout Session ID is missing')
  if (session.payment_status !== 'paid') throw new Error(`Checkout Session ${session.id} is not paid`)

  let items: unknown
  try {
    items = JSON.parse(session.metadata?.items || '[]')
  } catch {
    throw new Error(`Checkout Session ${session.id} contains invalid item metadata`)
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error(`Checkout Session ${session.id} contains no items`)
  }

  return items.map((raw, index) => {
    if (!raw || typeof raw !== 'object') throw new Error(`Checkout item ${index + 1} is invalid`)
    const item = raw as CheckoutItem
    const productId = item.productId ?? item.p
    const variantId = item.variantId ?? item.v
    const quantity = item.qty ?? item.q
    if (!productId || !variantId) throw new Error(`Checkout item ${index + 1} is missing its exact product variant`)
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new Error(`Checkout item ${index + 1} has an invalid quantity`)
    }

    const product = lookupProduct(productId)
    if (!product) throw new Error(`Checkout item ${index + 1} references an unknown product`)
    const variant = product.variants?.find(option => option.id === variantId)
    if (!variant) throw new Error(`Checkout item ${index + 1} has an invalid variant`)
    const numericVariantId = Number(variant.id)
    if (!Number.isSafeInteger(numericVariantId) || numericVariantId <= 0) {
      throw new Error(`Checkout item ${index + 1} has an invalid Printify variant ID`)
    }

    if (!variant.title?.trim()) throw new Error(`Checkout item ${index + 1} has an unsupported variant`)

    return {
      productId,
      printifyProductId: product.printifyId,
      variantId,
      printifyVariantId: numericVariantId,
      quantity,
      productName: product.name,
      variantTitle: variant.title,
      image: product.image,
      unitPriceCents: product.priceCents,
    }
  })
}

function customerEmail(session: CheckoutSession): string {
  const email = session.customer_details?.email ?? session.customer_email
  if (!email || !email.includes('@')) throw new Error('Checkout Session has no valid customer email')
  return email
}

function customerName(session: CheckoutSession): string {
  const name = shippingDetails(session)?.name ?? session.customer_details?.name
  if (!name?.trim()) throw new Error('Checkout Session has no shipping recipient name')
  return name.trim()
}

export function buildPrintifyOrderPayload(session: CheckoutSession, lookupProduct: ProductLookup): PrintifyOrderPayload {
  const items = resolveCheckoutItems(session, lookupProduct)
  const shipping = shippingDetails(session)?.address
  if (!shipping?.line1 || !shipping.city || !shipping.postal_code || !shipping.country) {
    throw new Error(`Checkout Session ${session.id} has incomplete shipping address`)
  }
  const nameParts = customerName(session).split(/\s+/)
  const firstName = nameParts.shift() || ''
  const lastName = nameParts.join(' ')

  return {
    external_id: session.id!,
    line_items: items.map((item, index) => ({
      product_id: item.printifyProductId,
      variant_id: item.printifyVariantId,
      quantity: item.quantity,
      external_id: `${session.id}:${index + 1}`,
    })),
    shipping_method: 1,
    send_shipping_notification: false,
    address_to: {
      first_name: firstName,
      last_name: lastName,
      email: customerEmail(session),
      phone: session.customer_details?.phone ?? '',
      country: shipping.country,
      region: shipping.state ?? '',
      address1: shipping.line1,
      address2: shipping.line2 ?? '',
      city: shipping.city,
      zip: shipping.postal_code,
    },
  }
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] || character)

// ---- Order confirmation email ------------------------------------------------
// Presentation only. Everything below builds strings from an order that has
// already been validated; it must never throw, because the email is built
// before the Printify order is placed.

const SITE_URL = 'https://dingersville.com'
const SUPPORT_EMAIL = 'support@dingersville.com'

// Brand colours, matching styles/globals.css. Email clients need literal values.
const EMAIL = {
  cream: '#F7F4E9',
  surface: '#FFFDF7',
  fairway: '#244B38',
  gold: '#E5B94E',
  ink: '#202720',
  muted: '#687268',
  line: '#DDDCD1',
  orange: '#F47B20',
  orangeDeep: '#B4500B',
  serif: "Georgia, 'Times New Roman', Times, serif",
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
}

function formatMoney(cents: number | null | undefined, currency: string | null | undefined): string | null {
  if (typeof cents !== 'number' || !Number.isFinite(cents)) return null
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: (currency || 'usd').toUpperCase() }).format(cents / 100)
  } catch {
    return null
  }
}

const isHttpsUrl = (value: string | undefined): value is string => typeof value === 'string' && /^https:\/\//i.test(value)

export function buildOrderConfirmationEmail(session: CheckoutSession, lookupProduct: ProductLookup) {
  const items = resolveCheckoutItems(session, lookupProduct)
  const to = customerEmail(session)
  const name = customerName(session)
  const firstName = name.split(/\s+/)[0] || name
  const reference = `DING-${session.id!.slice(-8).toUpperCase()}`
  const total = formatMoney(session.amount_total, session.currency)
  // Shipping and tax are shown only when Stripe charged them.
  const charged = (cents: number | null | undefined) => (typeof cents === 'number' && cents > 0 ? formatMoney(cents, session.currency) : null)
  const extras = [
    { name: 'Shipping', amount: charged(session.total_details?.amount_shipping) },
    { name: 'Tax', amount: charged(session.total_details?.amount_tax) },
  ].filter((row): row is { name: string; amount: string } => row.amount !== null)
  const shipping = shippingDetails(session)
  const address = shipping?.address
  const addressLines = [
    shipping?.name ?? name,
    address?.line1,
    address?.line2,
    [address?.city, [address?.state, address?.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', '),
  ].filter((line): line is string => Boolean(line && line.trim()))

  const text = [
    `Hi ${firstName},`,
    '',
    "That's a dinger. Thanks for your Dingersville order. We received your payment and order details.",
    '',
    `Order reference: ${reference}`,
    ...extras.map(row => `${row.name}: ${row.amount}`),
    ...(total ? [`Total paid: ${total}`] : []),
    '',
    'Your order:',
    ...items.map(item => `- ${item.productName} — ${item.variantTitle} × ${item.quantity}`),
    '',
    ...(address?.line1 ? ['Shipping to:', ...addressLines, ''] : []),
    "Everything is made to order. We'll get yours made and send it to the address above.",
    '',
    `Questions? Reply to this email or write to ${SUPPORT_EMAIL} with your order reference.`,
    '',
    'Dingersville',
    SITE_URL,
  ].join('\n')

  const label = `margin:0;font-family:${EMAIL.sans};font-size:11px;line-height:16px;letter-spacing:1.5px;text-transform:uppercase;color:${EMAIL.muted};`
  const body = `margin:0;font-family:${EMAIL.sans};font-size:15px;line-height:24px;color:${EMAIL.ink};`

  const itemRows = items.map(item => {
    const linePrice = typeof item.unitPriceCents === 'number' ? formatMoney(item.unitPriceCents * item.quantity, session.currency) : null
    const picture = isHttpsUrl(item.image)
      ? `<img src="${escapeHtml(item.image)}" width="72" height="72" alt="" style="display:block;width:72px;height:72px;border:1px solid ${EMAIL.line};background:#FFFFFF;object-fit:contain;">`
      : `<div style="width:72px;height:72px;border:1px solid ${EMAIL.line};background:#FFFFFF;"></div>`
    return `<tr>
<td width="72" valign="top" style="padding:16px 0;border-top:1px solid ${EMAIL.line};">${picture}</td>
<td valign="top" style="padding:16px 0 16px 16px;border-top:1px solid ${EMAIL.line};">
<p style="${body}font-weight:bold;">${escapeHtml(item.productName)}</p>
<p style="${body}font-size:14px;line-height:22px;color:${EMAIL.muted};">${escapeHtml(item.variantTitle)} &middot; Qty ${item.quantity}</p>
</td>
<td valign="top" align="right" style="padding:16px 0 16px 12px;border-top:1px solid ${EMAIL.line};white-space:nowrap;"><p style="${body}">${linePrice ? escapeHtml(linePrice) : ''}</p></td>
</tr>`
  }).join('')

  const extraRows = extras.map(row => `<tr><td colspan="2" style="padding:12px 0;border-top:1px solid ${EMAIL.line};"><p style="${label}">${row.name}</p></td>
<td align="right" style="padding:12px 0 12px 12px;border-top:1px solid ${EMAIL.line};white-space:nowrap;"><p style="${body}">${escapeHtml(row.amount)}</p></td></tr>`).join('')

  const totalRow = total
    ? `<tr><td colspan="2" style="padding:16px 0;border-top:1px solid ${EMAIL.line};"><p style="${label}">Total paid</p></td>
<td align="right" style="padding:16px 0 16px 12px;border-top:1px solid ${EMAIL.line};white-space:nowrap;"><p style="margin:0;font-family:${EMAIL.serif};font-size:22px;line-height:28px;color:${EMAIL.ink};">${escapeHtml(total)}</p></td></tr>`
    : ''

  const shipTo = address?.line1
    ? `<tr><td style="padding:24px 32px 0 32px;">
<p style="${label}padding-bottom:6px;">Shipping to</p>
<p style="${body}">${addressLines.map(line => escapeHtml(line)).join('<br>')}</p>
</td></tr>`
    : ''

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>Your Dingersville order ${reference}</title>
</head>
<body style="margin:0;padding:0;background-color:${EMAIL.cream};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${EMAIL.cream};">That&#39;s a dinger. We&#39;ve got your order, ${escapeHtml(firstName)}. Reference ${reference}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${EMAIL.cream}" style="background-color:${EMAIL.cream};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:${EMAIL.surface};border:1px solid ${EMAIL.line};">

<tr><td bgcolor="${EMAIL.fairway}" style="background-color:${EMAIL.fairway};padding:22px 32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding-right:12px;"><a href="${SITE_URL}" style="text-decoration:none;"><img src="${SITE_URL}/brand/dinger-don-nav.png" width="44" height="44" alt="" style="display:block;width:44px;height:44px;border:0;"></a></td>
<td valign="middle"><a href="${SITE_URL}" style="text-decoration:none;font-family:${EMAIL.serif};font-size:26px;line-height:30px;color:${EMAIL.cream};">Dingersville</a>
<p style="margin:2px 0 0 0;font-family:${EMAIL.sans};font-size:10px;line-height:14px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL.gold};">The Unofficial Country Club</p></td>
</tr></table>
</td></tr>

<tr><td style="padding:36px 32px 8px 32px;">
<p style="${label}color:${EMAIL.orangeDeep};">Order confirmed</p>
<h1 style="margin:10px 0 0 0;font-family:${EMAIL.serif};font-weight:normal;font-size:38px;line-height:42px;color:${EMAIL.ink};">That&#39;s a dinger.</h1>
<p style="${body}font-size:17px;line-height:27px;padding-top:14px;">Thanks, ${escapeHtml(firstName)}. We&#39;ve got your order and your payment.</p>
</td></tr>

<tr><td style="padding:20px 32px 0 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${EMAIL.cream}" style="background-color:${EMAIL.cream};border:1px solid ${EMAIL.line};"><tr>
<td style="padding:16px 20px;"><p style="${label}">Order reference</p>
<p style="margin:4px 0 0 0;font-family:${EMAIL.serif};font-size:24px;line-height:30px;color:${EMAIL.ink};">${reference}</p></td>
</tr></table>
</td></tr>

<tr><td style="padding:24px 32px 0 32px;">
<p style="${label}padding-bottom:10px;">Your order</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${itemRows}${extraRows}${totalRow}
<tr><td colspan="3" style="border-top:1px solid ${EMAIL.line};font-size:0;line-height:0;">&nbsp;</td></tr></table>
</td></tr>

${shipTo}
<tr><td style="padding:24px 32px 0 32px;">
<p style="${label}padding-bottom:6px;">What happens next</p>
<p style="${body}">Everything is made to order. We&#39;ll get yours made and send it to the address above.</p>
</td></tr>

<tr><td style="padding:28px 32px 36px 32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${EMAIL.orange}" style="background-color:${EMAIL.orange};">
<a href="${SITE_URL}/shop" style="display:inline-block;padding:14px 26px;font-family:${EMAIL.sans};font-size:12px;line-height:16px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${EMAIL.ink};text-decoration:none;">Back to the pro shop</a>
</td></tr></table>
<p style="${body}font-size:14px;line-height:22px;color:${EMAIL.muted};padding-top:22px;">Questions about your order? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color:${EMAIL.ink};">${SUPPORT_EMAIL}</a> with your order reference.</p>
</td></tr>

<tr><td bgcolor="${EMAIL.fairway}" align="center" style="background-color:${EMAIL.fairway};padding:24px 32px;">
<p style="margin:0;font-family:${EMAIL.serif};font-style:italic;font-size:20px;line-height:26px;color:${EMAIL.gold};">Golf&#39;s supposed to be fun.</p>
<p style="margin:8px 0 0 0;font-family:${EMAIL.sans};font-size:12px;line-height:18px;color:${EMAIL.cream};"><a href="${SITE_URL}" style="color:${EMAIL.cream};">dingersville.com</a></p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`

  return {
    to,
    subject: `Dingersville order received — ${reference}`,
    text,
    html,
  }
}

// What has already been done for this payment. The webhook keeps it in the
// PaymentIntent's metadata so a redelivered event does not repeat finished work.
export type FulfillmentLedger = {
  printifyOrderId?: string
  confirmationEmail?: 'sent' | 'failed'
}

export type FulfillmentResult = {
  orderId: string
  created: boolean
  email: 'sent' | 'already-sent' | 'failed'
  emailError?: string
}

export async function fulfillCheckoutSession(
  session: CheckoutSession,
  dependencies: {
    lookupProduct: ProductLookup
    createOrder: (payload: PrintifyOrderPayload) => Promise<{ orderId: string; created: boolean }>
    sendEmail: (message: ReturnType<typeof buildOrderConfirmationEmail>) => Promise<void>
    ledger?: FulfillmentLedger
    recordLedger?: (entry: FulfillmentLedger) => Promise<void>
  },
): Promise<FulfillmentResult> {
  // Build both up front: every validation failure happens before any side effect.
  const payload = buildPrintifyOrderPayload(session, dependencies.lookupProduct)
  const message = buildOrderConfirmationEmail(session, dependencies.lookupProduct)
  const ledger = dependencies.ledger ?? {}
  const record = async (entry: FulfillmentLedger) => {
    try {
      await dependencies.recordLedger?.(entry)
    } catch (err) {
      // Best effort. Printify's duplicate-external_id 409 still prevents a second order.
      console.error('Could not record fulfillment progress:', err instanceof Error ? err.message : 'unknown error')
    }
  }

  let order: { orderId: string; created: boolean }
  if (ledger.printifyOrderId) {
    order = { orderId: ledger.printifyOrderId, created: false }
  } else {
    order = await dependencies.createOrder(payload)
    await record({ printifyOrderId: order.orderId })
  }

  if (ledger.confirmationEmail === 'sent') {
    return { ...order, email: 'already-sent' }
  }

  // The order exists at this point. A mail problem must not turn the webhook into
  // a failure: that would make Stripe retry (and eventually disable) the endpoint
  // that fulfillment depends on.
  try {
    await dependencies.sendEmail(message)
  } catch (err) {
    await record({ confirmationEmail: 'failed' })
    return { ...order, email: 'failed', emailError: err instanceof Error ? err.message : 'unknown error' }
  }
  await record({ confirmationEmail: 'sent' })
  return { ...order, email: 'sent' }
}

export type PrintifyApprovalMode = 'manual' | 'automatic'

// The owner's declaration of how the Printify store submits orders (Printify ->
// Store settings -> Order settings -> Order submission). This code cannot read
// that setting, so it requires an explicit choice and refuses to run without one:
//   manual     Orders wait On hold until "Submit order" is clicked in Printify.
//   automatic  Printify sends each order to production by itself after its delay.
export function assertPrintifyApprovalMode(value: string | undefined): PrintifyApprovalMode {
  if (value !== 'manual' && value !== 'automatic') {
    throw new Error('PRINTIFY_ORDER_APPROVAL_MODE must be "manual" or "automatic", matching the Printify store setting')
  }
  return value
}

export async function createPrintifyOrder(
  payload: PrintifyOrderPayload,
  options: { token: string; shopId: string; fetcher?: typeof fetch },
): Promise<{ orderId: string; created: boolean }> {
  if (!options.token || !options.shopId) throw new Error('Printify API credentials are not configured')
  const response = await (options.fetcher ?? fetch)(
    `https://api.printify.com/v1/shops/${encodeURIComponent(options.shopId)}/orders.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${options.token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Dingersville/1.0',
      },
      body: JSON.stringify(payload),
    },
  )

  let result: {
    id?: string
    order?: { id?: string }
    code?: number
    message?: string
    errors?: { reason?: string; code?: number }
  } = {}
  try {
    result = await response.json() as typeof result
  } catch {
    // A non-JSON provider error is handled below without exposing its body.
  }

  if (response.status === 409) {
    const orderId = result.order?.id
    if (!orderId) throw new Error('Printify reported a duplicate order without an order ID')
    return { orderId, created: false }
  }
  if (!response.ok) {
    // Printify's code and reason name the rejected field (e.g. an unknown variant);
    // without them a failure cannot be diagnosed from the function log.
    const code = result.errors?.code ?? result.code
    const reason = (result.errors?.reason ?? result.message ?? '').slice(0, 300)
    const detail = [code !== undefined ? `code ${code}` : '', reason].filter(Boolean).join(': ')
    throw new Error(`Printify order creation failed with HTTP ${response.status}${detail ? ` (${detail})` : ''}`)
  }
  if (!result.id) throw new Error('Printify order creation returned no order ID')
  return { orderId: result.id, created: true }
}

export async function sendOrderConfirmationEmail(message: ReturnType<typeof buildOrderConfirmationEmail>) {
  const password = process.env.NEO_SMTP_PASSWORD
  if (!password) throw new Error('Order confirmation email is not configured: NEO_SMTP_PASSWORD is missing')
  const from = process.env.NEO_SMTP_USER || 'support@dingersville.com'
  const host = process.env.NEO_SMTP_HOST || 'smtp0001.neo.space'
  const port = Number(process.env.NEO_SMTP_PORT || 587)
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user: from, pass: password },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
  })
  await transporter.sendMail({
    from: `Dingersville <${from}>`,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  })
}
