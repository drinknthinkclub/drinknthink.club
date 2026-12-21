import { db } from '../../../../../lib/db'
import { apiAdmin, ApiError, handleApi, json } from '../../../../../lib/api'
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(async () => {
    await apiAdmin()
    const { id } = await params
    const event = await db().event.findUnique({ where: { id } })
    if (!event) throw new ApiError(404, 'Event not found.')
    return json({ event })
  })
}
