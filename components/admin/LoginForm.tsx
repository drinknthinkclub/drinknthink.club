'use client'
import { useActionState, useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { login, setPassword } from '../../app/admin/actions'
export default function LoginForm({ url, publishableKey }: { url: string; publishableKey: string }) {
  const [setup, setSetup] = useState(false)
  const [linkError, setLinkError] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, action, pending] = useActionState(login, {})
  const [passwordError, passwordAction, updating] = useActionState(setPassword, {})
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const access_token = hash.get('access_token'), refresh_token = hash.get('refresh_token')
    if (!access_token || !refresh_token) return
    // Synchronize the form with the invitation session supplied by Supabase.
    // oxlint-disable-next-line react/set-state-in-effect
    setChecking(true)
    window.history.replaceState(null, '', window.location.pathname)
    const supabase = createBrowserClient(url, publishableKey)
    void supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => {
      if (error) setLinkError('This invitation has expired. Request a new invitation or password recovery link.')
      else setSetup(true)
      setChecking(false)
    })
  }, [url, publishableKey])
  useEffect(() => {
    if (error.success || passwordError.success) window.location.replace('/admin/dashboard')
  }, [error.success, passwordError.success])
  if (checking) return <p role="status">Verifying your invitation…</p>
  if (setup) return <form action={passwordAction} className="admin-form"><label>Choose your password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={200} required/></label>{passwordError.error && <p role="alert">{passwordError.error}</p>}<button disabled={updating}>{updating ? 'Saving…' : 'Set password and continue'}</button></form>
  return <form action={action} className="admin-form">
    <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254}/></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={200}/></label>
    {(error.error || linkError) && <p role="alert">{error.error || linkError}</p>}<button className="public-button" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
  </form>
}
