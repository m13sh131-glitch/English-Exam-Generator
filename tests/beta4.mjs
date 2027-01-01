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
import { selectExact, constraints } from '../shared/constraints.js'
import { seeded } from '../teacher/quality.js'
test('independent targets agree across all seven dimensions, infeasibility is explicit', () => {
  const pool = Array.from({ length: 16 }, (_, i) => ({
    ...bank[i],
    question: 'Question ' + i,
    unit: i % 2 ? 'A' : 'B',
    lesson: i % 2 ? 'L' : 'K',
    skill: i % 4 < 2 ? 'Read' : 'Write',
    objective: i % 2 ? 'One' : 'Two',
    difficulty: i % 4 < 2 ? 'Core' : 'Stretch',
    type: 'Choice',
    marks: (i % 2) + 1,
  }))
  const r = constraints(
    'unit|A|2\nlesson|K|2\nskill|read|1\nobjective|One|2\ndifficulty|Stretch|3\ntype|Choice|4\nmarks|2|2',
  )
  const choose = () => selectExact(pool, 4, 6, r, seeded('ex'))
  const q = choose()
  assert.deepEqual(q, choose())
  assert.equal(q.length, 4)
  assert.equal(q.filter((x) => x.skill === 'Read').length, 1)
  assert.equal(q.filter((x) => x.marks === 2).length, 2)
  assert.throws(() => selectExact(pool, 4, 7, r), /cannot coincide/)
  assert.throws(() => constraints('skill|read|1\nskill|READ|2'), /repeated/)
  assert.throws(() => selectExact(pool, 4, 6, constraints('unit|absent|2')), /Only 0/)
})

import { wav } from '../scripts/speech.mjs'
import { revision } from '../teacher/insights.js'
test('general local speech input is 16 kHz, mono, signed 16-bit PCM', () => {
  const bytes = wav(Buffer.alloc(32000))
  assert.equal(bytes.readUInt32LE(24), 16000)
  assert.equal(bytes.readUInt16LE(22), 1)
  assert.equal(bytes.readUInt16LE(34), 16)
  assert.equal(bytes.readUInt32LE(40), 32000)
  assert.equal(bytes.length, 32044)
})
test('targeted remediation omits used stems, preserves grade and exposes drafts', () => {
  const q = { ...bank[0], skill: 'Time' },
    next = { ...q, question: 'When does the shop open?' }
  const selected = revision([q, q], [q], [q, { ...next, grade: 13 }, next, next])
  assert.equal(selected.length, 1)
  assert.equal(selected[0].question, next.question)
  assert.equal(selected[0].status, 'Pending')
})
