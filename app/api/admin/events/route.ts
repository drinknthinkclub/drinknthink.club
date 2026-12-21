import { db } from '../../../../lib/db'
import { apiAdmin, handleApi, json } from '../../../../lib/api'
export async function GET() {
  return handleApi(async () => {
    await apiAdmin()
    return json({ events: await db().event.findMany({ orderBy: { startsAt: 'desc' } }) })
  })
}
