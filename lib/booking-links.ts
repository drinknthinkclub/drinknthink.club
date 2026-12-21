import type { Event } from '@prisma/client'
export type BookingLink = { label: string; url: string }
export function getBookingLinks(event: Pick<Event, 'bookingLinks' | 'bookingUrl'>): BookingLink[] {
  const links = Array.isArray(event.bookingLinks) ? event.bookingLinks.filter((item): item is BookingLink => typeof item === 'object' && item !== null && !Array.isArray(item) && typeof item.label === 'string' && typeof item.url === 'string') : []
  return links.length ? links : event.bookingUrl ? [{ label: 'Book tickets', url: event.bookingUrl }] : []
}
