import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPrintifyOrderPayload, buildOrderConfirmationEmail, createPrintifyOrder, fulfillCheckoutSession, assertPrintifyApprovalMode } from '../src/lib/printify-orders.ts'

const paidSession = {
  id: 'cs_test_dingersville_123',
  payment_status: 'paid',
  customer_details: {
    email: 'customer@example.com',
    name: 'Casey Customer',
    phone: '555-0100',
  },
  shipping_details: {
    name: 'Casey Customer',
    address: {
      line1: '123 Fairway Ave',
      line2: 'Unit 4',
      city: 'Detroit',
      state: 'MI',
      postal_code: '48201',
      country: 'US',
    },
  },
  metadata: {
    items: JSON.stringify([{ p: 'hat-001', v: '118705', q: 2 }]),
  },
}

const cap = {
  id: 'hat-001',
  name: 'Dinger Cap',
  printifyId: '68ce1e546d18a047f20632be',
  variants: [{ id: '118705', title: 'Dark Navy / L/XL' }],
}
const findProduct = (id) => id === cap.id ? cap : undefined

test('maps a paid selection to the exact existing Printify product and variant', () => {
  assert.deepEqual(buildPrintifyOrderPayload(paidSession, findProduct), {
    external_id: 'cs_test_dingersville_123',
    line_items: [{
      product_id: '68ce1e546d18a047f20632be',
      variant_id: 118705,
      quantity: 2,
      external_id: 'cs_test_dingersville_123:1',
    }],
    shipping_method: 1,
    send_shipping_notification: false,
    address_to: {
      first_name: 'Casey',
      last_name: 'Customer',
      email: 'customer@example.com',
      phone: '555-0100',
      country: 'US',
      region: 'MI',
      address1: '123 Fairway Ave',
      address2: 'Unit 4',
      city: 'Detroit',
      zip: '48201',
    },
  })
})

test('does not create a Printify order for an unpaid Checkout Session', () => {
  assert.throws(
    () => buildPrintifyOrderPayload({ ...paidSession, payment_status: 'unpaid' }, findProduct),
    /not paid/,
  )
})

test('rejects an unknown or mismatched Printify variant instead of using the default', () => {
  const invalid = {
    ...paidSession,
    metadata: { items: JSON.stringify([{ p: 'hat-001', v: 'not-a-variant', q: 1 }]) },
  }
  assert.throws(() => buildPrintifyOrderPayload(invalid, findProduct), /invalid variant/)
})

test('escapes customer-provided content in the confirmation email', () => {
  const session = {
    ...paidSession,
    shipping_details: {
      ...paidSession.shipping_details,
      name: '<script>alert(1)</script> Casey',
    },
  }
  const email = buildOrderConfirmationEmail(session, findProduct)
  assert.equal(email.to, 'customer@example.com')
  assert.match(email.subject, /Dingersville order received/)
  assert.match(email.html, /&lt;script&gt;/)
  assert.doesNotMatch(email.html, /<script>/)
  assert.match(email.text, /Dark Navy/)
})

test('submits the order with a stable session external ID and bearer authentication', async () => {
  const payload = buildPrintifyOrderPayload(paidSession, findProduct)
  let request
  const result = await createPrintifyOrder(payload, {
    token: 'test-printify-token',
    shopId: 'test-shop-42',
    fetcher: async (url, init) => {
      request = { url, init }
      return new Response(JSON.stringify({ id: 'printify-order-123' }), { status: 201 })
    },
  })

  assert.equal(result.orderId, 'printify-order-123')
  assert.equal(result.created, true)
  assert.equal(request.url, 'https://api.printify.com/v1/shops/test-shop-42/orders.json')
  assert.equal(request.init.headers.Authorization, 'Bearer test-printify-token')
  assert.equal(JSON.parse(request.init.body).external_id, paidSession.id)
})

test('treats Printify duplicate-external-ID response as an existing order, not a retryable duplicate', async () => {
  const payload = buildPrintifyOrderPayload(paidSession, findProduct)
  const result = await createPrintifyOrder(payload, {
    token: 'test-printify-token',
    shopId: 'test-shop-42',
    fetcher: async () => new Response(JSON.stringify({ order: { id: 'printify-order-existing' } }), { status: 409 }),
  })

  assert.deepEqual(result, { orderId: 'printify-order-existing', created: false })
})

