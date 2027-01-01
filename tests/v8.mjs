import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seal, verify, safeJSON } from '../shared/vault.js'
test('snapshots keep independent revisions and reject damage and prototype fields', async () => {
  const plan = { title: 'School' }
  const row = await seal(plan)
  plan.title = 'Elsewhere'
  assert.equal((await verify(row)).title, 'School')
  row.data.title = 'Edited'
  await assert.rejects(verify(row))
  assert.throws(() => safeJSON('{"meta":{"__proto__":{}}}'))
})
import { versions, diagnose, drafts, selectBlueprint } from '../teacher/quality.js'
import { pageList, chapters, wordXML } from '../teacher/source.js'
import { bank } from '../shared/content.js'
test('100 blueprint sizes produce reproducible aligned keys, exposure and balance', () => {
  for (let n = 1; n <= 100; n++) {
    const input = bank.slice(0, n)
    const models = versions(input, n)
    assert.deepEqual(versions(input, n), models)
    const seen = new Map()
    for (const { items, key } of models) {
      const counts = [0, 0, 0, 0]
      items.forEach((q, i) => {
        assert.equal(q.options['ABCD'.indexOf(key[i])], q.correct)
        counts[q.answerIndex]++
        if (!seen.has(q.id)) seen.set(q.id, new Set())
        seen.get(q.id).add(key[i])
      })
      assert.ok(Math.max(...counts) - Math.min(...counts) <= 1)
    }
    assert.equal(seen.size, n)
    assert.ok([...seen.values()].every((s) => s.size === 4))
  }
})
test('source ranges, quality flags and traceability', async () => {
  assert.deepEqual(pageList('2,3-5,4', 6), [2, 3, 4, 5])
  assert.throws(() => pageList('1-50000', 50000))
  assert.equal(chapters('Chapter 1\nOne\n# Two\nTest').length, 2)
  await assert.rejects(wordXML(new ArrayBuffer(100)))
  const qs = drafts(
    '# Page 2\nFlowers bring bees into gardens. Students discover new plants near school.',
    'test',
  )
  assert.equal(qs.length, 2)
  assert.match(qs[0].source, /Page 2/)
  assert.ok(diagnose([qs[0], qs[0]]).some((s) => s.includes('Repeated')))
  assert.throws(() => selectBlueprint([], [{ count: 1 }], 'a'))
})
import { summary, csv } from '../teacher/insights.js'
test('analytics handles blanks, variability and small samples', () => {
  const items = [
    { correct: 'a', options: ['a', 'b', 'c', 'd'] },
    { correct: 'c', options: ['a', 'b', 'c', 'd'] },
  ]
  const rows = [{ answers: [0, 2] }, { answers: [-1, 1] }]
  const s = summary({ items, rows })
  assert.equal(s.median, 0.5)
  assert.equal(s.deviation, 0.5)
  assert.equal(s.questions[0].r, null)
  assert.deepEqual(s.questions[0].counts, [1, 0, 0, 0, 1])
  assert.equal(summary({ items, rows: Array(5).fill(rows).flat() }).questions[1].r, 1)
  assert.equal(csv([['-A', '"']]), '"\'-A",""""')
})
import { parseDraft } from '../teacher/ai.js'
import { requestFor } from '../scripts/inference.mjs'
import { validatePlans, material } from '../teacher/planner.js'
test('loopback prompt contract limits and model response validation', () => {
  const input = { model: 'english:1b', task: 'Questions', passage: 'A garden' }
  assert.equal(requestFor(input).stream, true)
  for (const model of ['https://host', 'remote:cloud', '../x'])
    assert.throws(() => requestFor({ ...input, model }))
  assert.throws(() => requestFor({ ...input, passage: 'a'.repeat(4001) }))
  assert.throws(() => parseDraft('{"items":[{"explanation":"check"}]}', true))
  const item = { ...bank[0], explanation: 'Why', image: { id: 'x' } }
  assert.equal(parseDraft(JSON.stringify({ items: [item] }), true)[0].image, undefined)
  assert.throws(() => validatePlans([{}]))
  const text = 'Flowers bring bees into gardens. Students discover new plants near school.'
  assert.match(material({ text, title: 'A garden' }), /True or false/)
})
import { gradebook } from '../teacher/backup.js'
test('gradebook round-trip preserves frozen items and rejects bad submissions', async () => {
  const row = { code: 'Student-A', source: 'Mobile', answers: [1] }
  const c = { id: crypto.randomUUID(), title: 'A', items: [bank[0]], audio: '', rows: [row] }
  const pack = (classes) => seal({ format: 'eth-classes/8', classes })
  assert.deepEqual((await gradebook(await pack([c])))[0].items, c.items)
  for (const corrupt of [{ rows: [row, row] }, { rows: [{ ...row, answers: [9] }] }, { id: 'invalid' }])
    await assert.rejects(gradebook(await pack([{ ...c, ...corrupt }])))
})

