import { publicEventWhere } from '../../../lib/public-events'
import { db } from '../../../lib/db'
import { apiAdmin, eventFormData, handleApi, json, sameOrigin, ApiError } from '../../../lib/api'
import { persistEvent } from '../../../lib/events'
export const runtime = 'nodejs'
export async function GET(request: Request) {
  return handleApi(async () => {
    const slug = new URL(request.url).searchParams.get('domain')
    if (slug !== null && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new ApiError(400, 'Invalid domain.')
    if (slug && slug.length > 80) throw new ApiError(400, 'Invalid domain.')
    return json({ events: await db().event.findMany({ where: { ...publicEventWhere, ...(slug ? { domain: { slug } } : {}) }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] }) })
  })
}
export async function POST(request: Request) {
  return handleApi(async () => {
    sameOrigin(request); await apiAdmin()
    const event = await persistEvent(await eventFormData(request))
    return json({ event }, 201)
  })
}
