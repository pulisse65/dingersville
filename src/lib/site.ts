export const SITE = {
  name: 'Dingersville',
  tagline: 'Golf apparel for the way you actually play',
  description: 'Fun, colorful golf apparel for players who care about the game but not the dress code.',
  domain: 'dingersville.com',
  ogImage: '/og-image.png',
  // The mailbox that actually exists: order emails and the contact form use it.
  supportEmail: 'support@dingersville.com',
}

export const absoluteUrl = (path = '/') => `https://${SITE.domain}${path === '/' ? '' : path}`
