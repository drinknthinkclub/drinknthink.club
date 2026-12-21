import 'server-only'
import { redirect } from 'next/navigation'
import { authClient } from './supabase'
export async function requireAdmin() {
  const supabase = await authClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) redirect('/admin/login')
  if (data.user.app_metadata?.role !== 'admin') redirect('/admin/login?error=unauthorized')
  return data.user
}