import { rosterCodes } from '../teacher/backup.js'
import { attendance } from '../teacher/insights.js'
test('private rosters match case-insensitively and survive a gradebook restore', async () => {
  const c = {
    id: crypto.randomUUID(),
    audio: '',
    title: 'Group A',
    items: [bank[0]],
    rows: [
      { source: 'Paper', answers: [0], code: 'S1' },
      { source: 'Mobile', answers: [1], code: 'T2' },
    ],
    roster: ['s1', 'S2'],
  }
  const restore = async () => gradebook(await seal({ format: 'eth-classes/8', classes: [c] }))
  assert.deepEqual(attendance((await restore())[0]), { present: 1, missing: ['S2'], extra: ['T2'] })
  c.roster.push('s2')
  await assert.rejects(restore())
  assert.throws(() => rosterCodes(['<tag>']))
})

import { vocabularyDraft } from '../teacher/ai.js'
import { answerTiles } from '../kids/engine.js'
test('vocabulary model contracts and grapheme-safe tiles', () => {
  const pairs = ['sun', 'moon', 'star', 'earth'].map((word, i) => ({
    word,
    clue: 'Space clue ' + (i + 1),
    ignored: 'discard',
  }))
  const parse = () => vocabularyDraft(JSON.stringify({ pairs }))
  assert.deepEqual(
    parse().map((q) => q.options.indexOf(q.correct)),
    [0, 1, 2, 3],
  )
  assert.ok(parse().every((q) => !q.ignored))
  pairs[2].word = 'Sun'
  assert.throws(parse)
  assert.match(
    requestFor({ task: 'Vocabulary', model: 'english:1b', passage: 'Solar system' }).system,
    /pairs/,
  )
  assert.deepEqual(answerTiles('بَيْت').pieces, ['بَ', 'يْ', 'ت'])
  assert.deepEqual(answerTiles('We read books.').pieces, ['We', 'read', 'books.'])
})

import { collection } from '../assets/collection.js'
import { resource, unpack } from '../teacher/resources.js'
test('each bundled resource validates, round-trips and carries reuse information', async () => {
  assert.ok(new Set(collection.map((row) => row.kind)).size >= 6)
  assert.ok(collection.length >= 30)
  assert.equal(new Set(collection.map((r) => r.title)).size, collection.length)
  assert.equal(new Set(collection.map((r) => r.grade)).size, 12)
  const prompts = collection.flatMap((r) => r.content.items?.map((q) => q.question) ?? [])
  assert.equal(new Set(prompts).size, prompts.length)
  assert.ok(collection.some((r) => r.content.items?.every((q) => q.image?.alt)))
  const forged = await resource(collection[0])
  forged.data.title = 'Changed'
  await assert.rejects(unpack(forged))
  await assert.rejects(resource({ ...collection[0], kind: 'script' }))
  await assert.rejects(resource({ ...collection[0], license: 'unknown' }))
  for (const row of collection) {
    const packet = await resource(row)
    assert.equal(packet.data.license, 'MIT')
    assert.equal((await unpack(packet)).sha256, packet.sha256)
  }
})

