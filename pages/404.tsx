import EmptyState from '@/components/shop/EmptyState'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import Seo from '@/components/ui/Seo'

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" noindex />
      <Container className="py-section-sm">
        <p className="eyebrow text-center text-orange-deep">Error 404 · Penalty stroke</p>
        <h1 className="mt-4 text-center text-display-lg">Well, that&rsquo;s out of bounds.</h1>
        <EmptyState title="This page isn’t on the course." body="The link may be old, or the page may have moved. Take a drop and play on.">
          <Button href="/" arrow>Back to the clubhouse</Button>
          <Button href="/shop" variant="outline">Shop all</Button>
        </EmptyState>
      </Container>
    </>
  )
}
