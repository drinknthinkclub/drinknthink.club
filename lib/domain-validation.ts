import { z } from 'zod'

export function domainSlug(name: string) {
  return name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export const domainSchema = z.object({ name: z.string().trim().min(2).max(80).transform(name => name.replace(/\s+/g, ' ')).refine(name => domainSlug(name).length >= 2, 'Use a name containing at least two letters or numbers.') })