import { savedList } from '../shared/storage.js'
test('stale, malformed and quota-blocked libraries keep the last good data', async () => {
  let raw = null
  const storage = {
    getItem: (key) => (key === 'eth5' ? raw : null),
    setItem(_key, value) {
      raw = value
    },
  }
  const open = () => savedList('eth5', (row) => typeof row?.title === 'string', storage)
  const first = open(),
    stale = open()
  await first.replace([{ title: 'Draft' }])
  await assert.rejects(async () => stale.replace([]), /another tab/)
  assert.equal(raw, '[{"title":"Draft"}]')
  await first.replace([{ title: 'Newer' }])
  storage.setItem = () => {
    throw Error('Quota')
  }
  await assert.rejects(async () => first.replace([]), /Storage full/)
  assert.equal(first.items[0].title, 'Newer')
  assert.equal(raw, '[{"title":"Newer"}]')
  let writes = 0
  storage.setItem = () => writes++
  for (const damaged of ['{', 'null', '', '{}', '[null]', '[{"title":1}]']) {
    raw = damaged
    const list = open()
    assert.ok(list.warning)
    assert.throws(() => list.replace([]), /Cannot read/)
  }
  storage.getItem = () => {
    throw Error('Blocked')
  }
  assert.throws(() => open().replace([]), /Cannot read/)
  assert.equal(writes, 0)
})

import { validationReport } from '../teacher/quality.js'
import { result, specification, checkSpecification } from '../shared/assessment.js'
test('review flags similar stems, ambiguous alternatives, spelling, age and inconsistent answers', () => {
  const first = {
    question: 'Which of these books is on the desk today?',
    correct: 'A cat',
    options: ['A cat', 'A-cat', 'Rain', 'Four'],
    answerIndex: 3,
    grade: 1,
  }
  const other = { ...first, question: 'Which of these books is on the desk tomorrow?' }
  const report = validationReport([
    first,
    other,
    { ...first, question: 'Is teh answer always true?' },
    { ...first, correct: '' },
  ])
  assert.match(report.byItem[1].flags.join(), /Similar wording/)
  assert.match(report.byItem[0].flags.join(), /multiple correct/)
  assert.match(report.byItem[0].flags.join(), /conflicts/)
  assert.match(report.byItem[2].flags.join(), /spelling/)
  assert.match(report.byItem[2].flags.join(), /qualifier/)
  assert.match(report.byItem[3].flags.join(), /Missing key/)
  const long = validationReport([
    {
      ...first,
      question:
        'the quick brown fox jumped above my little desk before coming back here every morning after our science lesson',
    },
  ])
  assert.match(long.byItem[0].flags.join(), /early grades/)
})
test('weighted forms, manual half marks, limits and corrected discrimination', () => {
  const items = bank.slice(0, 4).map((q, i) => ({ ...q, marks: i + 1 }))
  const forms = versions(items, 'school')
  const spec = specification(items)
  assert.ok(checkSpecification(forms, spec, 4, 10))
  assert.throws(() => checkSpecification(forms, spec, 4, 11))
  const row = { answers: items.map((q) => q.options.indexOf(q.correct)), credit: [null, null, 1.5, 0] }
  assert.equal(result(items, row).score, 4.5)
  assert.equal(summary({ items, rows: [row] }).average, 0.45)
  for (const value of [2, 0.3, -1, NaN, '1'])
    assert.throws(() => result(items, { ...row, credit: [value, null, null, null] }))
  forms[0].items[0].marks = 12
  assert.throws(() => checkSpecification(forms, spec, 4, 10))
})

import { transcript } from '../scripts/ocr.mjs'
import { imageBounds } from '../teacher/source.js'
test('OCR separates lines, flags uncertain words and rejects unsafe raster sizes', () => {
  const words = ['5\t1\t1\t1\t1\t1\t5\t1\t8\t3\t92\tGarden', '5\t1\t1\t1\t2\t1\t5\t1\t8\t3\t50\tحديقة']
  assert.deepEqual(transcript(words.join('\n')), { text: 'Garden\nحديقة', confidence: 71, uncertain: 1 })
  assert.throws(() => transcript(words[0] + 'x'.repeat(60000)))
  assert.throws(() => imageBounds(new Uint8Array([0xff, 0xd8, 0xff])))
  assert.deepEqual(
    imageBounds(new Uint8Array([255, 216, 255, 192, 0, 11, 8, 0, 200, 0, 100, 1, 1, 0, 0])),
    [100, 200],
  )
})

