import assert from 'node:assert/strict'
import test from 'node:test'
import { domainSchema, domainSlug } from '../lib/domain-validation.ts'
test('domain names normalize whitespace and produce safe topic URLs', () => {
  const { name } = domainSchema.parse({ name: '  Dating   & Relationships  ' })
  assert.equal(name, 'Dating & Relationships')
  assert.equal(domainSlug(name), 'dating-relationships')
  assert.equal(domainSlug(' PHILOSOPHY '), 'philosophy')
})
test('rejects names without usable URL characters', () => {
  for (const name of ['', ' ', '&', '!!!', 'x'.repeat(81)]) assert.equal(domainSchema.safeParse({ name }).success, false)
})
