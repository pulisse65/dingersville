import type { GetStaticPaths, GetStaticProps } from 'next'
import Link from 'next/link'
import { TONE_CLASSES } from '@/components/home/CollectionTiles'
import ProductCard from '@/components/ProductCard'
import Container from '@/components/ui/Container'
import { ArrowRight } from '@/components/ui/icons'
import Seo from '@/components/ui/Seo'
import { COLLECTIONS, collectionBySlug } from '@/lib/collections'
import { byId } from '@/lib/products'
import { cn } from '@/lib/utils'

type Props = { slug: string }

export default function CollectionPage({ slug }: Props) {
  const collection = collectionBySlug(slug)
  if (!collection) return null
  const products = collection.productIds.map(id => byId(id)).filter(product => product !== undefined)
  const others = COLLECTIONS.filter(other => other.slug !== collection.slug)

  return (
    <>
      <Seo title={collection.name} description={collection.blurb} path={`/collections/${collection.slug}`} image={products[0]?.image} />
      <header className={cn('grain', TONE_CLASSES[collection.tone])}>
        <Container className="relative z-10 py-section-sm">
          <nav aria-label="Breadcrumb" className="text-sm opacity-80">
            <ol className="flex items-center gap-x-2">
              <li><Link href="/collections" className="link-underline inline-flex min-h-11 items-center pb-0.5">Collections</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{collection.name}</li>
            </ol>
          </nav>
          <p className="eyebrow mt-6 opacity-80">Collection No. {collection.number} · {products.length} pieces</p>
          <h1 className="mt-4 text-display-xl">{collection.name}</h1>
          <p className="mt-5 max-w-xl text-lead opacity-85">{collection.blurb}</p>
        </Container>
      </header>

      <Container className="py-section-sm">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <li key={product.id}><ProductCard product={product} priority={index < 4} headingLevel="h2" showCollection={false} /></li>
          ))}
        </ul>
      </Container>

      <Container as="nav" aria-label="Other collections" className="pb-section">
        <ul className="border-t border-ink/15">
          {others.map(other => (
            <li key={other.slug} className="border-b border-ink/15">
              <Link href={`/collections/${other.slug}`} className="group flex min-h-16 items-center justify-between gap-6 py-4">
                <span className="flex items-baseline gap-5">
                  <span className="eyebrow text-muted">No. {other.number}</span>
                  <span className="display text-display-sm transition-transform duration-base ease-club group-hover:translate-x-1">{other.name}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-base ease-club group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  )
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: COLLECTIONS.map(collection => ({ params: { slug: collection.slug } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const collection = collectionBySlug(params?.slug as string)
  if (!collection) return { notFound: true }
  return { props: { slug: collection.slug } }
}
