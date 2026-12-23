'use client'
import { useEffect, useState } from 'react'
import type { Event } from '@prisma/client'
type EventJSON = Omit<Event, 'startsAt' | 'endsAt' | 'createdAt' | 'updatedAt'> & { startsAt: string | null; endsAt: string | null; createdAt: string; updatedAt: string }
function hydrate(event: EventJSON): Event {
  return { ...event, startsAt: event.startsAt ? new Date(event.startsAt) : null, endsAt: event.endsAt ? new Date(event.endsAt) : null, createdAt: new Date(event.createdAt), updatedAt: new Date(event.updatedAt) }
}
export function useEventsApi(url: string) {
  const [result, setResult] = useState<{ events: Event[]; loading: boolean; error: string; status: number; now: Date }>({ events: [], loading: true, error: '', status: 0, now: new Date(0) })
  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal, cache: 'no-store' })
        const data = await response.json()
        if (!response.ok) { setResult({ events: [], loading: false, error: data.error || 'Unable to load events.', status: response.status, now: new Date() }); return }
        const rows: EventJSON[] = data.events ?? (data.event ? [data.event] : [])
        setResult({ events: rows.map(hydrate), loading: false, error: '', status: response.status, now: new Date() })
      } catch {
        if (!controller.signal.aborted) setResult({ events: [], loading: false, error: 'Unable to load events. Check your connection and refresh.', status: 0, now: new Date(0) })
      }
    })()
    return () => controller.abort()
  }, [url])
  return result
}
