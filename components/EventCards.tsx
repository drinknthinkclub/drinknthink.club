import Link from 'next/link'
import type { Event } from '@prisma/client'
import { eventDate, eventPrice } from '../lib/event-display'
export default function EventCards({ events }: { events: Event[] }) {
  return <div className="event-grid">{events.map(event => <article className="event-card" key={event.id}>
    <Link className="event-card-link" href={`/events/${event.id}`} aria-label={`View event: ${event.name}`}><img src={event.coverUrl} alt={event.coverAlt} width="800" height="500"/>
    <div><p className="public-eyebrow">{event.eventType}{event.status === 'COMING_SOON' && <span className="event-coming-soon-badge">Coming Soon</span>}</p>
      <h2>{event.name}</h2><p>{event.summary}</p><p>{event.status === 'COMING_SOON' ? 'Date and venue to be announced.' : <>{eventDate(event.startsAt)} IST<br/>{event.venue}</>}</p>
      <div className="event-card-footer">
        {event.status === 'COMING_SOON' ? <span className="event-card-availability">Details coming soon</span> : event.status === 'CANCELLED' || event.soldOut
          ? <span className="event-card-availability">{event.status === 'CANCELLED' ? 'Cancelled' : 'Sold out'}</span>
          : <span className="event-card-price"><strong>{eventPrice(event.pricePaise)}</strong><span>{event.pricePaise === 0 ? 'Entry' : 'per ticket'}</span></span>}
        <span className="public-text-link">View event <span aria-hidden="true">↗</span></span>
      </div></div></Link>
  </article>)}</div>
}
