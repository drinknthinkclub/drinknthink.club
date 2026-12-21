import { z } from 'zod'
export const amenities = ['Parking', 'Wheelchair accessible', 'Washrooms', 'Food and drinks', 'Medical support', 'Free drinking water'] as const
const optionalText = (max: number) => z.string().trim().max(max)
const webUrl = z.string().url().refine(value => { try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password } catch { return false } }, 'Use an HTTPS URL')
export const bookingLinkSchema = z.object({ label: z.string().trim().min(1).max(60), url: webUrl })
export const eventSchema = z.object({
  name: z.string().trim().min(3).max(160), summary: z.string().trim().min(10).max(300),
  description: z.string().trim().min(20).max(20000), coverAlt: z.string().trim().min(3).max(250),
  eventType: z.string().trim().min(2).max(80), amenities: z.array(z.enum(amenities)).max(6),
  capacity: z.coerce.number().int().min(1).max(100000),
  price: z.coerce.number().min(0).max(1000000).refine(value => Math.abs(value * 100 - Math.round(value * 100)) < 0.00001, 'Use at most two decimal places'),
  startsAt: z.string().datetime({ offset: true }), endsAt: z.string().datetime({ offset: true }),
  venue: z.string().trim().min(2).max(200), address: z.string().trim().min(5).max(500),
  mapsUrl: z.union([webUrl, z.literal('')]), bookingUrl: z.union([webUrl, z.literal('')]).default(''),
  bookingLinks: z.array(bookingLinkSchema).max(10).default([]),
  speaker: optionalText(160), speakerBio: optionalText(2000), inclusions: optionalText(2000), bookingTerms: optionalText(3000), ageRestriction: optionalText(100),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED']), soldOut: z.boolean(),
}).refine(data => new Date(data.endsAt) > new Date(data.startsAt), { message: 'End time must be after start time', path: ['endsAt'] })
.refine(data => data.status !== 'PUBLISHED' || Boolean(data.bookingUrl || data.bookingLinks.length), { message: 'Published events require a booking link', path: ['bookingUrl'] })
export type EventFields = z.infer<typeof eventSchema>
