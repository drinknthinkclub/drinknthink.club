'use server'
import { authClient } from '../../lib/supabase'

type AuthResult = { success?: boolean; error?: string }
export async function login(_: AuthResult, form: FormData): Promise<AuthResult> {
  const supabase = await authClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email: String(form.get('email') || '').trim(), password: String(form.get('password') || '') })
  if (error || !data.user) return { error: 'Unable to sign in. Check your email and password.' }
  if (data.user.app_metadata?.role !== 'admin') { await supabase.auth.signOut(); return { error: 'This account does not have admin access.' } }
  return { success: true }
}
export async function logout() { const supabase = await authClient(); const { error } = await supabase.auth.signOut(); if (error) return { error: 'Could not sign out. Please try again.' }; return { success: true } }


export async function setPassword(_: AuthResult, form: FormData): Promise<AuthResult> {
  const userResult = await (await authClient()).auth.getUser()
  if (userResult.error || userResult.data.user?.app_metadata?.role !== 'admin') return { error: 'Please sign in with an admin account.' }
  const password = String(form.get('password') || '')
  if (password.length < 12 || password.length > 200) return { error: 'Use a password between 12 and 200 characters.' }
  const supabase = await authClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: 'Could not update your password. Please request a new invite or recovery link.' }
  return { success: true }
}
