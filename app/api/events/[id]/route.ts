import { revalidatePath } from 'next/cache'
import { publicEventWhere } from '../../../../lib/public-events'
import { db } from '../../../../lib/db'
import { apiAdmin, ApiError, eventFormData, handleApi, json, sameOrigin } from '../../../../lib/api'
import { persistEvent } from '../../../../lib/events'
type Context = { params: Promise<{ id: string }> }
export const runtime = 'nodejs'
export async function GET(_: Request, context: Context) {
  return handleApi(async () => {
    const { id } = await context.params
    const event = await db().event.findFirst({ where: { ...publicEventWhere, id } })
    if (!event) throw new ApiError(404, 'Event not found.')
    return json({ event })
  })
}
// PUT replaces all editable fields; omitted cover keeps the existing image.
export async function PUT(request: Request, context: Context) {
  return handleApi(async () => {
    sameOrigin(request); await apiAdmin()
    const { id } = await context.params
    return json({ event: await persistEvent(await eventFormData(request), id) })
  })
}
export async function DELETE(request: Request, context: Context) {
  return handleApi(async () => {
    sameOrigin(request); await apiAdmin()
    const { id } = await context.params
    const result = await db().event.deleteMany({ where: { id } })
    if (!result.count) throw new ApiError(404, 'Event not found.')
    revalidatePath('/events'); revalidatePath('/tickets'); revalidatePath(`/events/${id}`)
    return json({ deleted: true })
  })
}
