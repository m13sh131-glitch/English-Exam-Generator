import { createCanvas } from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import { sheet, analyze, bubble } from '../teacher/omr.js'
import { test } from 'node:test'
const id = 'c2d2a761-229a-48f1-8fdd-1752011ab417'
test('synthetic registration, mark rejection and ID mismatch', () => {
  globalThis.document = { createElement: () => createCanvas(1000, 1414) }
  const source = sheet({ title: 'Light and shade', id, items: Array(40).fill({}) }),
    pen = source.getContext('2d')
  function mark(i, j, color = '#111') {
    pen.fillStyle = color
    pen.beginPath()
    pen.arc(...bubble(i, j), 13, 0, 7)
    pen.fill()
  }
  for (let i = 0; i < 38; i++) mark(i, i % 4)
  mark(37, 3)
  mark(38, 1, '#aaa')
  for (const variant of ['normal', 'rotate', 'blur', 'shade', 'perspective', 'sideways']) {
    const side = variant === 'sideways'
    const cv = createCanvas(side ? 1600 : 1200, side ? 1200 : 1600),
      ctx = cv.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, cv.width, cv.height)
    ctx.translate(cv.width / 2, cv.height / 2)
    ctx.rotate(side ? Math.PI / 2 : variant === 'rotate' ? 0.115 : 0)
    if (variant === 'blur') ctx.filter = 'blur(2px)'
    if (variant === 'perspective') {
      const src = pen.getImageData(0, 0, 1000, 1414),
        dst = ctx.getImageData(0, 0, 1200, 1600)
      for (let y = 0; y < 1600; y++) {
        const sy = (y - 120) / (1 - 0.00009 * (y - 120)),
          d = 1 + 0.00009 * sy
        if (sy < 0 || sy >= 1414) continue
        for (let x = 0; x < 1200; x++) {
          const sx = (x - 600) * d + 500
          if (sx < 0 || sx >= 1000) continue
          const offset = 4 * (Math.floor(sy) * 1000 + Math.floor(sx))
          for (let c = 0; c < 3; c++) dst.data[4 * (1200 * y + x) + c] = src.data[offset + c]
        }
      }
      ctx.resetTransform()
      ctx.putImageData(dst, 0, 0)
    } else ctx.drawImage(source, -500, -707)
    const pixels = ctx.getImageData(0, 0, cv.width, cv.height)
    if (variant === 'shade')
      for (let i = 0; i < pixels.data.length; i += 4) {
        const scale = 0.44 + (0.54 * ((i / 4) % cv.width)) / cv.width
        for (let j = 0; j < 3; j++) pixels.data[i + j] *= scale
      }
    const { rows } = analyze(pixels, id, 40)
    assert.deepEqual(
      rows.map((r) => r.answer),
      Array.from({ length: 40 }, (_, i) => (i < 37 ? i % 4 : -2)),
      variant,
    )
    assert.deepEqual(
      rows.slice(37).map((r) => r.status),
      ['Multiple', 'Uncertain', 'Blank'],
    )
    if (variant === 'normal') {
      const manual = analyze(pixels, id, 40, [
        { x: 160, y: 153 },
        { x: 1040, y: 153 },
        { x: 1040, y: 1447 },
        { x: 160, y: 1447 },
      ])
      assert.deepEqual(
        manual.rows.map((r) => r.answer),
        rows.map((r) => r.answer),
      )
      assert.throws(() => analyze(pixels, 'abcdef12', 40), /ID/)
      ctx.fillRect(-500, -707, 100, 100)
      assert.throws(() => analyze(ctx.getImageData(0, 0, cv.width, cv.height), id, 40))
    }
  }
})

