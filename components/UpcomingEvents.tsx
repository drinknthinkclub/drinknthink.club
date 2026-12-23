'use client'
import Link from 'next/link'
import EventCards from './EventCards'
import { useEventsApi } from '../lib/event-client'
import '../styles/PublicPages.css'

export default function UpcomingEvents() {
  const { events, loading, error, now } = useEventsApi('/api/events')
  const upcoming = events.filter(event => event.status === 'COMING_SOON' || (event.endsAt != null && event.endsAt >= now)).slice(0, 3)
  return <section className="public-section landing-upcoming" aria-labelledby="landing-events-heading">
    <div className="landing-upcoming-heading"><h2 id="landing-events-heading">Upcoming events</h2><Link href="/events" className="public-button">View all events <span aria-hidden="true">↗</span></Link></div>
    {loading ? <p role="status">Loading upcoming events…</p> : error ? <p role="alert">{error}</p> : upcoming.length ? <EventCards events={upcoming}/> : <p>The next conversation is taking shape. Check back for announcements.</p>}
  </section>
}
