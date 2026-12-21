import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
export async function authClient() {
  const jar = await cookies()
  return createServerClient(process.env.SUPABASE_PROJECT_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: { getAll: () => jar.getAll(), setAll: values => {
      try { values.forEach(({ name, value, options }) => jar.set(name, value, options)) } catch { /* Server Components cannot persist refreshed cookies; proxy handles this. */ }
    } },
  })
}
export function storageClient() {
  return createClient(process.env.SUPABASE_PROJECT_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } })
}
