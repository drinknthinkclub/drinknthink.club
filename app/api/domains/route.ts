import { db } from '../../../lib/db'
import { handleApi, json } from '../../../lib/api'
export async function GET() {
  return handleApi(async () => json({ domains: await db().domain.findMany({ select: { id: true, name: true, slug: true }, orderBy: [{ createdAt: 'asc' }, { name: 'asc' }] }) }))
}
