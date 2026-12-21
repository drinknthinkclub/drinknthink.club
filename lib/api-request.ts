export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  // Amplify's reverse proxy can expose an internal origin in request.url.
  // Trust only our explicit public origins, never arbitrary forwarded headers.
  const publicOrigins = ['https://drinknthink.club', 'https://www.drinknthink.club']
  if (!origin || (origin !== new URL(request.url).origin && !publicOrigins.includes(origin))) throw new ApiError(403, 'Cross-origin writes are not allowed.')
}
export async function eventFormData(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) throw new ApiError(415, 'Send multipart form data.')
  const max = 6 * 1024 * 1024
  if (Number(request.headers.get('content-length')) > max) throw new ApiError(413, 'Request is too large.')
  if (!request.body) throw new ApiError(400, 'Request body is required.')
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) { await reader.cancel(); throw new ApiError(413, 'Request is too large.') }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  try { return await new Response(bytes, { headers: { 'Content-Type': request.headers.get('content-type')! } }).formData() }
  catch { throw new ApiError(400, 'Invalid multipart form data.') }
}
