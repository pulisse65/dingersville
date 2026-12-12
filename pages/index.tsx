import type { GetStaticProps } from 'next'
import Hero from '@/components/home/Hero'
import Marquee from '@/components/home/Marquee'
import LatestDrop from '@/components/home/LatestDrop'
import CollectionTiles from '@/components/home/CollectionTiles'
import MeetDingerDon from '@/components/home/MeetDingerDon'
import LifeInDingersville from '@/components/home/LifeInDingersville'
import JoinClubhouse from '@/components/home/JoinClubhouse'
import { TextLink } from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'
import { newestFirst } from '@/lib/collections'
import { isOnBodyShot } from '@/lib/product-display'
import { PRODUCTS, byId } from '@/lib/products'

type Props = {
  latestIds: string[]
  looks: Array<{ id: string; src: string }>
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const newest = newestFirst(PRODUCTS)
  // One worn photo per product, newest first, for the "Life in Dingersville" strip.
  const looks = newest
    .map(product => ({ id: product.id, src: (product.images ?? []).map(image => image.src).find(isOnBodyShot) }))
    .filter((look): look is { id: string; src: string } => Boolean(look.src))
    .slice(0, 4)
  return { props: { latestIds: newest.slice(0, 4).map(product => product.id), looks } }
}

export default function HomePage({ latestIds, looks }: Props) {
  const latest = latestIds.map(id => byId(id)).filter(product => product !== undefined)
  const lookProducts = looks.flatMap(look => {
    const product = byId(look.id)
    return product ? [{ product, src: look.src }] : []
  })

  return (
    <>
      <Seo path="/" />
      <Hero />
      <Marquee />
      <LatestDrop products={latest} />
      <section aria-labelledby="collections-heading" className="pb-section">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <SectionLabel className="text-orange-deep">Four ways to play</SectionLabel>
              <h2 id="collections-heading" className="mt-4 text-display-lg">Shop by collection</h2>
            </div>
            <TextLink href="/collections">All collections</TextLink>
          </div>
          <div className="mt-10 lg:mt-14">
            <CollectionTiles />
          </div>
        </Container>
      </section>
      <MeetDingerDon />
      <LifeInDingersville looks={lookProducts} />
      <JoinClubhouse />
    </>
  )
}
