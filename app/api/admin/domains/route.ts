import { revalidatePath } from 'next/cache'
import { db } from '../../../../lib/db'
import { apiAdmin, ApiError, handleApi, json, sameOrigin } from '../../../../lib/api'
import { domainSchema, domainSlug } from '../../../../lib/domain-validation'

export async function GET() {
  return handleApi(async () => {
    await apiAdmin()
    return json({ domains: await db().domain.findMany({ include: { _count: { select: { events: true } } }, orderBy: [{ createdAt: 'asc' }, { name: 'asc' }] }) })
  })
}
export async function POST(request: Request) {
  return handleApi(async () => {
    sameOrigin(request); await apiAdmin()
    if (Number(request.headers.get('content-length')) > 2048) throw new ApiError(413, 'Domain name is too long.')
    const input = domainSchema.safeParse(await request.json().catch(() => null))
    if (!input.success) throw new ApiError(400, 'Enter a domain name of 2–80 characters containing letters or numbers.')
    try {
      const domain = await db().domain.create({ data: { name: input.data.name, slug: domainSlug(input.data.name) } })
      revalidatePath('/', 'layout')
      return json({ domain }, 201)
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') throw new ApiError(409, 'A domain with this name already exists.')
      throw error
    }
  })
}
