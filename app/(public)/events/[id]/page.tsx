'use client'
import { getBookingLinks } from '../../../../lib/booking-links'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEventsApi } from '../../../../lib/event-client'
import { eventDate, eventPrice } from '../../../../lib/event-display'
function bookingLogo(url: string) {
  try {
    const host = new URL(url).hostname.toLowerCase()
    if (host === 'bookmyshow.com' || host.endsWith('.bookmyshow.com')) return '/media/booking/bookmyshow.svg'
    if (host === 'district.in' || host.endsWith('.district.in')) return '/media/booking/district.svg'
  } catch { /* Unrecognized links use their text label. */ }
  return null
}
export default function EventPage() {
  const { id } = useParams<{ id: string }>()
  const { events, loading, error, status, now } = useEventsApi(`/api/events/${encodeURIComponent(id)}`)
  if (loading) return <section className="public-section"><p role="status">Loading event…</p></section>
  if (error) return <section className="public-section"><h1>{status === 404 ? 'Event not found' : 'Unable to load event'}</h1><p role="alert">{error}</p><Link href="/events">Back to events</Link></section>
  const event = events[0]
  if (!event) return null
  const bookingLinks = getBookingLinks(event)
  const closed = event.status === 'CANCELLED' ? 'Event cancelled' : event.endsAt < now ? 'Event ended' : event.soldOut ? 'Sold out' : null
  return <>
    <section className="public-section event-detail"><Link className="public-text-link" href="/events">← All events</Link><header className="event-detail-heading"><p className="public-eyebrow">{event.eventType}</p><h1>{event.name}</h1><p>{event.summary}</p></header><img className="event-cover" src={event.coverUrl} alt={event.coverAlt} width="1200" height="750"/>
    <div className="event-detail-grid"><div><h2>About the event</h2><p className="event-prose">{event.description}</p>
      {event.speaker && <><h2>Your speaker</h2><h3>{event.speaker}</h3><p className="event-prose">{event.speakerBio}</p></>}
      {event.inclusions && <><h2>What’s included</h2><p className="event-prose">{event.inclusions}</p></>}
      {event.amenities.length > 0 && <><h2>Amenities</h2><ul>{event.amenities.map(item => <li key={item}>{item}</li>)}</ul></>}
      {event.bookingTerms && <><h2>Booking terms</h2><p className="event-prose">{event.bookingTerms}</p></>}
    </div><aside className="event-booking"><h2>{eventPrice(event.pricePaise)}</h2><p><strong>When</strong><br/>{eventDate(event.startsAt)} – {eventDate(event.endsAt)} IST</p><p><strong>Where</strong><br/>{event.venue}<br/>{event.address}</p><p>Capacity: {event.capacity} seats</p>{event.ageRestriction && <p>Age restriction: {event.ageRestriction}</p>}
      {event.mapsUrl && <a className="public-text-link" href={event.mapsUrl} target="_blank" rel="noopener noreferrer">View map ↗</a>}
      {closed ? <p role="status"><strong>{closed}</strong></p> : event.bookingMode === 'EXTERNAL' && bookingLinks.length > 0 ? <>{bookingLinks.map(link => <a key={link.url} className="public-button" href={link.url} target="_blank" rel="noopener noreferrer">{bookingLogo(link.url) && <img className="booking-platform-logo" src={bookingLogo(link.url)!} alt="" aria-hidden="true"/>}<span>{link.label} ↗</span></a>)}<p className="event-note">Opens our external booking provider. Availability, final charges, payment, and ticket delivery are handled there.</p></> : <p>Booking is not currently available.</p>}
    </aside></div></section></>
}
