'use client'
import { useState } from 'react'
export default function DeleteEventButton({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function remove() {
    setPending(true); setError('')
    try {
      const response = await fetch(`/api/events/${id}`, { method: 'DELETE' })
      if (!response.ok) { const result = await response.json(); setError(result.error || 'Delete failed.'); return }
      window.location.reload()
    } catch { setError('Connection failed. Please try again.') }
    finally { setPending(false) }
  }
  return <div>{confirming ? <><p>Permanently delete “{name}”?</p><button disabled={pending} onClick={remove}>{pending ? 'Deleting…' : 'Confirm delete'}</button><button disabled={pending} onClick={() => setConfirming(false)}>Keep event</button></> : <button onClick={() => setConfirming(true)}>Delete</button>}{error && <p role="alert">{error}</p>}</div>
}