import { arabic } from '../teacher/arabic.js'
import { demoClass } from '../teacher/demo.js'
test('fixed Arabic control inventory and volatile demonstration records', () => {
  for (const label of [
    'Workspace',
    'Backup limit in MB',
    'Zoom',
    'Total marks',
    'Marks each',
    'Validation report',
    'Try a sample class',
    'Sheet page',
    'Print / PDF',
    'Transcribe locally',
    'Add current tool to favorites',
    'Report for',
    'Question 9',
    'English + Arabic',
  ]) {
    assert.match(arabic(label), /[ء-ي]/u, label)
  }
  assert.equal(arabic('Maha wrote a story.'), 'Maha wrote a story.')
  const [current, prior] = demoClass()
  assert.equal(current.roster.length, 14)
  assert.equal(attendance(current).missing.length, 2)
  assert.ok(summary(current).average > summary(prior).average)
  current.rows.length = 0
  assert.equal(demoClass()[0].rows.length, 12)
})

import { validateSheets, moved } from '../teacher/sheets.js'
test('worksheet geometry and content are validated before drawing', () => {
  const obj = { x: 5, y: 10, w: 20, h: 50, kind: 'Text', text: 'Hello' }
  for (let dx = -170; dx <= 150; dx++) {
    const updated = moved(obj, dx, 30 - dx, 5)
    assert.ok(updated.x % 5 === 0 && updated.y % 5 === 0)
    validateSheets({ sheets: [[updated]] })
  }
  for (const bad of [
    { x: -1 },
    { h: 99 },
    { w: Infinity },
    { kind: 'script' },
    { text: '' },
    { image: { id: 'bad' } },
    { kind: 'Picture', image: { data: 'https://example.org' } },
  ]) {
    assert.throws(() => validateSheets({ sheets: [[{ ...obj, ...bad }]] }))
  }
  assert.throws(() => validateSheets({ sheets: [[]] }))
  assert.throws(() => validateSheets({ sheets: Array(13).fill([obj]) }))
})

import { progress, directory, removeStudent, groupCode } from '../shared/progress.js'
test('group reports pool submitted marks and keep unrelated students separate', () => {
  const item = {
    question: 'Pick one',
    skill: 'Counting',
    options: ['1', '2', '3', '4'],
    correct: '1',
    marks: 3,
  }
  const activity = {
    group: 'red',
    roster: ['A', 'B'],
    rows: [{ code: 'a', answers: [0] }],
    title: 'Numbers',
    items: [item],
  }
  const other = { ...activity, group: 'BLUE' }
  const previous = {
    ...activity,
    group: 'RED',
    items: [{ ...item, marks: 1 }],
    title: 'Counting',
    rows: [{ code: 'A', answers: [3], credit: [0.5] }],
  }
  const all = [activity, previous, other]
  const [a, b] = progress(all, activity)
  assert.deepEqual([a.earned, a.possible, a.submitted], [3.5, 4, 2])
  assert.deepEqual(a.skills.get('Counting'), [3.5, 4])
  assert.equal(b.possible, 0)
  assert.deepEqual(b.missing, ['Numbers', 'Counting'])
  assert.deepEqual([...directory(all).keys()], ['RED', 'BLUE'])
  assert.equal(removeStudent(all, activity, 'a')[2], other)
  assert.equal(activity.rows.length, 1)
  assert.throws(() => groupCode('<script>'))
  assert.throws(() => removeStudent(all, { group: '' }, 'a'))
})

import { writtenItem, checkWritten, verifyWrittenScores } from '../shared/written.js'
test('teacher marked responses require a key, distinct pairs and all credits', () => {
  const question = writtenItem('Matching', 'Match', 'cat|animal\nred|colour', '', 2, () => 0)
  assert.equal(question.correct, '1 – B    2 – A')
  assert.throws(() => writtenItem('Matching', 'Match', 'cat|animal\ndog|Animal', '', 2))
  assert.throws(() => writtenItem('True or false', 'It is cold.', 'Sometimes', '', 1))
  assert.throws(() => writtenItem('Short answer', 'Name a fruit.', '', '', 1))
  assert.throws(() => checkWritten([question, question]))
  const row = { source: 'Written', answers: [-1], credit: [1.5] }
  verifyWrittenScores([question], row)
  for (const value of [null, 2.5, -1, 1.25, '2', NaN])
    assert.throws(() => verifyWrittenScores([question], { ...row, credit: [value] }))
  assert.throws(() => verifyWrittenScores([question], { ...row, answers: [1] }))
  assert.throws(() => verifyWrittenScores([question], { ...row, source: 'Mobile' }))
})
