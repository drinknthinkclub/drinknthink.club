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
    return json({ error: 'The request could not be completed. Please try again.' }, 500)
  }
}
