'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import type { Event } from '@prisma/client'
import { ArrowLeft, CalendarDays, Check, ImagePlus, Link2, MapPin, Plus, Save, Sparkles, Ticket, Trash2, Users, LoaderCircle } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Label } from '../ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Checkbox } from '../ui/checkbox'
import { Switch } from '../ui/switch'
import { Badge } from '../ui/badge'
import { useDomains } from '../../lib/domain-client'
import { amenities } from '../../lib/event-validation'
import { getBookingLinks } from '../../lib/booking-links'
function localTime(value: Date | string | null) { if (!value) return ''; return new Date(new Date(value).getTime() + 330 * 60000).toISOString().slice(0, 16) }
const sections = [['basics','The essentials'],['cover','Cover image'],['schedule','Date & venue'],['experience','The experience'],['booking','Tickets & booking']]
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="editor-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}
export default function EventForm({ event }: { event?: Event }) {
  const { domains, loading: domainsLoading, error: domainsError, refresh: refreshDomains } = useDomains()
  const [domainId, setDomainId] = useState(event?.domainId || '')
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState(event?.status || 'DRAFT')
  const comingSoon = status === 'COMING_SOON'
  const [eventType, setEventType] = useState(event?.eventType || 'Pub talk')
  const [selected, setSelected] = useState<string[]>(event?.amenities || [])
  const [soldOut, setSoldOut] = useState(event?.soldOut || false)
  const [links, setLinks] = useState(() => {
    const existing = event ? getBookingLinks(event) : []
    return (existing.length ? existing : [{ label: '', url: '' }]).map((link, index) => ({ ...link, key: String(index) }))
  })
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [preview, setPreview] = useState(event?.coverUrl || '')
  const [name, setName] = useState(event?.name || '')
  const [summary, setSummary] = useState(event?.summary || '')
  const router = useRouter()
  useEffect(() => {
    if (!coverFile) return
    const url = URL.createObjectURL(coverFile)
    // Synchronize the preview with the selected file and release its object URL.
    // oxlint-disable-next-line react/set-state-in-effect
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])
  async function submit(form: FormData) {
    setPending(true)
    try {
      const activeLinks = links.filter(link => link.label.trim() || link.url.trim())
      form.set('bookingLinks', JSON.stringify(activeLinks.map(({ label, url }) => ({ label: label.trim(), url: url.trim() }))))
      form.set('bookingUrl', '')
      form.set('domainId', domainId)
      form.set('status', status); form.set('eventType', eventType)
      form.delete('amenities'); selected.forEach(item => form.append('amenities', item))
      if (soldOut) form.set('soldOut', 'on'); else form.delete('soldOut')
      for (const key of ['startsAt', 'endsAt']) {
        const value = String(form.get(key) || '')
        if (value) form.set(key, new Date(`${value}:00+05:30`).toISOString())
      }
      const response = await fetch(event ? `/api/events/${event.id}` : '/api/events', { method: event ? 'PUT' : 'POST', body: form })
      const result = await response.json()
      if (!response.ok) { const message = result.error || 'Could not save event.'; toast.error(message); return }
      toast.success(event ? 'Event updated successfully.' : 'Event saved successfully.')
      router.push('/admin/dashboard?saved=1'); router.refresh()
    } catch { const message = 'Unable to save. Check your connection and try again.'; toast.error(message) }
    finally { setPending(false) }
  }
  return <div className="event-editor">
    <div className="editor-heading"><div><Link href="/admin/dashboard" className="editor-back"><ArrowLeft size={15}/> All events</Link><div className="editor-title"><h1>{event ? 'Edit your event' : 'Create an event'}</h1><Badge variant="secondary">{status === 'DRAFT' ? 'Draft' : status === 'COMING_SOON' ? 'Coming Soon' : status === 'PUBLISHED' ? 'Published' : 'Cancelled'}</Badge></div><p>Bring your next conversation to life. Start with the details below.</p></div><span className="editor-brand-note"><Sparkles size={16}/> A little curiosity goes a long way.</span></div>
    <form onSubmit={e => { e.preventDefault(); if (pending) return; const form = new FormData(e.currentTarget); void submit(form) }} className="editor-layout">
      <aside className="editor-sidebar"><span className="editor-caption">EVENT SETUP</span><nav aria-label="Event form sections">{sections.map(([id, title], i) => <a key={id} href={`#${id}`}><span>{String(i+1).padStart(2,'0')}</span>{title}</a>)}</nav><div className="editor-tip"><Sparkles size={18}/><strong>Make it inviting.</strong><p>A clear title, a great cover, and the right details help people find their next good conversation.</p></div><Link href="/events" target="_blank" className="editor-back">View public events ↗</Link></aside>
      <div className="editor-sections"><fieldset disabled={pending} className="editor-fieldset">
        <Card id="basics" className="editor-card"><CardHeader><div className="editor-card-icon"><Sparkles size={18}/></div><CardTitle>The essentials</CardTitle><CardDescription>Give people a reason to be curious.</CardDescription></CardHeader><CardContent>
          <Field label="Domain *" hint="Choose the topic guests will find this event under."><select name="domainId" value={domainId} onChange={event => setDomainId(event.target.value)} required disabled={domainsLoading || Boolean(domainsError)} className="editor-domain-select"><option value="">{domainsLoading ? 'Loading domains…' : 'Select a domain'}</option>{domains.map(domain => <option key={domain.id} value={domain.id}>{domain.name}</option>)}</select></Field>
          {domainsError && <p className="editor-error" role="alert">{domainsError}</p>}
          {!domainsLoading && !domainsError && !domains.length && <p>Create a domain before saving this event.</p>}
          <Link href="/admin/domains" className="editor-back" target="_blank" rel="noopener noreferrer">Create or view domains ↗</Link>
          <button type="button" className="editor-back" onClick={refreshDomains} disabled={domainsLoading}>Refresh domains</button>
          <Field label="Event name *"><Input name="name" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Why do we dream?" required minLength={3} maxLength={160}/></Field>
          <Field label="Short summary *" hint={`${summary.length}/300 characters · Shown on event cards.`}><Textarea name="summary" value={summary} onChange={e=>setSummary(e.target.value)} placeholder="One or two sentences that make someone want to know more." required minLength={10} maxLength={300} rows={2}/></Field>
          <Field label="About this event *" hint="Share the question, the format, and what guests can expect."><Textarea name="description" defaultValue={event?.description} placeholder="Tell the story behind this gathering…" rows={5} required minLength={20} maxLength={20000}/></Field>
          <div className="editor-field"><Label htmlFor="event-type">Event type *</Label><Select value={eventType} onValueChange={setEventType}><SelectTrigger id="event-type"><SelectValue/></SelectTrigger><SelectContent>{Array.from(new Set(['Pub talk','Workshop','Panel discussion','Meetup','Other',eventType])).map(type=><SelectItem value={type} key={type}>{type}</SelectItem>)}</SelectContent></Select></div>
        </CardContent></Card>
        <Card id="cover" className="editor-card"><CardHeader><div className="editor-card-icon"><ImagePlus size={18}/></div><CardTitle>Set the scene</CardTitle><CardDescription>A welcoming cover is the first thing guests will see.</CardDescription></CardHeader><CardContent>
          <div className="editor-upload">{preview ? <img src={preview} alt="Selected event cover preview" width="800" height="450"/> : <div className="editor-upload-placeholder"><ImagePlus size={30}/><strong>Add an event cover</strong><p>A landscape image works best.</p></div>}<Field label={preview ? 'Replace image' : 'Choose image *'} hint="JPG, PNG, or WebP · Maximum 4 MB"><Input name="cover" type="file" accept="image/jpeg,image/png,image/webp" required={!event} onChange={e=>{const file=e.target.files?.[0];if(file && file.size>4*1024*1024){toast.error('Cover image must be 4 MB or smaller.');e.target.value='';return}if(file){setCoverFile(file)}}}/></Field></div>
          <Field label="Image description *" hint="Describe the image for guests using screen readers."><Input name="coverAlt" defaultValue={event?.coverAlt} placeholder="e.g. Guests sharing ideas around a café table" required minLength={3} maxLength={250}/></Field>
        </CardContent></Card>
        <Card id="schedule" className="editor-card"><CardHeader><div className="editor-card-icon"><CalendarDays size={18}/></div><CardTitle>A time and a place</CardTitle><CardDescription>{comingSoon ? 'Optional for Coming Soon. These details stay hidden until finalized.' : 'All times are in India Standard Time (IST).'}</CardDescription></CardHeader><CardContent>
          <div className="editor-grid"><Field label={"Starts" + (comingSoon || status === 'DRAFT' ? ' (optional)' : ' *')}><Input type="datetime-local" name="startsAt" defaultValue={event ? localTime(event.startsAt) : ''} required={!comingSoon && status !== 'DRAFT'}/></Field><Field label={"Ends" + (comingSoon || status === 'DRAFT' ? ' (optional)' : ' *')}><Input type="datetime-local" name="endsAt" defaultValue={event ? localTime(event.endsAt) : ''} required={!comingSoon && status !== 'DRAFT'}/></Field></div>
          <Field label={"Venue name" + (comingSoon || status === 'DRAFT' ? ' (optional)' : ' *')}><Input name="venue" defaultValue={event?.venue} placeholder="Your neighbourhood gathering spot" required={!comingSoon && status !== 'DRAFT'} minLength={2} maxLength={200}/></Field><Field label={"Full address" + (comingSoon || status === 'DRAFT' ? ' (optional)' : ' *')}><Textarea name="address" defaultValue={event?.address} rows={2} placeholder="Street, neighbourhood, city, and PIN code" required={!comingSoon && status !== 'DRAFT'} minLength={5} maxLength={500}/></Field><Field label="Google Maps link" hint="Optional · Help guests find their way."><Input name="mapsUrl" type="url" defaultValue={event?.mapsUrl || ''} placeholder="https://maps.google.com/…"/></Field>
        </CardContent></Card>
        <Card id="experience" className="editor-card"><CardHeader><div className="editor-card-icon"><Users size={18}/></div><CardTitle>The experience</CardTitle><CardDescription>Help guests feel prepared and welcome.</CardDescription></CardHeader><CardContent>
          <div className="editor-grid"><Field label="Speaker name"><Input name="speaker" defaultValue={event?.speaker || ''} placeholder="Who’s leading the conversation?" maxLength={160}/></Field><Field label="Age restriction"><Input name="ageRestriction" defaultValue={event?.ageRestriction || ''} placeholder="e.g. 21+ or All ages" maxLength={100}/></Field></div><Field label="About the speaker"><Textarea name="speakerBio" defaultValue={event?.speakerBio || ''} rows={3} maxLength={2000}/></Field><Field label="What’s included"><Textarea name="inclusions" defaultValue={event?.inclusions || ''} placeholder="Let guests know what their ticket includes." rows={2} maxLength={2000}/></Field>
          <fieldset className="editor-amenities"><legend>Amenities</legend><p>Select only what is available at this venue.</p><div>{amenities.map((item,i)=><div className={`editor-amenity ${selected.includes(item)?'is-selected':''}`} key={item}><Checkbox id={`amenity-${i}`} checked={selected.includes(item)} onCheckedChange={checked=>setSelected(values=>checked ? [...values,item] : values.filter(value=>value!==item))}/><Label htmlFor={`amenity-${i}`}>{item}</Label></div>)}</div></fieldset>
        </CardContent></Card>
        <Card id="booking" className="editor-card"><CardHeader><div className="editor-card-icon"><Ticket size={18}/></div><CardTitle>Tickets & booking</CardTitle><CardDescription>Connect guests with their preferred booking platform.</CardDescription></CardHeader><CardContent>
          <div className="editor-grid"><Field label={"Total seats" + (comingSoon || status === 'DRAFT' ? ' (optional)' : ' *')} hint="Capacity, not a live remaining-seat count."><Input name="capacity" type="number" min={1} max={100000} defaultValue={event?.capacity ?? ''} required={!comingSoon && status !== 'DRAFT'}/></Field><Field label={"Ticket price (₹)" + (comingSoon || status === 'DRAFT' ? ' (optional)' : ' *')} hint="Enter 0 for a free event."><Input name="price" type="number" min={0} max={1000000} step="0.01" defaultValue={event?.pricePaise != null ? event.pricePaise/100 : ''} required={!comingSoon && status !== 'DRAFT'}/></Field></div>
          <div className="editor-links-header"><div><h3>External booking links</h3><p>Add up to 10 platforms. Guests will see one button for each.</p></div><Badge variant="outline"><Link2 size={12}/> External</Badge></div>
          <div className="editor-booking-links">{links.map((link,i)=><div className="editor-booking-row" key={link.key}><span className="editor-link-number">{i+1}</span><Field label={`Button label ${i+1}`}><Input value={link.label} onChange={e=>setLinks(values=>values.map(value=>value.key===link.key?{...value,label:e.target.value}:value))} placeholder="e.g. Book on BookMyShow" maxLength={60} required={Boolean(link.url.trim())}/></Field><Field label={`Booking URL ${i+1}`}><Input value={link.url} onChange={e=>setLinks(values=>values.map(value=>value.key===link.key?{...value,url:e.target.value}:value))} type="url" placeholder="https://…" required={Boolean(link.label.trim())}/></Field><Button type="button" variant="ghost" size="icon" aria-label={`Remove booking link ${i+1}`} onClick={()=>setLinks(values=>values.filter(value=>value.key!==link.key))}><Trash2 size={16}/></Button></div>)}</div>
          <Button type="button" variant="outline" disabled={links.length>=10} onClick={()=>setLinks(values=>[...values,{key:crypto.randomUUID(),label:'',url:''}])}><Plus size={16}/> Add booking link</Button><p className="editor-help">At least one HTTPS link is required to publish. Payments and ticket delivery happen on the linked platform.</p>
          <Field label="Booking & cancellation terms"><Textarea name="bookingTerms" defaultValue={event?.bookingTerms || ''} rows={3} placeholder="Any booking conditions guests should know before purchasing." maxLength={3000}/></Field>
        </CardContent></Card>
      </fieldset>
      </div>
      <aside className="editor-publish"><Card><CardHeader><CardTitle>Ready when you are.</CardTitle><CardDescription>Keep it private until every detail feels right.</CardDescription></CardHeader><CardContent><div className="editor-field"><Label htmlFor="event-status">Visibility</Label><Select value={status} onValueChange={setStatus} disabled={pending}><SelectTrigger id="event-status"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="DRAFT">Draft</SelectItem><SelectItem value="COMING_SOON">Coming Soon</SelectItem><SelectItem value="PUBLISHED">Published</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem></SelectContent></Select><small>{status==='DRAFT'?'Only admins can see this event.':status==='COMING_SOON'?'Public preview with dates, venue and bookings hidden.':status==='PUBLISHED'?'Visible on your public events page.':'Visible publicly with bookings disabled.'}</small></div><div className="editor-soldout"><div><Label htmlFor="sold-out">Sold out</Label><p>Pause external booking buttons.</p></div><Switch id="sold-out" checked={soldOut} onCheckedChange={setSoldOut} disabled={pending}/></div><Button type="submit" disabled={pending || domainsLoading || Boolean(domainsError) || !domainId} aria-busy={pending} className="editor-save">{pending?<LoaderCircle className="editor-save-spinner" size={16}/>:<Save size={16}/>} {pending?'Saving…':status==='PUBLISHED'?'Save & publish':'Save event'}</Button><Link href="/admin/dashboard" className="editor-cancel">Cancel and go back</Link><div className="editor-publish-note"><Check size={15}/> You can edit these details later.</div></CardContent></Card><div className="editor-mini-preview"><span className="editor-caption">AT A GLANCE</span>{preview && <img src={preview} alt="" width="300" height="170"/>}<h3>{name || 'Your next great conversation'}</h3><p>{summary || 'Your event summary will appear here.'}</p><span><MapPin size={13}/> Bengaluru · {eventType}</span></div></aside>
    </form>
  </div>
}
