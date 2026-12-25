'use client'
import { useState } from 'react'
import { AlertDialog } from 'radix-ui'
import { Trash2 } from 'lucide-react'
export default function DeleteEventButton({ id, name, onDeleted, disabled = false }: { id: string; name: string; onDeleted?: () => void; disabled?: boolean }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function remove() {
    setPending(true); setError('')
    try {
      const response = await fetch(`/api/events/${id}`, { method: 'DELETE' })
      if (!response.ok) { const result = await response.json(); setError(result.error || 'Delete failed.'); return }
      setConfirming(false)
      if (onDeleted) onDeleted(); else window.location.reload()
    } catch { setError('Connection failed. Please try again.') }
    finally { setPending(false) }
  }
  return <AlertDialog.Root open={confirming} onOpenChange={open => { if (!pending) { setConfirming(open); setError('') } }}>
    <AlertDialog.Trigger asChild><button type="button" className="dashboard-button dashboard-delete" disabled={disabled} aria-label={`Delete ${name}`}><Trash2 size={15}/><span>Delete</span></button></AlertDialog.Trigger>
    <AlertDialog.Portal><AlertDialog.Overlay className="dashboard-confirm-overlay"/><AlertDialog.Content className="dashboard-confirm-dialog">
      <div className="dashboard-confirm-icon"><Trash2 size={22}/></div><AlertDialog.Title>Delete this event?</AlertDialog.Title><AlertDialog.Description>“{name}” will be permanently removed. This cannot be undone.</AlertDialog.Description>
      {error && <p className="dashboard-confirm-error" role="alert">{error}</p>}
      <div className="dashboard-confirm-actions"><AlertDialog.Cancel asChild><button type="button" className="dashboard-button" disabled={pending}>Keep event</button></AlertDialog.Cancel><AlertDialog.Action asChild><button type="button" className="dashboard-button dashboard-button-danger" disabled={pending} onClick={event => { event.preventDefault(); void remove() }}>{pending ? 'Deleting…' : 'Delete event'}</button></AlertDialog.Action></div>
    </AlertDialog.Content></AlertDialog.Portal>
  </AlertDialog.Root>
}
