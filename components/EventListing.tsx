'use client'
import Link from 'next/link'
import { useEventsApi } from '../lib/event-client'
import { useDomains } from '../lib/domain-client'
import EventCards from './EventCards'
export default function EventListing({ domain }: { domain: string }) {
  const { events, loading, error, now } = useEventsApi(`/api/events${domain ? `?domain=${encodeURIComponent(domain)}` : ''}`)
  const { domains, loading: topicsLoading, error: topicsError } = useDomains()
  const topic = domains.find(topic => topic.slug === domain)
  const unknown = domain && !topicsLoading && !topicsError && !topic
  const upcoming = events.filter(event => event.status === 'COMING_SOON' || (event.endsAt != null && event.endsAt >= now))
  const past = events.filter(event => event.status !== 'COMING_SOON' && event.endsAt != null && event.endsAt < now)
  return <>
    <section className="public-section events-listing" aria-labelledby="events-heading">
      <h1 id="events-heading">{topic ? `${topic.name} events` : unknown ? 'Topic not found' : 'Upcoming events'}</h1>
      <nav className="event-topic-filters" aria-label="Filter events by topic"><Link href="/events" aria-current={!domain ? 'page' : undefined}>All topics</Link>{domains.map(topic => <Link key={topic.id} href={`/events?domain=${encodeURIComponent(topic.slug)}`} aria-current={domain === topic.slug ? 'page' : undefined}>{topic.name}</Link>)}</nav>
      {loading && <p role="status">Loading events…</p>}{error && <p role="alert">{error}</p>}
      {unknown && <p>Choose a topic above or <Link href="/events">view all events</Link>.</p>}
      {!unknown && !loading && !error && (upcoming.length ? <EventCards events={upcoming}/> : <><p className="public-lead">{topic ? `No upcoming ${topic.name.toLowerCase()} events yet. Check back for announcements.` : 'The next conversation is taking shape. Check back for announcements.'}</p><Link className="public-text-link" href="/contact-us">Get in touch →</Link></>)}
    </section>
    {past.length > 0 && <section className="public-section"><h2>Past conversations{topic ? ` in ${topic.name}` : ''}</h2><EventCards events={past}/></section>}
  </>
}
