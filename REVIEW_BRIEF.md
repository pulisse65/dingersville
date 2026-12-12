# Review brief: "The Unofficial Country Club" redesign

Branch `redesign/unofficial-country-club`, five commits, one per phase. It is
stacked on `fix/cart-not-cleared-after-checkout` (PR #6), so until #6 merges
the diff against `main` also shows that fix.

## What this is

A visual and UX overhaul of the storefront: one design system, new navigation,
homepage, shop, collections, product page, bag drawer and supporting pages.
Routes, product data and every backend integration are kept.

## What must not have changed

`git diff dc0e955 -- pages/api src/lib/cart.tsx src/lib/printify-orders.ts
src/lib/printify.ts src/lib/stripe-webhook-guards.ts src/lib/products.ts`
is empty. Please confirm, and check these three places where the redesign
touches the money path from the outside:

1. `src/lib/use-checkout.ts` is the old `handleCheckout` from `pages/cart.tsx`,
   moved so the drawer and bag page share it. Same endpoint, body and redirect.
2. `src/components/product/useVariantSelection.ts` and `QuickAdd.tsx` decide
   which `variantId` goes into the bag. A wrong variant here means the wrong
   item gets printed. Size is never preselected unless only one exists, and
   `resolveOnlyVariant` returns null rather than guess.
3. `pages/checkout/success.tsx` still retrieves the session and still redirects
   unless `payment_status === 'paid'`, but now passes only the amount and the
   `DING-` reference to the browser instead of the whole session.

## Where to look hardest

- Focus handling in `src/hooks/useOverlay.ts` (menu, search, filters, drawer,
  quick add, zoom all use it).
- `pages/shop.tsx`: the URL is the only filter state. Unknown query values are
  ignored, not applied.
- `src/lib/product-display.ts` `parseDescription`: drops supplier lines that
  were cut off mid-word. It must never invent text.
- `src/lib/collections.ts`: every product ID must map to exactly one
  collection (`tests/collections.test.mjs`).

## Verified

- `npx tsc --noEmit`, `npm test` (38 pass), `npm run build`.
- Lighthouse 12, mobile, production build on localhost, seven pages:
  accessibility 100, best practices 100, SEO 100 (bag page is noindex on
  purpose), performance 89-94, CLS 0, TBT 0-10 ms.
- No horizontal overflow and exactly one h1 on 12 pages at 320, 375, 390,
  768, 1024, 1440 and 1920 px.
- By hand in the browser: menu, search, filters and mobile filter sheet,
  product gallery, size validation, add to bag, quick add, drawer, remove,
  quantity, bag page, checkout request body.

## Not verified, or short of target

- LCP is 3.2-3.8 s under Lighthouse's simulated slow 4G against localhost; the
  target is 2.5 s. Needs measuring on the Netlify deploy preview.
- INP was not measured (needs field data).
- No real checkout was run from this branch. The order-confirmed page was not
  loaded with a live session.
- Screen readers were not used; only roles, names and focus order were checked.
- Supplier cost prices and SKUs still ship in the JS bundle through
  `src/lib/products.ts`. They are no longer in page JSON. Fixing the bundle
  means splitting that file, which is outside this redesign.

## Needs the owner, not the reviewer

Palette and fonts, collection names and which product sits in which,
Dinger Don copy, returns policy and delivery times (the shipping page states
neither), social links (none are shown), newsletter provider (the section has
no form), colour swatches (need real hex values).

Screenshots: `docs/redesign/`.
