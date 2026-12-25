'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useEventsApi } from '../../lib/event-client'
import { logout } from '../../app/admin/actions'
import { eventDate } from '../../lib/event-display'
import DeleteEventButton from './DeleteEventButton'
export default function AdminEventList() {
  const [signOutError, setSignOutError] = useState('')
  async function signOut() {
    try { const result = await logout(); if (result.error) setSignOutError(result.error); else window.location.replace('/admin/login') }
    catch { setSignOutError('Could not sign out. Please try again.') }
  }
  const { events, loading, error } = useEventsApi('/api/admin/events')
  return <><div className="admin-heading"><div><h1>Your events</h1><p>Create, publish, and manage your conversations.</p></div><Link className="public-button" href="/admin/domains">Manage domains</Link><Link className="public-button" href="/admin/outreach">Professor invitations</Link><Link className="public-button" href="/admin/events/new">Add event</Link><form action={signOut}><button>Sign out</button></form></div>
    {signOutError && <p role="alert">{signOutError}</p>}
    {loading && <p role="status">Loading events…</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && events.length === 0 && <p>No events yet. Create your first draft to get started.</p>}
    <div className="admin-list">{events.map(event => <article key={event.id}><img src={event.coverUrl} alt="" width="120" height="90"/><div><h2>{event.name}</h2><p>{event.startsAt ? `${eventDate(event.startsAt)} IST` : 'Date to be announced'} · {event.status}{event.soldOut ? ' · Sold out' : ''}</p></div><Link href={`/admin/events/${event.id}`}>Edit event →</Link><DeleteEventButton id={event.id} name={event.name}/></article>)}</div>
  </>
}
