import { createHash } from 'node:crypto'
import { z } from 'zod'
import { apiAdmin, handleApi, json, sameOrigin, ApiError } from '../../../../lib/api'

const messageSchema = z.object({
  email: z.email().max(254), subject: z.string().trim().min(1).max(200).regex(/^[^\r\n]+$/),
  text: z.string().trim().min(1).max(15000),
})
export async function POST(request: Request) {
  return handleApi(async () => {
    sameOrigin(request)
    await apiAdmin()
    const key = process.env.RESEND_API_KEY
    const from = process.env.EMAIL_FROM
    if (!key || !from) throw new ApiError(503, 'Set RESEND_API_KEY and EMAIL_FROM in .env, then restart the server.')
    if (!request.headers.get('content-type')?.startsWith('application/json')) throw new ApiError(415, 'Send JSON.')
    // Bound the streamed body, including requests without Content-Length.
    if (!request.body) throw new ApiError(400, 'Message is required.')
    const reader = request.body.getReader(); const decoder = new TextDecoder(); let raw = ''; let size = 0
    while (true) {
      const { value, done } = await reader.read(); if (done) break
      size += value.byteLength
      if (size > 70000) { await reader.cancel(); throw new ApiError(413, 'Message is too large.') }
      raw += decoder.decode(value, { stream: true })
    }
    raw += decoder.decode()
    let input: unknown
    try { input = JSON.parse(raw) } catch { throw new ApiError(400, 'Invalid JSON.') }
    const parsed = messageSchema.safeParse(input)
    if (!parsed.success) throw new ApiError(400, 'Provide a valid recipient, subject, and message.')
    const { email, subject, text } = parsed.data
    if (/\{\{[^}]+\}\}/.test(text + subject)) throw new ApiError(400, 'Resolve all template placeholders before sending.')
    const payload = { from, to: [email.toLowerCase()], subject, text }
    // Repeating an identical message within Resend’s 24-hour window is safe.
    const idempotencyKey = 'professor-' + createHash('sha256').update(JSON.stringify(payload)).digest('hex')
    let response: Response
    try {
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(20000),
      })
    } catch { return json({ error: 'Could not confirm acceptance from Resend. Check the Resend dashboard before retrying; an identical retry within 24 hours uses the same idempotency key.', uncertain: true }, 502) }
    if (!response.ok) {
      const messages: Record<number, string> = {
        401: 'Resend rejected the API key. Check RESEND_API_KEY.',
        403: 'Resend refused this sender or recipient. Verify the sender domain and account permissions in Resend.',
        409: 'Resend is processing this identical message. Check its dashboard before retrying.',
        422: 'Resend rejected the email. Check the sender address and recipient.',
        429: 'Resend rate or sending quota reached. Check your Resend dashboard before continuing.',
      }
      return json({ error: messages[response.status] || 'Resend could not accept the email. Check the Resend dashboard before retrying.', uncertain: response.status >= 500 }, 502)
    }
    const result = await response.json().catch(() => null)
    if (!result?.id) return json({ error: 'Resend returned no message ID. Check its dashboard before retrying.', uncertain: true }, 502)
    return json({ id: result.id, status: 'accepted' })
  })
}
