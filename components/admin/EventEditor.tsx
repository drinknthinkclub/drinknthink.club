'use client'
import { useEventsApi } from '../../lib/event-client'
import EventForm from './EventForm'
export default function EventEditor({ id }: { id: string }) {
  const { events, loading, error } = useEventsApi(`/api/admin/events/${encodeURIComponent(id)}`)
  if (loading) return <p role="status">Loading event…</p>
  if (error) return <p role="alert">{error}</p>
  return events[0] ? <EventForm event={events[0]}/> : null
}
