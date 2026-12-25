import { z } from 'zod'
export const amenities = ['Parking', 'Wheelchair accessible', 'Washrooms', 'Food and drinks', 'Medical support', 'Free drinking water'] as const
const nullableField = <T extends z.ZodType>(schema: T) => z.preprocess(value => value === '' || value == null ? null : value, schema.nullable())
const optionalText = (max: number) => z.string().trim().max(max)
const webUrl = z.string().url().refine(value => { try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password } catch { return false } }, 'Use an HTTPS URL')
export const bookingLinkSchema = z.object({ label: z.string().trim().min(1).max(60), url: webUrl })
export const eventSchema = z.object({
  domainId: z.string().uuid('Select an event domain.'),
  name: z.string().trim().min(3).max(160), summary: z.string().trim().min(10).max(300),
  description: z.string().trim().min(20).max(20000), coverAlt: z.string().trim().min(3).max(250),
  eventType: z.string().trim().min(2).max(80), amenities: z.array(z.enum(amenities)).max(6),
  capacity: nullableField(z.coerce.number().int().min(1).max(100000)),
  price: nullableField(z.coerce.number().min(0).max(1000000).refine(value => Math.abs(value * 100 - Math.round(value * 100)) < 0.00001, 'Use at most two decimal places')),
  startsAt: nullableField(z.string().datetime({ offset: true })), endsAt: nullableField(z.string().datetime({ offset: true })),
  venue: z.string().trim().max(200).default(''), address: z.string().trim().max(500).default(''),
  mapsUrl: z.union([webUrl, z.literal('')]), bookingUrl: z.union([webUrl, z.literal('')]).default(''),
  bookingLinks: z.array(bookingLinkSchema).max(10).default([]),
  speaker: optionalText(160), speakerBio: optionalText(2000), inclusions: optionalText(2000), bookingTerms: optionalText(3000), ageRestriction: optionalText(100),
  status: z.enum(['DRAFT', 'COMING_SOON', 'PUBLISHED', 'CANCELLED']), soldOut: z.boolean(),
}).refine(data => (!data.endsAt || !data.startsAt || new Date(String(data.endsAt)) > new Date(String(data.startsAt))), { message: 'End time must be after start time', path: ['endsAt'] })
.refine(data => data.status !== 'PUBLISHED' || Boolean(data.bookingUrl || data.bookingLinks.length), { message: 'Published events require a booking link', path: ['bookingUrl'] })
.superRefine((data, ctx) => {
  if (data.status === 'PUBLISHED' || data.status === 'CANCELLED') {
    for (const field of ['startsAt', 'endsAt', 'capacity', 'price'] as const) if (data[field] == null) ctx.addIssue({ code: 'custom', path: [field], message: 'Required for finalized events' })
    if (data.venue.length < 2) ctx.addIssue({ code: 'custom', path: ['venue'], message: 'Venue is required' })
    if (data.address.length < 5) ctx.addIssue({ code: 'custom', path: ['address'], message: 'Full address is required' })
  }
})
export type EventFields = z.infer<typeof eventSchema>
