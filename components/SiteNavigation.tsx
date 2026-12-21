'use client'

import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { Menu, X, ArrowUpRight } from 'lucide-react'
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
  const [open, setOpen] = useState(false)
  return <><nav className="drink-film-nav" aria-label="Main navigation">
    {links.map(({ href, label }) => <Link key={href} href={href}
      className={href === '/tickets' ? 'drink-film-nav-tickets' : undefined}
      aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}
  </nav>
  <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="mobile-menu-trigger" aria-label="Open navigation menu"><Menu size={21}/><span>Menu</span></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="mobile-menu-overlay"/>
      <Dialog.Content className="mobile-menu-panel">
        <div className="mobile-menu-top"><Dialog.Title>Drink N Think</Dialog.Title><Dialog.Close className="mobile-menu-close" aria-label="Close navigation menu"><X size={22}/></Dialog.Close></div>
        <Dialog.Description className="mobile-menu-description">Find your next good conversation.</Dialog.Description>
        <nav aria-label="Mobile navigation">{links.map(({href,label},i)=><Link key={href} href={href} aria-current={pathname===href?'page':undefined} onClick={()=>setOpen(false)}><span className="mobile-menu-number">0{i+1}</span><span>{label}</span><ArrowUpRight size={20}/></Link>)}</nav>
        <a className="mobile-menu-email" href="mailto:connect@drinknthink.club">connect@drinknthink.club ↗</a>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root></>
}
