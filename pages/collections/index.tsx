import CollectionTiles from '@/components/home/CollectionTiles'
import { TextLink } from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'

export default function CollectionsPage() {
  return (
    <>
      <Seo title="Collections" description="Four ways to play: Course Essentials, Detroit Dingers, Out of Office and Questionable Golf." path="/collections" />
      <Container className="pb-section pt-10 lg:pt-14">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <SectionLabel className="text-orange-deep">Four ways to play</SectionLabel>
            <h1 className="mt-4 text-display-lg">Collections</h1>
          </div>
          <TextLink href="/shop">Shop everything</TextLink>
        </header>
        <div className="mt-10 lg:mt-14">
          <CollectionTiles headingLevel="h2" />
        </div>
      </Container>
    </>
  )
}
