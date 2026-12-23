'use client'
import Link from 'next/link'
import { useEventsApi } from '../../../lib/event-client'
import EventCards from '../../../components/EventCards'
export default function EventsPage() {
  const { events, loading, error, now } = useEventsApi('/api/events')
  const upcoming = events.filter(event => event.status === 'COMING_SOON' || (event.endsAt != null && event.endsAt >= now))
  const past = events.filter(event => event.status !== 'COMING_SOON' && event.endsAt != null && event.endsAt < now).reverse()
  return <>
    <section className="public-section events-listing" aria-labelledby="events-heading"><h1 id="events-heading">Upcoming events</h1>{loading && <p role="status">Loading events…</p>}{error && <p role="alert">{error}</p>}{!loading && !error && (upcoming.length ? <EventCards events={upcoming}/> : <><p className="public-lead">The next conversation is taking shape. Check back for announcements.</p><Link className="public-text-link" href="/contact-us">Get in touch →</Link></>)}</section>
    {past.length > 0 && <section className="public-section"><h2>Past conversations</h2><EventCards events={past}/></section>}</>
}
