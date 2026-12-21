'use server'
import { redirect } from 'next/navigation'
import { authClient } from '../../lib/supabase'
import { requireAdmin } from '../../lib/admin'

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const supabase = await authClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email: String(form.get('email') || '').trim(), password: String(form.get('password') || '') })
  if (error || !data.user) return 'Unable to sign in. Check your email and password.'
  if (data.user.app_metadata?.role !== 'admin') { await supabase.auth.signOut(); return 'This account does not have admin access.' }
  redirect('/admin/dashboard')
}
export async function logout() { const supabase = await authClient(); await supabase.auth.signOut(); redirect('/admin/login') }


export async function setPassword(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin()
  const password = String(form.get('password') || '')
  if (password.length < 12 || password.length > 200) return 'Use a password between 12 and 200 characters.'
  const supabase = await authClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return 'Could not update your password. Please request a new invite or recovery link.'
  redirect('/admin/dashboard')
}
