import test from 'node:test'
import assert from 'node:assert/strict'
import { quoteStandardShipping, standardShippingOption, ShippingQuoteError, MAX_SHIPPING_CENTS } from '../src/lib/printify-shipping.ts'

const items = [
  { printifyProductId: 'printify-towel', printifyVariantId: 112488, quantity: 1 },
  { printifyProductId: 'printify-hoodie', printifyVariantId: 70001, quantity: 2 },
]
const credentials = { token: 'test-printify-token', shopId: 'test-shop-42' }
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status })

test('asks Printify for the standard shipping cost of the exact bag', async () => {
  let request
  const cents = await quoteStandardShipping(items, {
    ...credentials,
    fetcher: async (url, init) => {
      request = { url, init }
      return reply({ standard: 879, express: 2999 })
    },
  })

  assert.equal(cents, 879)
  assert.equal(request.url, 'https://api.printify.com/v1/shops/test-shop-42/orders/shipping.json')
  assert.equal(request.init.method, 'POST')
  assert.equal(request.init.headers.Authorization, 'Bearer test-printify-token')
  assert.deepEqual(JSON.parse(request.init.body), {
    line_items: [
      { product_id: 'printify-towel', variant_id: 112488, quantity: 1 },
      { product_id: 'printify-hoodie', variant_id: 70001, quantity: 2 },
    ],
    address_to: { country: 'US' },
  })
})

test('accepts free shipping when Printify quotes zero', async () => {
  assert.equal(await quoteStandardShipping(items, { ...credentials, fetcher: async () => reply({ standard: 0 }) }), 0)
})

test('tries once more after a temporary Printify problem', async () => {
  let calls = 0
  const cents = await quoteStandardShipping(items, {
    ...credentials,
    fetcher: async () => (++calls === 1 ? reply({ message: 'busy' }, 503) : reply({ standard: 479 })),
  })
  assert.equal(cents, 479)
  assert.equal(calls, 2)

  calls = 0
  const afterNetworkError = await quoteStandardShipping(items, {
    ...credentials,
    fetcher: async () => {
      if (++calls === 1) throw new TypeError('fetch failed')
      return reply({ standard: 479 })
    },
  })
  assert.equal(afterNetworkError, 479)
})

test('reports Printify as unavailable when it keeps failing, without retrying forever', async () => {
  let calls = 0
  await assert.rejects(
    quoteStandardShipping(items, { ...credentials, fetcher: async () => { calls++; return reply({}, 429) } }),
    err => err instanceof ShippingQuoteError && err.kind === 'unavailable' && err.status === 429,
  )
  assert.equal(calls, 2)
})

test('gives up when Printify does not answer in time', async () => {
  const never = (url, init) => new Promise((resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
  })
  await assert.rejects(
    quoteStandardShipping(items, { ...credentials, fetcher: never, timeoutMs: 10 }),
    err => err instanceof ShippingQuoteError && err.kind === 'unavailable',
  )
})

test('does not retry a request Printify rejects, and keeps its reason for the log', async () => {
  let calls = 0
  await assert.rejects(
    quoteStandardShipping(items, {
      ...credentials,
      fetcher: async () => { calls++; return reply({ code: 0, message: 'Product with id "x" is missing.' }, 404) },
    }),
    err => err instanceof ShippingQuoteError && err.kind === 'rejected' && err.status === 404 && err.detail === 'printify_http_404_code_0' && /HTTP 404 \(code 0: Product with id "x" is missing\.\)/.test(err.message),
  )
  assert.equal(calls, 1)
})

test('never charges a quote that is missing, fractional, negative or absurd', async () => {
  for (const body of [{}, { express: 900 }, { standard: '479' }, { standard: 4.79 }, { standard: -1 }, { standard: MAX_SHIPPING_CENTS + 1 }, { standard: null }]) {
    await assert.rejects(
      quoteStandardShipping(items, { ...credentials, fetcher: async () => reply(body) }),
      err => err instanceof ShippingQuoteError && err.kind === 'rejected',
      JSON.stringify(body),
    )
  }
})

test('refuses to ask without credentials or exact variants, and never calls Printify', async () => {
  const fetcher = async () => { throw new Error('must not be called') }
  await assert.rejects(quoteStandardShipping(items, { token: '', shopId: 'x', fetcher }), err => err instanceof ShippingQuoteError && err.detail === 'not_configured')
  await assert.rejects(quoteStandardShipping([], { ...credentials, fetcher }), ShippingQuoteError)
  await assert.rejects(quoteStandardShipping([{ printifyProductId: 'p', printifyVariantId: NaN, quantity: 1 }], { ...credentials, fetcher }), ShippingQuoteError)
  await assert.rejects(quoteStandardShipping([{ printifyProductId: 'p', printifyVariantId: 5, quantity: 0 }], { ...credentials, fetcher }), ShippingQuoteError)
})

test('builds one Stripe shipping line, taxed as shipping', () => {
  assert.deepEqual(standardShippingOption(879, 'usd'), {
    shipping_rate_data: {
      type: 'fixed_amount',
      display_name: 'Standard shipping',
      fixed_amount: { amount: 879, currency: 'usd' },
      tax_behavior: 'exclusive',
      tax_code: 'txcd_92010001',
    },
  })
  assert.throws(() => standardShippingOption(4.79, 'usd'))
  assert.throws(() => standardShippingOption(-1, 'usd'))
})
