import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useBagUI } from '@/lib/bag-ui'
import { useCart } from '@/lib/cart'
import { collectionForProduct } from '@/lib/collections'
import { fitGuidance } from '@/lib/fit-guidance'
import { displayCategory, displayTagline, parseDescription } from '@/lib/product-display'
import type { Product } from '@/lib/products'
import { SITE } from '@/lib/site'
import Button from '../ui/Button'
import Container from '../ui/Container'
import Price from '../ui/Price'
import Accordion from './Accordion'
import Gallery from './Gallery'
import OptionPicker from './OptionPicker'
import { useVariantSelection } from './useVariantSelection'

/** Photos for the chosen colour (same rule the page has always used), capped to keep the gallery usable. */
function photosFor(product: Product, color: string): string[] {
  const all = product.images?.length ? product.images : [{ src: product.image, variantIds: [] as number[] }]
  const matching = color === 'Multi'
    ? all
    : all.filter(image => image.variantIds.length === 0 || image.variantIds.some(id => {
        const variant = product.variants?.find(item => item.id === String(id))
        return variant?.color.toLowerCase().includes(color.toLowerCase()) || variant?.title.toLowerCase().includes(color.toLowerCase())
      }))
  const chosen = matching.length ? matching : all
  return [...new Set(chosen.map(image => image.src))].slice(0, 10)
}

export default function ProductDetail({ product }: { product: Product }) {
  const { addToCart } = useCart()
  const { announceAdded } = useBagUI()
  const selection = useVariantSelection(product)
  const [sizeError, setSizeError] = useState(false)
  const [stickyVisible, setStickyVisible] = useState(false)
  const addButton = useRef<HTMLDivElement>(null)

  const photos = useMemo(() => photosFor(product, selection.color), [product, selection.color])
  const description = useMemo(() => parseDescription(product.description), [product.description])
  const collection = collectionForProduct(product.id)
  const category = displayCategory(product)
  const tagline = displayTagline(product)
  const fit = fitGuidance(product)
  const alt = `${product.name}${selection.hasColorChoice ? ` in ${selection.color}` : ''}`

  // The mobile bar appears only once the main button has scrolled out of view.
  useEffect(() => {
    const element = addButton.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Lets the global support widget sit above the sticky bar only while it is shown.
  useEffect(() => {
    const root = document.documentElement
    if (stickyVisible) root.dataset.stickyBag = 'true'
    else delete root.dataset.stickyBag
    return () => {
      delete root.dataset.stickyBag
    }
  }, [stickyVisible])

  const add = () => {
    if (!selection.canAdd) {
      setSizeError(true)
      const sizeGroup = document.getElementById('pdp-size')
      sizeGroup?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      sizeGroup?.focus({ preventScroll: true })
      return
    }
    addToCart(product.id, selection.size, selection.color, selection.variantId)
    setSizeError(false)
    announceAdded(product.id)
  }

  const addLabel = selection.size
    ? selection.canAdd ? 'Add to bag' : 'Unavailable in this size and color'
    : 'Select a size'

  return (
    <Container className="pb-section pt-6 lg:pt-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li><Link href="/shop" className="link-underline inline-flex min-h-11 items-center pb-0.5 hover:text-ink">Shop</Link></li>
          {collection && (
            <>
              <li aria-hidden="true">/</li>
              <li><Link href={`/collections/${collection.slug}`} className="link-underline inline-flex min-h-11 items-center pb-0.5 hover:text-ink">{collection.name}</Link></li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-2 grid gap-x-12 gap-y-8 lg:mt-4 lg:grid-cols-12 xl:gap-x-20">
        <div className="lg:col-span-7">
          {/* Remount on colour change so the gallery returns to its first photo. */}
          <Gallery key={selection.color} images={photos} alt={alt} />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow text-muted">{collection ? collection.name : category.label}</p>
            <h1 className="mt-3 text-display-md">{product.name}</h1>
            <Price cents={product.priceCents} className="mt-3 block text-xl font-medium" />
            {tagline && <p className="display mt-4 text-xl italic text-ink/80">{tagline}</p>}
            {description.intro[0] && <p className="mt-4 max-w-prose leading-relaxed text-ink/80">{description.intro[0]}</p>}

            <div className="mt-8">
              <OptionPicker selection={selection} idPrefix="pdp" sizeError={sizeError} />
            </div>

            <div ref={addButton} className="mt-8">
              <Button
                size="lg"
                fullWidth
                onClick={add}
                aria-disabled={Boolean(selection.size) && !selection.canAdd}
                className="justify-between"
              >
                <span>{addLabel}</span>
                <Price cents={product.priceCents} />
              </Button>
              <p aria-live="polite" className="sr-only">{sizeError && !selection.size ? 'Select a size before adding to your bag.' : ''}</p>
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
              <li>Made to order</li>
              <li aria-hidden="true">·</li>
              <li>Shipping within the US</li>
              <li aria-hidden="true">·</li>
              <li>Secure checkout</li>
            </ul>

            <div className="mt-8 border-t border-ink/15">
              {(description.intro.length > 1 || description.sections.some(section => !/care/i.test(section.title))) && (
                <Accordion title="Details" defaultOpen>
                  {description.intro.slice(1).map(paragraph => <p key={paragraph} className="mb-3">{paragraph}</p>)}
                  {description.sections.filter(section => !/care/i.test(section.title)).map(section => (
                    <div key={section.title}>
                      <p className="font-medium text-ink">{section.title}</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {section.items.map(item => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </Accordion>
              )}
              {fit && (
                <Accordion title="Fit & sizing">
                  <p>{fit}</p>
                  <p className="mt-3">
                    Fit varies by style, and we don&rsquo;t claim every piece runs true to size. Want exact garment measurements before you order?{' '}
                    <a href={`mailto:${SITE.supportEmail}?subject=${encodeURIComponent(`Sizing: ${product.name}`)}`} className="font-medium text-ink underline underline-offset-4">Email us</a>.
                  </p>
                </Accordion>
              )}
              {description.sections.filter(section => /care/i.test(section.title)).map(section => (
                <Accordion key={section.title} title="Care">
                  <ul className="list-disc space-y-1 pl-5">
                    {section.items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </Accordion>
              ))}
              <Accordion title="Made to order">
                <p>
                  Nothing here sits in a warehouse. Your piece is printed and made for you after you order, then shipped
                  straight to the address you give at checkout. You&rsquo;ll get an order confirmation by email.
                </p>
              </Accordion>
              <Accordion title="Shipping & returns">
                <p>
                  We currently ship to addresses in the United States. Shipping and tax are calculated at checkout.
                  Something not right with an order? <Link href="/shipping-returns" className="font-medium text-ink underline underline-offset-4">See shipping &amp; returns</Link>.
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky add-to-bag */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 px-gutter pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-base ease-club lg:hidden ${stickyVisible ? 'translate-y-0' : 'translate-y-full'}`}
        aria-hidden={!stickyVisible}
      >
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{product.name}</p>
            <p className="text-sm text-muted">
              <Price cents={product.priceCents} />{selection.size ? ` · ${selection.size}` : ''}
            </p>
          </div>
          <Button onClick={add} tabIndex={stickyVisible ? 0 : -1}>{selection.size ? 'Add to bag' : 'Select size'}</Button>
        </div>
      </div>
    </Container>
  )
}
