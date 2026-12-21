'use client'
import Link from 'next/link'
import { useEventsApi } from '../../../lib/event-client'
import EventCards from '../../../components/EventCards'
export default function EventsPage() {
  const { events, loading, error, now } = useEventsApi('/api/events')
  const upcoming = events.filter(event => event.endsAt >= now)
  const past = events.filter(event => event.endsAt < now).reverse()
  return <><section className="public-intro"><p className="public-eyebrow">Bengaluru after work / Events</p><h1>Your next<br/><span>good question.</span></h1><p className="public-lead">Discover talks, workshops, and conversations worth stepping out for.</p></section>
    <section className="public-section"><h2>Upcoming events</h2>{loading && <p role="status">Loading events…</p>}{error && <p role="alert">{error}</p>}{!loading && !error && (upcoming.length ? <EventCards events={upcoming}/> : <><p className="public-lead">The next conversation is taking shape. Check back for announcements.</p><Link className="public-text-link" href="/contact-us">Get in touch →</Link></>)}</section>
    {past.length > 0 && <section className="public-section"><h2>Past conversations</h2><EventCards events={past}/></section>}</>
}
