'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { defaultDetails, defaultSubject, defaultTemplate, parseProfessors, personalize, type Professor } from '../../lib/outreach'

type Result = { status: string; detail?: string }
export default function ProfessorOutreach({ sender, configured }: { sender: string; configured: boolean }) {
  const [rows, setRows] = useState<Professor[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [subject, setSubject] = useState(defaultSubject)
  const [template, setTemplate] = useState(defaultTemplate)
  const [details, setDetails] = useState(defaultDetails)
  const [preview, setPreview] = useState(0)
  const [results, setResults] = useState<Record<string, Result>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const stop = useRef(false)
  const eligible = rows.filter(row => !row.issue)
  const pending = eligible.filter(row => selected.has(row.email) && !results[row.email])
  const unresolved = pending.flatMap(row => {
    const fields = [...(personalize(subject, row, details) + personalize(template, row, details)).matchAll(/\{\{([^}]+)\}\}/g)].map(match => match[1]);
    return fields.length ? [`${row.name}: ${[...new Set(fields)].join(', ')}`] : [];
  })
  async function upload(file?: File) {
    if (!file) return
    setError(''); setReviewed(false); setRows([]); setSelected(new Set()); setResults({})
    try {
      if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Export your sheet as a CSV file first.')
      if (file.size > 1024 * 1024) throw new Error('The CSV must be smaller than 1 MB.')
      const parsed = parseProfessors(await file.text())
      if (!parsed.length) throw new Error('This CSV has no professor rows.')
      setRows(parsed); setSelected(new Set(parsed.filter(p => !p.issue).map(p => p.email))); setPreview(0)
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not read the file.') }
  }
  async function send() {
    if (busy || !reviewed || !pending.length || unresolved.length) return
    setBusy(true); setError(''); stop.current = false
    try {
      for (const row of pending) {
        if (stop.current) break
        setResults(current => ({ ...current, [row.email]: { status: 'Sending…' } }))
        try {
          const response = await fetch('/api/admin/outreach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: row.email, subject: personalize(subject, row, details), text: personalize(template, row, details) }) })
          const data = await response.json()
          if (!response.ok) {
            setResults(current => ({ ...current, [row.email]: { status: data.uncertain ? 'Check Resend' : 'Failed', detail: data.error || 'Request failed.' } }))
            setError(data.error || 'Sending stopped.'); break
          }
          setResults(current => ({ ...current, [row.email]: { status: 'Accepted by Resend', detail: data.id } }))
        } catch {
          setResults(current => ({ ...current, [row.email]: { status: 'Check Resend', detail: 'Connection lost. Check the Resend dashboard before retrying.' } }))
          setError('Connection lost. Sending stopped; check Resend for the last message.'); break
        }
        await new Promise(resolve => setTimeout(resolve, 700))
      }
    } finally { setBusy(false); setReviewed(false) }
  }
  const current = rows[preview]
  return <section className="outreach">
    <Link href="/admin/dashboard" className="editor-back">← Back to dashboard</Link>
    <div className="admin-heading"><div><h1>Invite a curious mind.</h1><p>Upload your professor list, review each invitation, then send.</p></div><span className="outreach-sender">From: {sender || 'Not configured'}</span></div>
    {!configured && <p role="alert" className="editor-error">Add EMAIL_FROM and RESEND_API_KEY to .env and restart the server.</p>}
    {error && <p role="alert" className="editor-error">{error}</p>}
    <fieldset disabled={busy} className="outreach-controls">
      <div className="outreach-card"><h2>01 / Your professor list</h2><p>CSV with Professor Name, email, and Domain columns. Only the first address in a cell is used; missing and duplicate addresses are skipped.</p><label className="editor-field">Upload CSV<input type="file" accept=".csv,text/csv" onChange={e => void upload(e.target.files?.[0])} /></label></div>
      <div className="outreach-card"><h2>Invitation details</h2>{(Object.keys(details) as (keyof typeof details)[]).map(key => <label className="editor-field" key={key}>{key.replaceAll('_', ' ')}<input value={details[key]} onChange={e => { setDetails(previous => ({ ...previous, [key]: e.target.value })); setReviewed(false) }} /></label>)}</div>
      <div className="outreach-columns"><div className="outreach-card"><h2>02 / Your invitation</h2><label className="editor-field">Subject<input value={subject} maxLength={200} onChange={e => { setSubject(e.target.value); setReviewed(false) }} /></label><label className="editor-field">Message<textarea value={template} maxLength={15000} rows={23} onChange={e => { setTemplate(e.target.value); setReviewed(false) }} /></label><p>{'{{last_name}}'} and {'{{topic}}'} use the professor’s name and field. Fill the invitation details above and each professor’s research below. Blank lines and signature line breaks are preserved.</p></div>
      <div className="outreach-card"><h2>03 / Email preview</h2>{current ? <><label className="editor-field">Preview recipient<select value={preview} onChange={e => setPreview(Number(e.target.value))}>{rows.map((row, i) => <option key={i} value={i}>{row.name || 'Unnamed'}{row.issue ? ` — ${row.issue}` : ''}</option>)}</select></label><label className="editor-field">Research or lecture you reviewed<input value={current.research || ''} placeholder="Enter a real research title or lecture" onChange={e => { setRows(previous => previous.map((row, index) => index === preview ? { ...row, research: e.target.value } : row)); setReviewed(false) }} /></label><label className="editor-field">Proposed topic<input value={current.proposedTopic ?? current.domain.toLowerCase()} onChange={e => { setRows(previous => previous.map((row, index) => index === preview ? { ...row, proposedTopic: e.target.value } : row)); setReviewed(false) }} /></label><p><strong>To:</strong> {current.email || 'No email'}</p><p><strong>Subject:</strong> {personalize(subject, current, details)}</p><div className="outreach-message">{personalize(template, current, details)}</div></> : <p>Upload your CSV to see the personalized email here.</p>}</div></div>
      {rows.length > 0 && <div className="outreach-card"><div className="admin-heading"><h2>Recipients</h2><span>{eligible.length} valid · {rows.length - eligible.length} skipped · {Object.values(results).filter(r => r.status === 'Accepted by Resend').length} accepted</span></div><div className="outreach-table"><table><thead><tr><th>Select</th><th>Professor</th><th>Email</th><th>Field</th><th>Status</th></tr></thead><tbody>{rows.map((row, i) => <tr key={i}><td><input type="checkbox" aria-label={`Send to ${row.name}`} disabled={Boolean(row.issue || results[row.email])} checked={!row.issue && selected.has(row.email)} onChange={e => { const next = new Set(selected); if (e.target.checked) next.add(row.email); else next.delete(row.email); setSelected(next); setReviewed(false) }} /></td><td><button type="button" className="outreach-preview-button" onClick={() => setPreview(i)}>{row.name || 'Unnamed'}</button></td><td>{row.email || '—'}</td><td>{row.domain || '—'}</td><td>{row.issue || results[row.email]?.status || 'Ready'}{results[row.email]?.detail && <small>{results[row.email].detail}</small>}</td></tr>)}</tbody></table></div></div>}
    </fieldset>
    {unresolved.length > 0 && <div className="outreach-card" role="status"><strong>Complete these details before sending:</strong>{unresolved.map((message, index) => <p key={index}>{message}</p>)}</div>}
    {Object.values(results).some(result => result.status === 'Failed') && <button type="button" disabled={busy} onClick={() => { setResults(previous => Object.fromEntries(Object.entries(previous).filter(([, result]) => result.status !== 'Failed'))); setError(''); setReviewed(false) }}>Retry failed invitations</button>}
    <div className="outreach-card outreach-send"><label><input type="checkbox" checked={reviewed} disabled={busy} onChange={e => setReviewed(e.target.checked)} /> I reviewed the message and selected recipients.</label><p>Emails are sent individually. Keep this page open while sending. “Accepted” means Resend accepted the message; delivery can be checked in Resend.</p><button className="public-button" disabled={busy || unresolved.length > 0 || !configured || !reviewed || !pending.length || !subject.trim() || !template.trim()} onClick={() => void send()}>{busy ? 'Sending invitations…' : `Send ${pending.length} invitation${pending.length === 1 ? '' : 's'}`}</button>{busy && <button type="button" onClick={() => { stop.current = true }}>Stop after current email</button>}</div>
  </section>
}
