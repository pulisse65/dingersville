import { useCallback, useState } from 'react'
import type { LineItem } from './cart'

/**
 * Starts Stripe Checkout for the bag. This is the request the bag page has
 * always made (POST /api/checkout with the line items, then follow the returned
 * URL), lifted into a hook so the drawer and the bag page share it.
 */
export function useCheckout(items: LineItem[]) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkout = useCallback(async () => {
    if (loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${window.location.origin}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Checkout failed (${res.status})`)
      }
      const data = await res.json()
      if (data.url) {
        window.location.assign(data.url)
      } else {
        throw new Error('No checkout URL returned')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.')
    } finally {
      // Also reset on success, so the button works if the shopper comes back from Stripe.
      setLoading(false)
    }
  }, [items, loading])

  return { checkout, loading, error }
}
