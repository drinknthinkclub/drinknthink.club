import 'server-only'
import { authClient } from './supabase'
import { ApiError } from './api-request'
export { ApiError, sameOrigin, eventFormData } from './api-request'
export async function apiAdmin() {
  const { data, error } = await (await authClient()).auth.getUser()
  if (error || !data.user) throw new ApiError(401, 'Please sign in.')
  if (data.user.app_metadata?.role !== 'admin') throw new ApiError(403, 'Admin access required.')
  return data.user
}
export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
}
export async function handleApi(action: () => Promise<Response>) {
  try { return await action() } catch (error) {
    if (error instanceof ApiError) return json({ error: error.message }, error.status)
    // Do not log messages, stack traces, or connection URLs: driver errors can contain credentials.
    const candidate = error as { code?: unknown; name?: unknown; cause?: { code?: unknown }; meta?: { driverAdapterError?: { cause?: { originalCode?: unknown } } } }
    const safeCode = (value: unknown) => typeof value === 'string' && /^[A-Z0-9_]{2,50}$/.test(value) ? value : undefined
    console.error('events_api_failure', {
      code: safeCode(candidate?.code),
      causeCode: safeCode(candidate?.cause?.code) || safeCode(candidate?.meta?.driverAdapterError?.cause?.originalCode),
      databaseConfigured: Boolean(process.env.DATABASE_URL),
      authConfigured: Boolean(process.env.SUPABASE_PROJECT_URL && process.env.SUPABASE_PUBLISHABLE_KEY),
    })
    return json({ error: 'The request could not be completed. Please try again.' }, 500)
  }
}
