import { useState } from 'react'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'
import { SITE } from '@/lib/site'

const field =
  'mt-2 w-full rounded-brand border border-ink/25 bg-surface px-4 py-3 text-base text-ink placeholder:text-muted/70 transition-colors duration-fast hover:border-ink focus:border-ink'
const label = 'eyebrow block'

export default function ContactPage() {
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'error' | 'success'>('idle')
  const [formData, setFormData] = useState({ name: '', email: '', message: '', interest: '' })

  // Same request the contact form has always made.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormState('submitting')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      setFormState(res.ok ? 'success' : 'error')
    } catch {
      setFormState('error')
    }
  }

  return (
    <>
      <Seo title="Contact" description="Questions, wholesale inquiries, or just want to say hey. Get in touch with Dingersville." path="/contact" />
      <Container className="pb-section pt-10 lg:pt-14">
        <header className="max-w-3xl">
          <SectionLabel className="text-orange-deep">The front desk</SectionLabel>
          <h1 className="mt-4 text-display-lg">Say hello.</h1>
          <p className="mt-5 text-lead text-ink/80">
            Questions, wholesale inquiries, or just want to say hey. We&rsquo;d love to hear from you.
          </p>
        </header>

        <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {formState === 'success' ? (
              <div role="status" className="rounded-brand border border-line bg-surface p-8">
                <h2 className="text-display-sm">Got it. Thanks for writing.</h2>
                <p className="mt-3 text-ink/80">We aim to reply within 1-2 business days.</p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setFormData({ name: '', email: '', message: '', interest: '' })
                    setFormState('idle')
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {formState === 'error' && (
                  <div role="alert" className="rounded-brand border border-terracotta/50 bg-terracotta/10 p-4 text-[0.9375rem]">
                    <p className="font-semibold">That one didn&rsquo;t go through.</p>
                    <p className="mt-1">
                      Your message is still below. Try again, or email{' '}
                      <a href={`mailto:${SITE.supportEmail}`} className="font-medium underline underline-offset-4">{SITE.supportEmail}</a> directly.
                    </p>
                  </div>
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className={label}>Name</label>
                    <input
                      id="name" name="name" type="text" autoComplete="name" spellCheck={false} required
                      value={formData.name}
                      onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                      className={field}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className={label}>Email</label>
                    <input
                      id="email" name="email" type="email" autoComplete="email" spellCheck={false} required
                      value={formData.email}
                      onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                      className={field}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="interest" className={label}>What&rsquo;s it about? <span className="font-normal normal-case tracking-normal text-muted">(optional)</span></label>
                  <select
                    id="interest" name="interest"
                    value={formData.interest}
                    onChange={e => setFormData(f => ({ ...f, interest: e.target.value }))}
                    className={field}
                  >
                    <option value="">Select a topic…</option>
                    <option value="products">Product questions / sizing</option>
                    <option value="wholesale">Wholesale / partnership</option>
                    <option value="collab">Collaboration / brand deal</option>
                    <option value="feedback">Feedback / suggestions</option>
                    <option value="other">Something else</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className={label}>Message</label>
                  <textarea
                    id="message" name="message" autoComplete="off" required rows={6}
                    value={formData.message}
                    onChange={e => setFormData(f => ({ ...f, message: e.target.value }))}
                    className={field}
                  />
                </div>
                <Button type="submit" size="lg" disabled={formState === 'submitting'} arrow={formState !== 'submitting'}>
                  {formState === 'submitting' ? 'Sending…' : 'Send message'}
                </Button>
              </form>
            )}
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <dl className="border-t border-ink/15">
              <div className="border-b border-ink/15 py-5">
                <dt className="eyebrow text-muted">Email</dt>
                <dd className="mt-2">
                  <a href={`mailto:${SITE.supportEmail}`} className="display text-2xl">
                    <span className="link-underline pb-0.5">{SITE.supportEmail}</span>
                  </a>
                </dd>
              </div>
              <div className="border-b border-ink/15 py-5">
                <dt className="eyebrow text-muted">Shipping</dt>
                <dd className="mt-2 text-ink/80">United States only. Orders are made to order and shipped to the address you give at checkout.</dd>
              </div>
            </dl>
            <div className="rounded-brand bg-fairway p-7 text-cream on-dark">
              <h2 className="text-display-sm">Wholesale &amp; partnerships</h2>
              <p className="mt-3 leading-relaxed text-cream/80">
                Interested in carrying Dingersville at your pro shop, course, or brand? Pick &ldquo;Wholesale / partnership&rdquo; in the form and we&rsquo;ll talk.
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  )
}
