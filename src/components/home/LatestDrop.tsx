import type { Product } from '@/lib/products'
import ProductCard from '../ProductCard'
import { TextLink } from '../ui/Button'
import Container from '../ui/Container'
import Reveal from '../ui/Reveal'
import SectionLabel from '../ui/SectionLabel'

export default function LatestDrop({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="latest-drop-heading" className="py-section">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <SectionLabel className="text-orange-deep">Fresh off the first tee</SectionLabel>
            <h2 id="latest-drop-heading" className="mt-4 text-display-lg">The latest drop</h2>
          </div>
          <TextLink href="/shop?sort=newest">Shop all new</TextLink>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-14 lg:grid-cols-4">
          {products.map((product, index) => (
            <Reveal as="li" key={product.id} delay={index * 70}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  )
}
