import { db } from '../../../lib/db'
import { apiAdmin, eventFormData, handleApi, json, sameOrigin } from '../../../lib/api'
import { persistEvent } from '../../../lib/events'
export const runtime = 'nodejs'
export async function GET() {
  return handleApi(async () => json({ events: await db().event.findMany({ where: { status: { in: ['COMING_SOON', 'PUBLISHED', 'CANCELLED'] } }, orderBy: { startsAt: 'asc' } }) }))
}
export async function POST(request: Request) {
  return handleApi(async () => {
    sameOrigin(request); await apiAdmin()
    const event = await persistEvent(await eventFormData(request))
    return json({ event }, 201)
  })
}