import { paperItems } from '../teacher/omr.js'
import { gradebook } from '../teacher/backup.js'
import { seal } from '../shared/vault.js'
import { summary } from '../teacher/insights.js'
test('external paper grids bind the number of choices, rows and second ID band', async () => {
  globalThis.document = { createElement: () => createCanvas(1000, 1414) }
  for (const paperChoices of [2, 3, 4, 5]) {
    const key = 'ABCDE'.slice(0, paperChoices).repeat(8)
    const items = paperItems(paperChoices, key)
    const c = { id, title: 'External', paperChoices, items, audio: '', rows: [] }
    const ctx = sheet(c).getContext('2d')
    const answers = items.map((q, i) => {
      const j = q.options.indexOf(q.correct)
      ctx.beginPath()
      ctx.arc(...bubble(i, j), 13, 0, 7)
      ctx.fill()
      return j
    })
    const img = ctx.getImageData(0, 0, 1000, 1414)
    const read = (n = items.length, k = paperChoices, ref = id) => analyze(img, ref, n, undefined, k)
    assert.deepEqual(
      read().rows.map((r) => r.answer),
      answers,
    )
    assert.throws(() => read(items.length - 1), /ID/)
    assert.throws(() => read(items.length, paperChoices === 2 ? 3 : 2), /ID/)
    assert.throws(() => read(items.length, paperChoices, id.replace('229a', '3333')), /ID/)
    assert.throws(() => analyze(img, id, items.length), /ID/)
    c.rows.push({ code: 'P1', source: 'Paper', answers })
    const pack = () => seal({ format: 'eth-classes/8', classes: [c] })
    const restored = (await gradebook(await pack()))[0]
    assert.equal(summary(restored).average, 1)
    assert.equal(summary(restored).questions[0].counts.length, paperChoices + 1)
    answers[0] = paperChoices
    await assert.rejects(gradebook(await pack()))
  }
  assert.throws(() => paperItems(2, 'AC'))
  assert.throws(() => paperItems(5, 'A'.repeat(41)))
})

test('Grid 3 encodes page, activity, form, choice count and total for long exams', async () => {
  globalThis.document = { createElement: () => createCanvas(1000, 1414) }
  for (const count of [41, 80, 81, 100]) {
    const items = paperItems(5, 'E'.repeat(count), true)
    const c = { title: 'Review', id, items, model: 'D', paperChoices: 5 }
    for (let page = 0; page < Math.ceil(count / 40); page++) {
      const ctx = sheet(c, page).getContext('2d')
      ctx.beginPath()
      ctx.arc(...bubble(0, 4), 13, 0, 7)
      ctx.fill()
      const img = ctx.getImageData(0, 0, 1000, 1414)
      const scan = analyze(img, id, count, undefined, 5, 'D')
      assert.equal(scan.page, page)
      assert.equal(scan.rows.length, Math.min(count - 40 * page, 40))
      assert.equal(scan.rows[0].answer, 4)
      if (count === 100 && page === 2) {
        assert.throws(() => analyze(img, id, count, undefined, 5, 'C'), /ID/)
        assert.throws(() => analyze(img, id, count, undefined, 4, 'D'), /ID/)
        assert.throws(() => analyze(img, id, count - 1, undefined, 5, 'D'), /ID/)
        assert.throws(() => analyze(img, id.replace('229a', '330a'), count, undefined, 5, 'D'), /ID/)
      }
    }
  }
  assert.throws(() => paperItems(5, 'A'.repeat(101), true))
})

test('erasure residue beside a solid mark and incomplete fills require manual review', () => {
  globalThis.document = { createElement: () => createCanvas(1000, 1414) }
  const source = sheet({ title: 'Revision', id, items: Array(40).fill({}) })
  const pen = source.getContext('2d')
  for (const [i, j, color] of [
    [0, 1, '#101010'],
    [0, 2, '#dedede'],
    [1, 2, '#484848'],
    [2, 0, '#131313'],
  ]) {
    pen.fillStyle = color
    pen.beginPath()
    pen.arc(...bubble(i, j), 13, 0, 7)
    pen.fill()
  }
  const { rows } = analyze(pen.getImageData(0, 0, 1000, 1414), id, 40)
  assert.deepEqual(
    rows.slice(0, 3).map((r) => r.answer),
    [-2, -2, 0],
  )
  assert.deepEqual(
    rows.slice(0, 3).map((r) => r.status),
    ['Uncertain', 'Uncertain', 'Marked'],
  )
})
