'use client'

import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useDomains } from '../lib/domain-client'

const links = [
  { href: '/events', label: 'Events' },
  { href: '/tickets', label: 'Tickets' },
  { href: '/about-us', label: 'About Us' },
  { href: '/contact-us', label: 'Contact Us' },
]

export default function SiteNavigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [topicsOpen, setTopicsOpen] = useState(false)
  const { domains, loading, error } = useDomains()
  return <><nav className="drink-film-nav" aria-label="Main navigation">
    <div className="nav-events" onMouseEnter={() => setTopicsOpen(true)} onMouseLeave={event => { if (!event.currentTarget.contains(document.activeElement)) setTopicsOpen(false) }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setTopicsOpen(false) }} onKeyDown={event => { if (event.key === 'Escape') { setTopicsOpen(false); event.currentTarget.querySelector('button')?.focus(); event.stopPropagation() } }}>
      <div className="nav-events-heading"><Link href="/events" aria-current={pathname === '/events' ? 'page' : undefined} onClick={() => setTopicsOpen(false)}>Events</Link><button type="button" aria-label="Browse event topics" aria-expanded={topicsOpen} aria-controls="event-topics-dropdown" onClick={() => setTopicsOpen(value => !value)}><ChevronDown size={16}/></button></div>
      <div id="event-topics-dropdown" className="nav-topics" data-state={topicsOpen ? 'open' : 'closed'} aria-hidden={!topicsOpen} inert={!topicsOpen}>
        <Link href="/events" onClick={() => setTopicsOpen(false)}>All events</Link>
        {domains.map(domain => <Link key={domain.id} href={`/events?domain=${encodeURIComponent(domain.slug)}`} onClick={() => setTopicsOpen(false)}>{domain.name}</Link>)}
        {loading && <span role="status">Loading topics…</span>}{error && <span role="status">Topics unavailable</span>}
      </div>
    </div>
    {links.slice(1).map(({ href, label }) => <Link key={href} href={href}
      aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}
  </nav>
  <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="mobile-menu-trigger" aria-label="Open navigation menu"><Menu size={21}/><span>Menu</span></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="mobile-menu-overlay"/>
      <Dialog.Content className="mobile-menu-panel">
        <div className="mobile-menu-top"><Dialog.Title>Drink N Think</Dialog.Title><Dialog.Close className="mobile-menu-close" aria-label="Close navigation menu"><X size={22}/></Dialog.Close></div>
        <Dialog.Description className="mobile-menu-description">Find your next good conversation.</Dialog.Description>
        <nav aria-label="Mobile navigation">{links.map(({href,label},i)=><Link key={href} href={href} aria-current={pathname===href?'page':undefined} onClick={()=>setOpen(false)}><span className="mobile-menu-number">0{i+1}</span><span>{label}</span><ArrowUpRight size={20}/></Link>)}</nav>
        <details className="mobile-topics"><summary>Browse event topics <ChevronDown size={16}/></summary><nav aria-label="Event topics">{domains.map(domain => <Link key={domain.id} href={`/events?domain=${encodeURIComponent(domain.slug)}`} onClick={() => setOpen(false)}>{domain.name}<ArrowUpRight size={16}/></Link>)}{loading && <span role="status">Loading topics…</span>}{error && <span role="status">Topics unavailable</span>}</nav></details>
        <a className="mobile-menu-email" href="mailto:connect@drinknthink.club">connect@drinknthink.club ↗</a>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root></>
}
