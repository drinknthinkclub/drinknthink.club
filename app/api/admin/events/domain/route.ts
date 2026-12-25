import { revalidatePath } from 'next/cache'
import { db } from '../../../../../lib/db'
import { apiAdmin, ApiError, handleApi, json, sameOrigin } from '../../../../../lib/api'
import { moveEventsSchema } from '../../../../../lib/domain-validation'

export async function PATCH(request: Request) {
  return handleApi(async () => {
    sameOrigin(request); await apiAdmin()
    if (!request.headers.get('content-type')?.startsWith('application/json')) throw new ApiError(415, 'Send JSON.')
    if (!request.body) throw new ApiError(400, 'Select events and a destination domain.')
    const reader = request.body.getReader()
    const decoder = new TextDecoder()
    let raw = ''; let size = 0
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 65536) { await reader.cancel(); throw new ApiError(413, 'Select up to 500 events at a time.') }
      raw += decoder.decode(value, { stream: true })
    }
    raw += decoder.decode()
    let input: unknown
    try { input = JSON.parse(raw) } catch { throw new ApiError(400, 'Invalid JSON.') }
    const parsed = moveEventsSchema.safeParse(input)
    if (!parsed.success) throw new ApiError(400, 'Select 1–500 distinct events and a valid destination domain.')
    const { eventIds, domainId } = parsed.data
    const result = await db().$transaction(async tx => {
      const domain = await tx.domain.findUnique({ where: { id: domainId }, select: { id: true, name: true } })
      if (!domain) throw new ApiError(404, 'Destination domain no longer exists. Refresh the domains and try again.')
      const updated = await tx.event.updateMany({ where: { id: { in: eventIds } }, data: { domainId } })
      // Roll the entire operation back if any event disappeared while it was selected.
      if (updated.count !== eventIds.length) throw new ApiError(409, 'One or more selected events no longer exist. Refresh the page and select again. No events were moved.')
      return { count: updated.count, domain }
    })
    revalidatePath('/events'); revalidatePath('/tickets'); revalidatePath('/admin/dashboard')
    for (const id of eventIds) revalidatePath(`/events/${id}`)
    return json(result)
  })
}
