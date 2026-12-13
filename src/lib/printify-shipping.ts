// What Printify will charge to ship a bag, asked before the customer pays so
// the same amount can be added to Stripe Checkout.
//
// This file has no imports on purpose, so `node --test` can load it directly.

export type ShippingQuoteItem = {
  printifyProductId: string
  printifyVariantId: number
  quantity: number
}

// 'unavailable'  Printify could not be reached or had a temporary problem. Trying again may work.
// 'rejected'     Printify refused the request (for example a product it no longer has). Trying again will not help.
export class ShippingQuoteError extends Error {
  kind: 'unavailable' | 'rejected'
  status?: number
  // A short machine-readable cause that is safe to show outside the server log.
  detail: string
  constructor(kind: 'unavailable' | 'rejected', message: string, status?: number, detail?: string) {
    super(message)
    this.name = 'ShippingQuoteError'
    this.kind = kind
    this.status = status
    this.detail = detail ?? (status !== undefined ? `printify_http_${status}` : kind)
  }
}

// A quote above this is treated as a fault rather than charged to a customer.
export const MAX_SHIPPING_CENTS = 20_000

// Orders are placed with Printify shipping_method 1 (standard), so the quote
// read here is the "standard" one. Only the country is sent: Stripe's hosted
// checkout collects the address after the session is created, and the shop
// ships to the US only.
export async function quoteStandardShipping(
  items: ShippingQuoteItem[],
  options: { token: string; shopId: string; fetcher?: typeof fetch; timeoutMs?: number; attempts?: number },
): Promise<number> {
  if (!options.token || !options.shopId) throw new ShippingQuoteError('rejected', 'Printify API credentials are not configured', undefined, 'not_configured')
  if (items.length === 0) throw new ShippingQuoteError('rejected', 'Shipping quote needs at least one item', undefined, 'no_items')
  for (const item of items) {
    if (!item.printifyProductId || !Number.isSafeInteger(item.printifyVariantId) || item.printifyVariantId <= 0 ||
      !Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new ShippingQuoteError('rejected', 'Shipping quote item is missing its exact Printify product variant', undefined, 'invalid_item')
    }
  }

  const body = JSON.stringify({
    line_items: items.map(item => ({
      product_id: item.printifyProductId,
      variant_id: item.printifyVariantId,
      quantity: item.quantity,
    })),
    address_to: { country: 'US' },
  })
  const attempts = Math.max(1, options.attempts ?? 2)
  const timeoutMs = options.timeoutMs ?? 4000
  let lastError: ShippingQuoteError | undefined

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await requestQuote(body, options, timeoutMs)
    } catch (err) {
      lastError = err instanceof ShippingQuoteError
        ? err
        : new ShippingQuoteError('unavailable', `Printify shipping quote could not be requested (${err instanceof Error ? err.name : 'unknown error'})`, undefined, 'no_response')
      if (lastError.kind === 'rejected') break
    }
  }
  throw lastError!
}

async function requestQuote(
  body: string,
  options: { token: string; shopId: string; fetcher?: typeof fetch },
  timeoutMs: number,
): Promise<number> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let response: Response
  let result: { standard?: unknown; code?: number; message?: string; errors?: { reason?: string; code?: number } } = {}
  try {
    response = await (options.fetcher ?? fetch)(
      `https://api.printify.com/v1/shops/${encodeURIComponent(options.shopId)}/orders/shipping.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${options.token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Dingersville/1.0',
        },
        body,
        signal: controller.signal,
      },
    )
    try {
      result = await response.json() as typeof result
    } catch {
      // A non-JSON provider reply is handled below without exposing its body.
    }
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    const code = result.errors?.code ?? result.code
    const reason = (result.errors?.reason ?? result.message ?? '').slice(0, 300)
    const detail = [code !== undefined ? `code ${code}` : '', reason].filter(Boolean).join(': ')
    const temporary = response.status === 429 || response.status >= 500
    throw new ShippingQuoteError(
      temporary ? 'unavailable' : 'rejected',
      `Printify shipping quote failed with HTTP ${response.status}${detail ? ` (${detail})` : ''}`,
      response.status,
      `printify_http_${response.status}${code !== undefined ? `_code_${code}` : ''}`,
    )
  }

  const cents = result.standard
  if (typeof cents !== 'number' || !Number.isSafeInteger(cents) || cents < 0 || cents > MAX_SHIPPING_CENTS) {
    throw new ShippingQuoteError('rejected', 'Printify shipping quote returned no usable standard rate', response.status, 'no_standard_rate')
  }
  return cents
}

// The single shipping line shown in Stripe Checkout. No delivery estimate is
// given because none has been agreed.
export function standardShippingOption(amountCents: number, currency: string) {
  if (!Number.isSafeInteger(amountCents) || amountCents < 0 || amountCents > MAX_SHIPPING_CENTS) {
    throw new Error('Shipping amount is not a usable number of cents')
  }
  return {
    shipping_rate_data: {
      type: 'fixed_amount' as const,
      display_name: 'Standard shipping',
      fixed_amount: { amount: amountCents, currency },
      tax_behavior: 'exclusive' as const,
      tax_code: 'txcd_92010001', // Stripe's "Shipping" tax code
    },
  }
}