// Stripe API 2025-03-31.basil moved shipping_details under collected_information.
// A webhook endpoint on that version (or later) delivers this shape no matter
// which API version the server's SDK client pins.
const { shipping_details: legacyShipping, ...sessionWithoutLegacyShipping } = paidSession
const basilSession = {
  ...sessionWithoutLegacyShipping,
  collected_information: { shipping_details: legacyShipping },
}

test('reads the shipping address from a basil-or-later Checkout Session payload', () => {
  assert.equal(basilSession.shipping_details, undefined)
  assert.deepEqual(
    buildPrintifyOrderPayload(basilSession, findProduct),
    buildPrintifyOrderPayload(paidSession, findProduct),
  )
  assert.equal(buildOrderConfirmationEmail(basilSession, findProduct).to, 'customer@example.com')
})

test('still refuses a session that has no shipping address in either location', () => {
  assert.throws(
    () => buildPrintifyOrderPayload(sessionWithoutLegacyShipping, findProduct),
    /incomplete shipping address/,
  )
})

test('reports why Printify rejected an order, not only the status code', async () => {
  const payload = buildPrintifyOrderPayload(paidSession, findProduct)
  await assert.rejects(
    createPrintifyOrder(payload, {
      token: 'test-printify-token',
      shopId: 'test-shop-42',
      fetcher: async () => new Response(JSON.stringify({
        status: 'error',
        code: 8103,
        message: 'Validation failed.',
        errors: { reason: 'line_items.0.variant_id is invalid', code: 8103 },
      }), { status: 400 }),
    }),
    /HTTP 400 \(code 8103: line_items\.0\.variant_id is invalid\)/,
  )
})

test('a failed confirmation email does not fail fulfillment once the order exists', async () => {
  const recorded = []
  const result = await fulfillCheckoutSession(paidSession, {
    lookupProduct: findProduct,
    createOrder: async () => ({ orderId: 'printify-order-123', created: true }),
    sendEmail: async () => { throw new Error('SMTP unavailable') },
    recordLedger: async entry => { recorded.push(entry) },
  })

  assert.deepEqual(result, {
    orderId: 'printify-order-123',
    created: true,
    email: 'failed',
    emailError: 'SMTP unavailable',
  })
  assert.deepEqual(recorded, [{ printifyOrderId: 'printify-order-123' }, { confirmationEmail: 'failed' }])
})

test('a redelivered event reuses the recorded order and only retries the email', async () => {
  let printifyCreates = 0
  let emailAttempts = 0
  const recorded = []
  const result = await fulfillCheckoutSession(paidSession, {
    lookupProduct: findProduct,
    createOrder: async () => { printifyCreates += 1; return { orderId: 'should-not-be-used', created: true } },
    sendEmail: async () => { emailAttempts += 1 },
    ledger: { printifyOrderId: 'printify-order-123' },
    recordLedger: async entry => { recorded.push(entry) },
  })

  assert.deepEqual(result, { orderId: 'printify-order-123', created: false, email: 'sent' })
  assert.equal(printifyCreates, 0)
  assert.equal(emailAttempts, 1)
  assert.deepEqual(recorded, [{ confirmationEmail: 'sent' }])
})

test('a redelivered event after full success creates nothing and sends nothing', async () => {
  let sideEffects = 0
  const result = await fulfillCheckoutSession(paidSession, {
    lookupProduct: findProduct,
    createOrder: async () => { sideEffects += 1; return { orderId: 'x', created: true } },
    sendEmail: async () => { sideEffects += 1 },
    ledger: { printifyOrderId: 'printify-order-123', confirmationEmail: 'sent' },
  })

  assert.deepEqual(result, { orderId: 'printify-order-123', created: false, email: 'already-sent' })
  assert.equal(sideEffects, 0)
})

