import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseProfessors, personalize, defaultTemplate } from '../lib/outreach.ts'

test('reads quoted multiple addresses, BOM, CRLF and excludes duplicate or missing emails', () => {
  const rows = parseProfessors('\uFEFFProfessor Name,email,Domain\r\nAnupama Roy,"anupamaroy@mail.jnu.ac.in, royanupama07@gmail.com",Political Science\r\nOther,ANUPAMAROY@mail.jnu.ac.in,Science\r\nMissing,,Psychology\r\nBad,not-email,Science')
  assert.equal(rows.length, 4)
  assert.equal(rows[0].email, 'anupamaroy@mail.jnu.ac.in')
  assert.equal(rows[1].issue, 'Duplicate email')
  assert.equal(rows[2].issue, 'Missing email')
  assert.equal(rows[3].issue, 'Invalid email')
})
test('handles escaped quotes and embedded newlines', () => {
  const [row] = parseProfessors('Name,email,Domain\n"Prof. Dr. A ""B""",a@example.com,"Political\nScience"')
  assert.equal(row.name, 'Prof. Dr. A "B"')
  assert.equal(row.domain, 'Political\nScience')
})
test('rejects malformed files and missing headers', () => {
  assert.throws(() => parseProfessors('Name,email\n"unfinished'), /unclosed/)
  assert.throws(() => parseProfessors('College,Phone\nIIA,123'), /columns/)
})
test('personalizes without repeated titles and preserves approved phone and spacing', () => {
  const text = personalize(defaultTemplate, { name: 'Prof. Dr. Anupama Roy', email: 'a@example.com', domain: 'Political Science', issue: '' })
  assert.ok(text.startsWith('Dear Professor Anupama Roy,\n\n'))
  assert.ok(text.includes('expertise in political science'))
  assert.ok(text.includes('+91 7289962452'))
  assert.ok(!text.includes('{{'))
})
