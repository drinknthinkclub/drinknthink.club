'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { EventDomain } from '../../lib/domain-client'
type DomainRow = EventDomain & { _count: { events: number } }
export default function DomainManager() {
  const [domains, setDomains] = useState<DomainRow[]>([])
  const [name, setName] = useState('')
  const [pending, setPending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    void fetch('/api/admin/domains', { cache: 'no-store', signal: controller.signal }).then(async response => {
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not load domains.')
      setDomains(data.domains); setLoading(false)
    }).catch(error => { if (!controller.signal.aborted) { setError(error.message); setLoading(false) } })
    return () => controller.abort()
  }, [])
  async function create() {
    setPending(true); setError(''); setMessage('')
    try {
      const response = await fetch('/api/admin/domains', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not create domain.')
      setDomains(current => [...current, { ...data.domain, _count: { events: 0 } }]); setName(''); setMessage(`${data.domain.name} is ready to use in events and navigation.`)
    } catch (error) { setError(error instanceof Error ? error.message : 'Could not create domain.') }
    finally { setPending(false) }
  }
  return <section className="domain-manager">
    <Link href="/admin/dashboard" className="editor-back">← All events</Link>
    <div className="admin-heading"><div><h1>Event domains</h1><p>Create topics for your events and the Events dropdown.</p></div></div>
    <form className="domain-create" onSubmit={event => { event.preventDefault(); if (!pending) void create() }}>
      <label className="editor-field">Domain name<input name="name" value={name} onChange={event => setName(event.target.value)} required minLength={2} maxLength={80} placeholder="e.g. History" disabled={pending}/></label>
      <button className="public-button" disabled={pending || loading}>{pending ? 'Creating…' : 'Create domain'}</button>
    </form>
    {error && <p role="alert" className="editor-error">{error}</p>}{message && <p role="status">{message}</p>}{loading && <p role="status">Loading domains…</p>}
    <ul className="domain-admin-list">{domains.map(domain => <li key={domain.id}><div><strong>{domain.name}</strong><span>{domain._count.events} event{domain._count.events === 1 ? '' : 's'}</span></div><Link href={`/events?domain=${encodeURIComponent(domain.slug)}`}>View events →</Link></li>)}</ul>
    {!loading && !error && !domains.length && <p>No domains yet. Create the first topic above.</p>}
  </section>
}
