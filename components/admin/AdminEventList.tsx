'use client'
import { useState } from 'react'
import Link from 'next/link'
import { CalendarDays, FolderOpen, LogOut, Mail, Pencil, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useEventsApi } from '../../lib/event-client'
import { useDomains } from '../../lib/domain-client'
import { logout } from '../../app/admin/actions'
import { eventDate } from '../../lib/event-display'
import DeleteEventButton from './DeleteEventButton'

const statusLabels: Record<string, string> = { DRAFT: 'Draft', COMING_SOON: 'Coming soon', PUBLISHED: 'Published', CANCELLED: 'Cancelled' }
export default function AdminEventList() {
  const [signOutError, setSignOutError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [domainId, setDomainId] = useState('all')
  const [search, setSearch] = useState('')
  const [deleted, setDeleted] = useState<string[]>([])
  const { events, loading, error } = useEventsApi('/api/admin/events')
  const { domains, loading: domainsLoading, error: domainsError, refresh } = useDomains()
  const domainNames = new Map(domains.map(domain => [domain.id, domain.name]))
  const allEvents = events.filter(event => !deleted.includes(event.id))
  const filtered = allEvents.filter(event => (domainId === 'all' || (domainId === 'unassigned' ? !event.domainId : event.domainId === domainId)) && `${event.name} ${event.speaker || ''} ${domainNames.get(event.domainId || '') || ''}`.toLowerCase().includes(search.trim().toLowerCase()))
  const hasFilters = domainId !== 'all' || Boolean(search.trim())
  async function signOut() {
    setSigningOut(true); setSignOutError('')
    try { const result = await logout(); if (result.error) setSignOutError(result.error); else window.location.replace('/admin/login') }
    catch { setSignOutError('Could not sign out. Please try again.') }
    finally { setSigningOut(false) }
  }
  return <section className="event-dashboard">
    <header className="dashboard-heading">
      <div><span className="dashboard-eyebrow">EVENT MANAGEMENT</span><h1>Your events</h1><p>Create, publish, and manage your conversations.</p></div>
      <div className="dashboard-actions">
        <Link className="dashboard-button" href="/admin/domains"><FolderOpen size={16}/> Domains</Link>
        <Link className="dashboard-button" href="/admin/outreach"><Mail size={16}/> Professor invitations</Link>
        <Link className="dashboard-button dashboard-button-primary" href="/admin/events/new"><Plus size={17}/> Add event</Link>
        <form action={signOut}><button className="dashboard-button dashboard-button-quiet" disabled={signingOut}><LogOut size={16}/>{signingOut ? 'Signing out…' : 'Sign out'}</button></form>
      </div>
    </header>
    {signOutError && <p role="alert" className="editor-error">{signOutError}</p>}
    <div className="dashboard-event-panel">
      <div className="dashboard-toolbar">
        <label className="dashboard-search"><Search size={17}/><span className="dashboard-sr-only">Search events</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search events or speakers…"/></label>
        <label className="dashboard-domain-filter"><SlidersHorizontal size={16}/><span>Domain</span><select value={domainId} onChange={event => setDomainId(event.target.value)} disabled={domainsLoading} aria-label="Filter events by domain"><option value="all">All domains</option>{domains.map(domain => <option value={domain.id} key={domain.id}>{domain.name}</option>)}<option value="unassigned">Unassigned</option></select></label>
        {hasFilters && <button type="button" className="dashboard-clear" onClick={() => { setSearch(''); setDomainId('all') }}>Clear filters</button>}
      </div>
      {domainsError && <p className="dashboard-inline-error" role="alert">Domain filters could not load. <button type="button" onClick={refresh}>Try again</button></p>}
      <div className="dashboard-list-heading"><h2>Event library</h2><span role="status" aria-live="polite">{loading ? 'Loading…' : `${filtered.length} of ${allEvents.length} events`}</span></div>
      {loading && <div className="dashboard-empty" role="status">Loading your events…</div>}
      {error && <div className="dashboard-empty" role="alert"><h3>Events couldn’t load</h3><p>{error}</p></div>}
      {!loading && !error && filtered.length === 0 && <div className="dashboard-empty"><CalendarDays size={30}/><h3>{hasFilters ? 'No matching events' : 'Your next conversation starts here'}</h3><p>{hasFilters ? 'Try a different domain or search term.' : 'Create your first event and save it as a draft until you’re ready.'}</p>{hasFilters ? <button type="button" className="dashboard-button" onClick={() => { setSearch(''); setDomainId('all') }}>Show all events</button> : <Link href="/admin/events/new" className="dashboard-button dashboard-button-primary"><Plus size={16}/> Create event</Link>}</div>}
      {!loading && !error && <div className="dashboard-event-list">{filtered.map(event => <article className="dashboard-event-row" key={event.id}>
        <img className="dashboard-event-cover" src={event.coverUrl} alt="" width="96" height="76"/>
        <div className="dashboard-event-info"><div className="dashboard-event-tags"><span className={`dashboard-status dashboard-status-${event.status.toLowerCase()}`}>{statusLabels[event.status] || event.status}</span><span className="dashboard-domain-tag">{event.domainId ? domainNames.get(event.domainId) || (domainsError ? 'Domain unavailable' : domainsLoading ? 'Loading domain…' : 'Unknown domain') : 'Unassigned domain'}</span>{event.soldOut && <span className="dashboard-sold-out">Sold out</span>}</div><h3>{event.name}</h3><p><CalendarDays size={14}/>{event.startsAt ? `${eventDate(event.startsAt)} IST` : 'Date to be announced'}{event.venue && <><span aria-hidden="true">·</span><span className="dashboard-event-venue">{event.venue}</span></>}</p></div>
        <div className="dashboard-row-actions"><Link className="dashboard-button dashboard-edit" href={`/admin/events/${event.id}`} aria-label={`Edit ${event.name}`}><Pencil size={15}/> Edit</Link><DeleteEventButton id={event.id} name={event.name} onDeleted={() => setDeleted(current => [...current, event.id])}/></div>
      </article>)}</div>}
    </div>
  </section>
}
