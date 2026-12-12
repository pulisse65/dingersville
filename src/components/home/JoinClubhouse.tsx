import Button from '../ui/Button'
import Container from '../ui/Container'
import SectionLabel from '../ui/SectionLabel'

/**
 * Closing band. The brief calls for an email signup here, but the site has no
 * mailing-list provider yet, so no form is shown: a signup box that does not
 * actually subscribe anyone would be a fake feature. When a provider exists,
 * add the form here and post to it.
 */
export default function JoinClubhouse() {
  return (
    <section aria-labelledby="clubhouse-heading" className="on-dark grain bg-ink text-cream">
      <Container className="relative z-10 py-section text-center">
        <SectionLabel rule={false} className="justify-center text-gold">Membership is free</SectionLabel>
        <h2 id="clubhouse-heading" className="mx-auto mt-5 max-w-4xl text-display-xl">
          Join the unofficial <em className="font-normal italic text-gold">country club.</em>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-lead text-cream/75">
          No dues, no waiting list, no one checking if your shirt is tucked in. Pick something loud and we&rsquo;ll see you on the first tee.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button href="/shop" size="lg" arrow>Shop all</Button>
          <Button href="/contact" size="lg" variant="outline-light">Say hello</Button>
        </div>
      </Container>
    </section>
  )
}
