'use client'
import { useEffect, useState } from 'react'
export type EventDomain = { id: string; name: string; slug: string }
export function useDomains() {
  const [result, setResult] = useState<{ domains: EventDomain[]; loading: boolean; error: string }>({ domains: [], loading: true, error: '' })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    void fetch('/api/domains', { cache: 'no-store', signal: controller.signal }).then(async response => {
      const data = await response.json()
      if (!response.ok) throw new Error('Could not load topics.')
      setResult({ domains: data.domains, loading: false, error: '' })
    }).catch(() => { if (!controller.signal.aborted) setResult({ domains: [], loading: false, error: 'Could not load topics. Please refresh to try again.' }) })
    return () => controller.abort()
  }, [revision])
  function refresh() {
    setResult(current => ({ ...current, loading: true, error: '' }))
    setRevision(current => current + 1)
  }
  return { ...result, refresh }
}
