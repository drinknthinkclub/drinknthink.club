import 'server-only'
import { revalidatePath } from 'next/cache'
import { db } from './db'
import { storageClient } from './supabase'
import { eventSchema } from './event-validation'
import { ApiError } from './api'
export async function persistEvent(form: FormData, id?: string) {
  let bookingLinks: unknown = []
  try { bookingLinks = JSON.parse(String(form.get('bookingLinks') || '[]')) } catch { throw new ApiError(400, 'Invalid booking links.') }
  const parsed = eventSchema.safeParse({ ...Object.fromEntries(form), bookingLinks, amenities: form.getAll('amenities'), soldOut: form.get('soldOut') === 'on' })
  if (!parsed.success) throw new ApiError(400, parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; '))
  const domain = await db().domain.findUnique({ where: { id: parsed.data.domainId }, select: { id: true } })
  if (!domain) throw new ApiError(400, 'Select an existing event domain.')
  const existing = id ? await db().event.findUnique({ where: { id } }) : null
  if (id && !existing) throw new ApiError(404, 'Event not found.')
  let coverUrl = existing?.coverUrl || ''
  let uploadedPath: string | undefined
  const cover = form.get('cover')
  if (cover instanceof File && cover.size) {
    if (cover.size > 4 * 1024 * 1024) throw new ApiError(400, 'Cover image must be 4 MB or smaller.')
    const bytes = new Uint8Array(await cover.arrayBuffer())
    const ext = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? 'jpg' :
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? 'png' :
      String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP' ? 'webp' : null
    if (!ext) throw new ApiError(400, 'Choose a JPEG, PNG, or WebP image.')
    uploadedPath = `${crypto.randomUUID()}.${ext}`
    const bucket = storageClient().storage.from('event-covers')
    const { error } = await bucket.upload(uploadedPath, bytes, { contentType: ext === 'jpg' ? 'image/jpeg' : `image/${ext}`, upsert: false })
    if (error) throw new ApiError(400, 'Image upload failed. Check the event-covers bucket configuration.')
    coverUrl = bucket.getPublicUrl(uploadedPath).data.publicUrl
  }
  if (!coverUrl) throw new ApiError(400, 'Upload a cover image.')
  const { price, ...fields } = parsed.data
  const data = { ...fields, bookingUrl: fields.bookingLinks[0]?.url || fields.bookingUrl || '', coverUrl, pricePaise: price == null ? null : Math.round(price * 100), startsAt: fields.startsAt ? new Date(fields.startsAt) : null, endsAt: fields.endsAt ? new Date(fields.endsAt) : null, timezone: 'Asia/Kolkata', bookingMode: 'EXTERNAL' }
  let savedId: string
  try {
    const event = id ? await db().event.update({ where: { id }, data }) : await db().event.create({ data })
    savedId = event.id
  } catch (error) {
    const failure = error as { code?: string; meta?: { driverAdapterError?: { cause?: { originalCode?: string } } } }
    const code = failure.code
    const databaseCode = failure.meta?.driverAdapterError?.cause?.originalCode
    const safeCode = (value: unknown) => typeof value === 'string' && /^[A-Z0-9_]{2,50}$/.test(value) ? value : undefined
    console.error('event_save_failure', { code: safeCode(code), databaseCode: safeCode(databaseCode) })
    if (uploadedPath) await storageClient().storage.from('event-covers').remove([uploadedPath])
    if (code === 'P2011' || databaseCode === '23502') {
      throw new ApiError(500, 'The database still requires finalized event details. Apply the Coming Soon database migration, then save again.')
    }
    if (code === 'P2022' || databaseCode === '42703') {
      throw new ApiError(500, 'The event database needs its latest migrations. Please update the database and try again.')
    }
    throw new ApiError(500, 'Could not save the event. Please try again.')
  }
  revalidatePath('/events'); revalidatePath('/tickets'); revalidatePath(`/events/${savedId}`)
  return db().event.findUniqueOrThrow({ where: { id: savedId } })
}
