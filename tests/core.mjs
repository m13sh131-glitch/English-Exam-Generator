import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { activities, worlds } from '../kids/activities.js'
import { guides } from '../kids/tracing.js'
import { prepare, translate } from '../kids/engine.js'
import { mastery, result } from '../kids/progress.js'
import { additions, available } from '../shared/content.js'
import { review, parsePack, validImage } from '../shared/packages.js'
import { drawings } from '../assets/drawings.js'
import { catalog } from '../assets/catalog.js'
import { makeTask, checkTask } from '../student/task.js'
import { validate, generate, signature, escape } from '../engine.js'
const read = (p) => readFileSync(p, 'utf8')
test('manifest gives every picture a unique label, geometry, source and license', () => {
  const entries = JSON.parse(read('assets/manifest.json'))
  assert.ok(entries.length >= 1000)
  assert.equal(entries.length, Object.keys(drawings).length)
  assert.equal(entries.length, new Set(entries.map((x) => x.label)).size)
  assert.equal(entries.length, new Set(entries.map((x) => drawings[x.id].replace(/#[0-9a-f]+/gi, ''))).size)
  for (const x of entries) {
    assert.ok(x.author && x.category && x.attribution && x.source && ['MIT', 'CC-BY-4.0'].includes(x.license))
    assert.equal(catalog[x.id][0], x.label)
    assert.doesNotMatch(drawings[x.id], /<script|foreignObject|href=|\bon\w+=/i)
  }
})
test('illustrated items and shuffling retain the pictured answer or missing letter', () => {
  assert.equal(new Set(additions.map((x) => x.id)).size, additions.length)
  for (const q of additions) {
    assert.ok(validate(q) && validImage(q.image))
    if (q.question.startsWith('Complete the pictured'))
      assert.equal(q.question.split(' ').at(-1).replace('_', q.correct), q.image.alt)
    if (q.question.startsWith('Which label')) assert.equal(q.correct, q.image.alt)
  }
  for (let g = 0; g <= 12; g++) {
    const a = available(g)
    assert.ok(a.length >= (g ? 400 : 40))
    const qs = generate(a, 40, 'balanced')
    assert.equal(new Set(qs.map(signature)).size, 40)
    review(qs)
    assert.ok(qs.every((q) => q.correct === a.find((x) => x.id === q.id).correct))
  }
})
test('distinct game objectives, bilingual instructions, valid levels and solutions', () => {
  assert.equal(worlds.length, 10)
  assert.equal(activities.length, 100)
  for (const key of ['id', 'title']) assert.equal(new Set(activities.map((g) => g[key])).size, 100)
  for (const g of activities) {
    for (const field of [g.title, g.instruction]) assert.match(translate(true)(field), /[ا-ي]/)
    for (const r of g.rounds) {
      if (r.choices) {
        assert.ok(r.choices.length >= 2 && r.choices.includes(r.answer))
        assert.equal(new Set(r.choices).size, r.choices.length)
      }
      if (r.sequence) assert.ok(r.sequence.length >= 2 && r.sequence.every(Boolean))
      if (g.mode === 'trace') assert.ok(guides[r.prompt])
      if (r.pairs)
        for (const side of [0, 1]) assert.equal(new Set(r.pairs.map((p) => p[side])).size, r.pairs.length)
    }
    for (const level of [1, 2, 3])
      for (const r of prepare(g, level))
        if (r.choices) assert.ok(r.choices.includes(r.answer) && r.choices.length <= level + 1)
  }
})
test('progress unlocks, adapts and keeps cumulative evidence', () => {
  const p = result(undefined, 3, 3, 1)
  assert.equal(p.next, 2)
  assert.equal(p.unlocked, 2)
  const q = result(p, 0, 4, 2)
  assert.equal(q.next, 1)
  assert.equal(q.unlocked, 2)
  assert.equal(mastery(q), 43)
})
const good = {
  format: 'eth/7',
  kind: 'worksheet',
  title: 'Lesson',
  grade: 5,
  author: 'Staff',
  license: 'MIT',
  audio: '',
  items: additions.slice(0, 4),
}
test('packages reject unsafe inputs and duplicate keys', async () => {
  assert.equal(parsePack(good).kind, 'worksheet')
  for (const patch of [
    { kind: 'game' },
    { grade: -1 },
    { license: 'unknown' },
    { items: [null] },
    { items: [good.items[0], good.items[0]] },
  ])
    assert.throws(() => parsePack({ ...good, ...patch }))
  for (const id of ['../secret', '__proto__', 'constructor', 'data:', 'https://evil.invalid'])
    assert.ok(!validImage({ alt: 'x', size: 90, id }))
  for (const data of [
    'javascript:alert(1)',
    'data:image/svg+xml,<svg>',
    '//example.com',
    'data:image/jpeg;base64,abc',
  ])
    assert.ok(!validImage({ alt: 'a', size: 80, data }))
  assert.ok(!validate({ question: 'q', correct: 'a', options: ['a', ' A ', 'c', 'd'] }))
  assert.equal(escape('<img src=x onerror="x">'), '&lt;img src=x onerror=&quot;x&quot;&gt;')
  const task = makeTask({ ...good, id: crypto.randomUUID() })
  await checkTask(task)
  assert.ok(!JSON.stringify(task).includes('"correct":'))
  await assert.rejects(() =>
    checkTask({ ...task, questions: [{ ...task.questions[0], image: { id: '__proto__' } }] }),
  )
})
test('Windows workflow stages all local resources and disables privileged desktop access', () => {
  const pkg = JSON.parse(read('desktop/package.json')),
    main = read('desktop/main.cjs')
  assert.equal(pkg.version, JSON.parse(read('package.json')).version)
  assert.match(pkg.scripts.win, /--win nsis --x64 --publish never/)
  assert.match(read('.github/workflows/windows-desktop.yml'), /node scripts\/desktop.mjs/)
  for (const [key, value] of Object.entries({
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    webSecurity: true,
  }))
    assert.match(main, new RegExp(key + ':\\s*' + value))
  for (const dir of ['assets', 'kids', 'shared', 'student', 'teacher'])
    assert.ok(pkg.build.files.includes(dir + '/**/*'))
  for (const [, p] of read('student-sw.js').matchAll(/'\.\/([^'?]+)(?:\?[^']*)?'/g))
    assert.ok(read(p).length, p)
})
test('register the entire tracing alphabet and check computed arithmetic and time keys', () => {
  const activity = (id) => activities.find((a) => a.id === id)
  assert.equal(activity('trace-ar').rounds.length, 28)
  assert.equal(activity('trace-en').rounds.length, 26)
  for (const [id, fn] of Object.entries({
    sum: (a, b) => a + b,
    difference: (a, b) => a - b,
    times: (a, b) => a * b,
    share: (a, b) => a / b,
    race: (a) => a * 2,
    score: (a) => a * 3,
    goal: (a) => 10 - a,
    tens: (a) => Math.floor(a / 10),
  })) {
    for (const r of activity(id).rounds)
      assert.equal(Number(r.answer), fn(...r.prompt.match(/\d+/g).map(Number)))
  }
  for (const r of activity('clock').rounds) assert.equal(r.answer, r.prompt + ':00')
  for (const r of activity('elapsed').rounds) {
    const [a, b, c, d] = r.prompt.match(/\d+/g).map(Number)
    assert.equal(+r.answer, (c - a) * 60 + d - b)
  }
})

import native from '../desktop/native.cjs'
import path from 'node:path'
test('desktop save dialog accepts local exports and focuses the existing profile', () => {
  const dialog = (name, url = 'blob:null/test') =>
    native.saveDialog({ getFilename: () => name, getURL: () => url }, 'downloads')
  assert.equal(dialog('..\\..\\score.xlsx').defaultPath, path.join('downloads', 'score.xlsx'))
  assert.ok(dialog('slides.pptx'))
  assert.equal(dialog('exam.pdf', 'https://example.test/exam.pdf'), null)
  for (const name of ['paper.pdf.exe', 'NUL.json', 'game.cmd', 'foo.html.']) assert.equal(dialog(name), null)
  const calls = []
  native.focusExisting([
    { isDestroyed: () => true },
    {
      isDestroyed: () => false,
      isMinimized: () => true,
      restore: () => calls.push('restore'),
      show: () => calls.push('show'),
      focus: () => calls.push('focus'),
    },
  ])
  assert.deepEqual(calls, ['restore', 'show', 'focus'])
  assert.doesNotMatch(read('desktop/preload.cjs'), /exposeInMainWorld|ipcRenderer\.send/)
})

test('Windows installer uses the original icon with a full resolution set', () => {
  const ico = readFileSync('desktop/app.ico')
  assert.equal(ico.readUInt16LE(2), 1)
  const count = ico.readUInt16LE(4)
  assert.equal(count, 7)
  for (let i = 0; i < count; i++) {
    const entry = 6 + i * 16
    const start = ico.readUInt32LE(entry + 12)
    assert.ok(start + ico.readUInt32LE(entry + 8) <= ico.length)
    assert.equal(ico.readUInt32BE(start), 0x89504e47)
    assert.equal(ico.readUInt32BE(start + 16), ico[entry] || 256)
  }
  assert.equal(JSON.parse(read('desktop/package.json')).build.win.icon, 'app.ico')
})
