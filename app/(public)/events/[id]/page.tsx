'use client'
import { getBookingLinks } from '../../../../lib/booking-links'
import Link from 'next/link'
import { MapPin, ArrowUpRight } from 'lucide-react'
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
  const comingSoon = event.status === 'COMING_SOON'
  const closed = event.status === 'CANCELLED' ? 'Event cancelled' : event.endsAt && event.endsAt < now ? 'Event ended' : event.soldOut ? 'Sold out' : null
  return <section className="event-overview">
    <Link className="event-back" href="/events">← All events</Link>
    <div className="event-top-grid">
      <div className="event-visual"><img src={event.coverUrl} alt={event.coverAlt} width="1200" height="675"/></div>
      <div className="event-top-info">
        <p className="public-eyebrow">{event.eventType}{comingSoon && <span className="event-coming-soon-badge">Coming Soon</span>}</p><h1>{event.name}</h1><p className="event-summary">{event.summary}</p>
        {comingSoon ? <div className="event-coming-soon-note"><h2>A new conversation is taking shape.</h2><p>Date and venue to be announced. Booking will open once the details are confirmed.</p></div> : <><dl className="event-facts"><div><dt>Date & time</dt><dd>{eventDate(event.startsAt)} IST<br/><small>Ends {eventDate(event.endsAt)} IST</small></dd></div><div><dt>Venue</dt><dd>{event.venue}{event.mapsUrl && <a className="event-map-link" href={event.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${event.venue} on map (opens in a new tab)`}><MapPin size={15} aria-hidden="true"/><span>View map</span><ArrowUpRight size={14} aria-hidden="true"/></a>}</dd></div><div><dt>Capacity</dt><dd>{event.capacity} seats{event.ageRestriction && ` · ${event.ageRestriction}`}</dd></div></dl>
        <div className="event-top-booking"><div className="event-price"><strong>{eventPrice(event.pricePaise)}</strong><span>per ticket</span></div>
        {closed ? <p role="status"><strong>{closed}</strong></p> : event.bookingMode === 'EXTERNAL' && bookingLinks.length > 0 ? <><div className="event-booking-options">{bookingLinks.map(link => <a key={link.url} className="event-booking-option" href={link.url} target="_blank" rel="noopener noreferrer">{bookingLogo(link.url) && <img className={`booking-platform-logo ${bookingLogo(link.url)?.includes('district') ? 'is-district' : ''}`} src={bookingLogo(link.url)!} alt="" aria-hidden="true"/>}<span>{link.label}</span><span aria-hidden="true">↗</span></a>)}</div><p className="event-booking-hint">Checkout and ticket delivery are handled by your selected platform.</p></> : <p>Booking is not currently available.</p>}
        </div></>}
      </div>
    </div>
    <div className="event-info-grid">
      <section className="event-about"><h2>About the event</h2><p className="event-prose">{event.description}</p>
      {event.speaker && <details><summary>Your speaker · {event.speaker}</summary><p className="event-prose">{event.speakerBio || event.speaker}</p></details>}
      {event.inclusions && <details><summary>What’s included</summary><p className="event-prose">{event.inclusions}</p></details>}
      {event.bookingTerms && <details><summary>Booking & cancellation terms</summary><p className="event-prose">{event.bookingTerms}</p></details>}
      </section>
      {!comingSoon && <aside className="event-venue-details"><h2>Good to know</h2><h3>{event.venue}</h3><p>{event.address}</p>{event.amenities.length > 0 && <><h3>Amenities</h3><ul className="event-amenity-tags">{event.amenities.map(item => <li key={item}>{item}</li>)}</ul></>}</aside>}
    </div>
  </section>
}
