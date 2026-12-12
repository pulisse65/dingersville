import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useState } from 'react'
import { useBagUI } from '@/lib/bag-ui'
import { useCart } from '@/lib/cart'
import { cn } from '@/lib/utils'
import MobileMenu from './nav/MobileMenu'
import SearchOverlay from './nav/SearchOverlay'
import { PRIMARY_LINKS, isCurrent } from './nav/links'
import { FlagBag, Menu, Search } from './ui/icons'

export default function Navbar() {
  const { itemCount } = useCart()
  const { openBag, isOpen: bagOpen } = useBagUI()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [compact, setCompact] = useState(false)

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  // The header is fixed and a spacer below it holds its full height, so
  // shrinking it on scroll never moves the page content.
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const closeAll = () => {
      setMenuOpen(false)
      setSearchOpen(false)
    }
    router.events.on('routeChangeStart', closeAll)
    return () => router.events.off('routeChangeStart', closeAll)
  }, [router.events])

  const iconButton = 'inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors duration-fast hover:bg-ink/[0.06]'

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b bg-cream/90 backdrop-blur-md transition-[border-color,box-shadow] duration-base ease-club',
          compact ? 'border-line shadow-[0_1px_0_rgb(32_39_32/0.03)]' : 'border-transparent',
        )}
      >
        <div
          className={cn(
            'mx-auto grid w-full max-w-site grid-cols-[1fr_auto_1fr] items-center px-gutter transition-[height] duration-base ease-club',
            compact ? 'h-14' : 'h-header',
          )}
        >
          {/* Left: desktop links, or the menu button on small screens */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={cn(iconButton, '-ml-2.5 lg:hidden')}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-7 xl:gap-9">
                {PRIMARY_LINKS.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isCurrent(link.href, router.asPath) ? 'page' : undefined}
                      className="link-underline inline-flex min-h-11 items-center whitespace-nowrap pb-0.5 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-ink"
                      style={{ backgroundPosition: '0 calc(50% + 0.75rem)' }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Centre: wordmark */}
          <Link href="/" className="group flex items-center gap-2.5 justify-self-center" aria-label="Dingersville home">
            <Image
              src="/brand/dinger-don-nav.png"
              alt=""
              width={40}
              height={40}
              className={cn('object-contain transition-[width,height,transform] duration-base ease-club group-hover:-rotate-6', compact ? 'h-8 w-8' : 'h-10 w-10')}
            />
            <span className={cn('display font-semibold tracking-[-0.03em] text-ink transition-[font-size] duration-base ease-club', compact ? 'text-xl' : 'text-[1.625rem]')}>
              Dingersville
            </span>
          </Link>

          {/* Right: search and bag */}
          <div className="flex items-center justify-self-end">
            <button type="button" onClick={() => setSearchOpen(true)} className={iconButton} aria-label="Search" aria-haspopup="dialog" aria-expanded={searchOpen}>
              <Search className="h-[1.375rem] w-[1.375rem]" />
            </button>
            <Link
              href="/cart"
              onClick={event => {
                // On the bag page itself, or with a modifier key, behave as a normal link.
                if (router.pathname === '/cart' || event.metaKey || event.ctrlKey || event.shiftKey) return
                event.preventDefault()
                openBag()
              }}
              aria-haspopup={router.pathname === '/cart' ? undefined : 'dialog'}
              aria-expanded={router.pathname === '/cart' ? undefined : bagOpen}
              className={cn(iconButton, 'relative -mr-2.5 w-auto gap-2 px-2.5')}
              aria-label={itemCount > 0 ? `Shopping bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : 'Shopping bag, empty'}
            >
              <FlagBag className="h-6 w-6" />
              <span className="hidden text-[0.75rem] font-semibold uppercase tracking-[0.14em] sm:inline">Bag</span>
              {itemCount > 0 && (
                <span
                  key={itemCount}
                  aria-hidden="true"
                  className="inline-flex h-5 min-w-5 animate-bump items-center justify-center rounded-full bg-orange px-1 text-[0.6875rem] font-bold tabular-nums text-ink"
                >
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>
      {/* Reserves the header's full height in the page flow. */}
      <div aria-hidden="true" className="h-header" />

      <MobileMenu open={menuOpen} onClose={closeMenu} asPath={router.asPath} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  )
}
