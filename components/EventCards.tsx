import Link from 'next/link'
import type { Event } from '@prisma/client'
import { eventDate, eventPrice } from '../lib/event-display'
export default function EventCards({ events }: { events: Event[] }) {
  return <div className="event-grid">{events.map(event => <article className="event-card" key={event.id}>
    <Link href={`/events/${event.id}`}><img src={event.coverUrl} alt={event.coverAlt} width="800" height="500"/></Link>
    <div><p className="public-eyebrow">{event.eventType} · {event.status === 'CANCELLED' ? 'Cancelled' : event.soldOut ? 'Sold out' : eventPrice(event.pricePaise)}</p>
      <h2><Link href={`/events/${event.id}`}>{event.name}</Link></h2><p>{event.summary}</p><p>{eventDate(event.startsAt)} IST<br/>{event.venue}</p><Link className="public-text-link" href={`/events/${event.id}`}>View event →</Link></div>
  </article>)}</div>
}
