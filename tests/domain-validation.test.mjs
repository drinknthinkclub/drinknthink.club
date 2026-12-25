import assert from 'node:assert/strict'
import test from 'node:test'
import { domainSchema, domainSlug, moveEventsSchema } from '../lib/domain-validation.ts'
test('domain names normalize whitespace and produce safe topic URLs', () => {
  const { name } = domainSchema.parse({ name: '  Dating   & Relationships  ' })
  assert.equal(name, 'Dating & Relationships')
  assert.equal(domainSlug(name), 'dating-relationships')
  assert.equal(domainSlug(' PHILOSOPHY '), 'philosophy')
})
test('rejects names without usable URL characters', () => {
  for (const name of ['', ' ', '&', '!!!', 'x'.repeat(81)]) assert.equal(domainSchema.safeParse({ name }).success, false)
})
const destination = 'd0000000-0000-4000-8000-000000000001'
const eventIds = ['e0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000002']
test('bulk move accepts several distinct events and one destination', () => {
  assert.equal(moveEventsSchema.safeParse({ eventIds, domainId: destination }).success, true)
})
test('bulk move rejects empty, duplicate, invalid, and excessive selections', () => {
  for (const ids of [[], [eventIds[0], eventIds[0]], ['bad-id'], Array(501).fill(eventIds[0])]) {
    assert.equal(moveEventsSchema.safeParse({ eventIds: ids, domainId: destination }).success, false)
  }
  assert.equal(moveEventsSchema.safeParse({ eventIds, domainId: '' }).success, false)
})
test('bulk move allows 500 distinct events and rejects 501', () => {
  const ids = Array.from({ length: 501 }, (_, index) => `e0000000-0000-4000-8000-${String(index).padStart(12, '0')}`)
  assert.equal(moveEventsSchema.safeParse({ eventIds: ids.slice(0, 500), domainId: destination }).success, true)
  assert.equal(moveEventsSchema.safeParse({ eventIds: ids, domainId: destination }).success, false)
})
