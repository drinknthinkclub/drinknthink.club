'use client'
import Link from 'next/link'
import { useEventsApi } from '../lib/event-client'
import EventCards from './EventCards'

export default function TicketsContent() {
  const { events: allEvents, loading, error, now } = useEventsApi('/api/events')
  const events = allEvents.filter(event => event.status === 'PUBLISHED' && event.endsAt >= now)
  return <>
    <section className="public-intro"><p className="public-eyebrow">A curious evening starts here / Tickets</p><h1>Make room<br/><span>for curiosity.</span></h1><p className="public-lead">Come on your own. Bring a friend. Find your way into a conversation worth having.</p></section>
    {loading ? <section className="public-section"><p role="status">Loading tickets…</p></section> : error ? <section className="public-section"><p role="alert">{error}</p></section> : events.length > 0 ? <section className="public-section"><h2>Find your next night</h2><EventCards events={events}/></section> : <section className="public-ticket-panel" aria-labelledby="ticket-status"><div><p className="public-eyebrow">Ticket availability</p><h2 id="ticket-status">Bookings aren’t open yet.</h2><p>Once the next event is announced, you’ll find its booking link, price, date, and venue here.</p><div className="public-actions"><Link className="public-button" href="/events">Explore the events →</Link><a className="public-text-link" href="mailto:connect@drinknthink.club?subject=Ticket%20enquiry">Ask about tickets ↗</a></div></div><span className="public-ticket-mark" aria-hidden="true">ADMIT<br/>CURIOSITY</span></section>}
    <section className="public-section public-faq"><p className="public-eyebrow">Before you book</p><h2>A few good questions.</h2><details><summary>Can I come alone?</summary><p>Absolutely. Come alone or bring a friend; curiosity is all you need to join the conversation.</p></details><details><summary>Do I need to know the subject?</summary><p>No prior knowledge needed. Our talks are built for curious people, with time to ask questions.</p></details><details><summary>Do I have to order alcohol?</summary><p>No. Order something you enjoy, or simply come for the conversation.</p></details><details><summary>Where will I find prices and booking terms?</summary><p>Prices, inclusions, and cancellation terms will be provided with each event’s booking information before you purchase.</p></details></section>
  </>
}
