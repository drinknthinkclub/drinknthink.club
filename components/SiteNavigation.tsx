'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/events', label: 'Events' },
  { href: '/tickets', label: 'Tickets' },
  { href: '/about-us', label: 'About Us' },
  { href: '/contact-us', label: 'Contact Us' },
]

export default function SiteNavigation() {
  const pathname = usePathname()
  return <nav className="drink-film-nav" aria-label="Main navigation">
    {links.map(({ href, label }) => <Link key={href} href={href}
      className={href === '/tickets' ? 'drink-film-nav-tickets' : undefined}
      aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}
  </nav>
}
