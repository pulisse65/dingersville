export const PRIMARY_LINKS = [
  { href: '/shop', label: 'Shop All' },
  { href: '/collections', label: 'Collections' },
  { href: '/shop?sort=newest', label: 'Latest Drop' },
  { href: '/about', label: 'Our Story' },
]

/** Whether a nav link represents the page the visitor is on. */
export function isCurrent(href: string, asPath: string): boolean {
  const [path, query = ''] = asPath.split('#')[0].split('?')
  const [linkPath, linkQuery = ''] = href.split('?')
  if (linkPath !== path && !(linkPath === '/collections' && path.startsWith('/collections/'))) return false
  if (linkQuery) return query.split('&').includes(linkQuery)
  // "Shop All" is current on /shop unless a more specific link (Latest Drop) matches.
  return !PRIMARY_LINKS.some(link => link.href !== href && link.href.startsWith(`${linkPath}?`) && query.split('&').includes(link.href.split('?')[1]))
}
