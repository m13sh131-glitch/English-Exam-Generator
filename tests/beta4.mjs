import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bank, baseline } from '../shared/content.js'
import { signature } from '../engine.js'
test('bank corrections preserve identifiers and verb agreement without counting drills as approvals', () => {
  const lexicon =
    'play plays played;walk walks walked;visit visits visited;clean cleans cleaned;watch watches watched;study studies studied;work works worked;cook cooks cooked;read reads read;write writes wrote;go goes went;eat eats ate'
      .split(';')
      .map((s) => s.split(' '))
  const map = new Map(bank.map((q) => [q.id, q]))
  assert.equal(map.size, bank.length)
  assert.equal(new Set(bank.map((q) => q.grade + signature(q))).size, bank.length)
  let n = 0
  for (const q of baseline) {
    const next = map.get(q.id)
    assert.ok(next && next.grade === q.grade && next.status !== 'Approved')
    if (!next.explanation || q.source !== 'Legacy template practice') continue
    const forms = lexicon.find((row) => row.includes(q.correct))
    const expected =
      forms[
        q.question.includes('yesterday')
          ? 2
          : q.question.includes('will')
            ? 0
            : /^(She|He) /.test(q.question)
              ? 1
              : 0
      ]
    assert.equal(next.correct, expected, q.id)
    n++
  }
  assert.equal(n, 1728)
  assert.equal(map.get('E6-0').correct, 'than')
  assert.equal(bank.filter((q) => q.id.startsWith('B4-R')).length, 12)
})
