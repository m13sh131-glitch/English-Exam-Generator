import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bank } from '../shared/content.js'
import { packet, reconcile } from '../scripts/educator-review.mjs'

const file = (reviewer, ...decisions) => ({ format: 'eth-educator-review/1', reviewer, decisions })
test('blind review packets cover the correction queue and independent candidates exactly once', () => {
  const rows = Array.from({ length: 12 }, (_, i) => packet(i + 1)).flat()
  assert.equal(new Set(rows.map((r) => r.token)).size, 4295)
  assert.equal(rows.length, 4295)
  for (const row of rows) {
    assert.equal(row.options.length, 4)
    for (const key of ['correct', 'id', 'explanation', 'answerIndex', 'source'])
      assert.ok(!Object.hasOwn(row, key))
  }
  const report = reconcile([
    file(
      'TEST_ONLY',
      ...rows.map(({ token }) => ({
        token,
        verdict: 'revise',
        answer: null,
        reason: 'Fixture',
        evidence: 'Fixture',
      })),
    ),
  ])
  const expected = JSON.parse(readFileSync('docs/evidence/beta.4/original-flags.json')).map((x) => x.id)
  assert.deepEqual(new Set(report.decisions.filter((r) => r.corrected).map((r) => r.id)), new Set(expected))
  assert.equal(report.decisions.filter((r) => r.candidate).length, 75)
  assert.deepEqual(
    new Set(report.decisions.filter((r) => r.spelling).map((r) => r.id)),
    new Set(bank.filter((q) => q.category === 'Spelling').map((q) => q.id)),
  )
  assert.equal(report.decisions.filter((r) => r.readingDrill).length, 1920)
  assert.equal(report.unseen, 0)
})
test('two distinct educator codes, stale content, disputed answers and missing evidence', () => {
  const q = bank.find((q) => q.id === 'B4-R12')
  const row = packet(12).find((r) => r.question === q.question)
  const vote = {
    token: row.token,
    verdict: 'support',
    answer: q.correct,
    reason: 'Fixture',
    evidence: 'Fixture',
  }
  const wrong = { ...vote, answer: q.options.find((x) => x !== q.correct) }
  const a = file('TEST01', vote)
  const check = (...args) => reconcile(args).decisions[0]
  assert.equal(check(a).outcome, 'Second review required')
  assert.equal(check(a, file('TEST02', wrong)).outcome, 'Disputed')
  assert.equal(check(file('TEST01', wrong), file('TEST02', wrong)).outcome, 'Check key')
  const result = check(
    a,
    file('TEST02', { ...vote, curriculum: { edition: 'Fixture', page: '2', objective: 'Test' } }),
  )
  assert.equal(result.outcome, 'Owner verification required')
  assert.equal(result.curriculum, 'Unverified')
  assert.equal(q.status, 'Pending')
  assert.throws(() => check(a, file('test01', vote)), /Duplicate/)
  for (const invalid of [
    { token: 'changed' },
    { verdict: 'approved' },
    { answer: null },
    { answer: 'not an option' },
    { evidence: '' },
    { curriculum: { page: '42' } },
  ])
    assert.throws(() => check(file('TEST01', { ...vote, ...invalid })))
})