test('an order that cannot be validated causes no order and no email', async () => {
  let sideEffects = 0
  await assert.rejects(
    fulfillCheckoutSession(sessionWithoutLegacyShipping, {
      lookupProduct: findProduct,
      createOrder: async () => { sideEffects += 1; return { orderId: 'x', created: true } },
      sendEmail: async () => { sideEffects += 1 },
    }),
    /incomplete shipping address/,
  )
  assert.equal(sideEffects, 0)
})

test('fulfillment still succeeds when progress cannot be recorded', async () => {
  const result = await fulfillCheckoutSession(paidSession, {
    lookupProduct: findProduct,
    createOrder: async () => ({ orderId: 'printify-order-123', created: true }),
    sendEmail: async () => {},
    recordLedger: async () => { throw new Error('metadata write not permitted') },
  })
  assert.deepEqual(result, { orderId: 'printify-order-123', created: true, email: 'sent' })
})

test('requires the Printify order approval mode to be declared before fulfilling', () => {
  assert.throws(() => assertPrintifyApprovalMode(undefined), /must be "manual" or "automatic"/)
  assert.throws(() => assertPrintifyApprovalMode(''), /must be "manual" or "automatic"/)
  assert.throws(() => assertPrintifyApprovalMode('Automatic'), /must be "manual" or "automatic"/)
  assert.equal(assertPrintifyApprovalMode('manual'), 'manual')
  assert.equal(assertPrintifyApprovalMode('automatic'), 'automatic')
})

test('the confirmation email shows the reference, items and address, and survives missing display data', () => {
  const withExtras = buildOrderConfirmationEmail(
    { ...paidSession, amount_total: 6498, currency: 'usd' },
    id => ({ ...findProduct(id), image: 'https://images.example.com/cap.jpg', priceCents: 2999 }),
  )
  const reference = `DING-${paidSession.id.slice(-8).toUpperCase()}`
  assert.match(withExtras.subject, new RegExp(reference))
  assert.match(withExtras.html, new RegExp(reference))
  assert.match(withExtras.html, /Total paid/)
  assert.match(withExtras.html, /\$64\.98/)
  assert.match(withExtras.html, /\$59\.98/) // 2 caps at $29.99
  assert.match(withExtras.html, /src="https:\/\/images\.example\.com\/cap\.jpg"/)
  assert.match(withExtras.text, /Total paid: \$64\.98/)
  assert.match(withExtras.text, new RegExp(paidSession.shipping_details.address.line1))

  // No price, no picture, no total: still a complete email, and nothing invented.
  const bare = buildOrderConfirmationEmail(paidSession, findProduct)
  assert.match(bare.html, new RegExp(reference))
  assert.doesNotMatch(bare.html, /Total paid/)
  assert.doesNotMatch(bare.html, /<img[^>]+images\.example\.com/)
  assert.doesNotMatch(bare.html, /undefined|null|NaN/)
  assert.doesNotMatch(bare.text, /undefined|null|NaN/)

  // An image that is not https is never put in the email.
  const unsafe = buildOrderConfirmationEmail(paidSession, id => ({ ...findProduct(id), image: 'javascript:alert(1)' }))
  assert.doesNotMatch(unsafe.html, /javascript:/)
})

test('the confirmation email lists shipping and tax only when they were charged', () => {
  const charged = buildOrderConfirmationEmail(
    { ...paidSession, amount_total: 6936, currency: 'usd', total_details: { amount_shipping: 479, amount_tax: 459 } },
    findProduct,
  )
  assert.match(charged.html, /Shipping<\/p>[\s\S]*\$4\.79/)
  assert.match(charged.html, /Tax<\/p>[\s\S]*\$4\.59/)
  assert.match(charged.text, /Shipping: \$4\.79\nTax: \$4\.59\nTotal paid: \$69\.36/)

  const none = buildOrderConfirmationEmail(
    { ...paidSession, amount_total: 5998, currency: 'usd', total_details: { amount_shipping: 0, amount_tax: 0 } },
    findProduct,
  )
  assert.doesNotMatch(none.text, /Shipping:|Tax:/)
  assert.doesNotMatch(none.html, />Shipping<\/p>|>Tax<\/p>/)
})
