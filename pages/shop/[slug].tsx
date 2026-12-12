import type { GetStaticPaths, GetStaticProps } from 'next'
import ProductCard from '@/components/ProductCard'
import ProductDetail from '@/components/product/ProductDetail'
import { TextLink } from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'
import { collectionForProduct } from '@/lib/collections'
import { parseDescription } from '@/lib/product-display'
import { PRODUCTS, byId } from '@/lib/products'

// Only the ID travels in page data. The product itself comes from the catalogue
// already in the bundle, so cost prices and SKUs are not repeated in the page JSON.
type Props = { id: string }

export default function ProductPage({ id }: Props) {
  const product = byId(id)
  if (!product) return null

  const collection = collectionForProduct(product.id)
  const related = (collection?.productIds ?? [])
    .filter(relatedId => relatedId !== product.id)
    .map(relatedId => byId(relatedId))
    .filter(item => item !== undefined)
    .slice(0, 4)
  const summary = parseDescription(product.description).intro[0]

  return (
    <>
      <Seo title={product.name} description={summary} path={`/shop/${product.id}`} image={product.image} />
      {/* Keyed so size and colour reset when moving between products. */}
      <ProductDetail key={product.id} product={product} />

      {collection && related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-line pb-section pt-section-sm">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div>
                <SectionLabel className="text-orange-deep">From {collection.name}</SectionLabel>
                <h2 id="related-heading" className="mt-4 text-display-md">Plays well with</h2>
              </div>
              <TextLink href={`/collections/${collection.slug}`}>View collection</TextLink>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {related.map(item => (
                <li key={item.id}><ProductCard product={item} showCollection={false} /></li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: PRODUCTS.map(product => ({ params: { slug: product.id } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const product = byId(params?.slug as string)
  if (!product) return { notFound: true }
  return { props: { id: product.id } }
}
