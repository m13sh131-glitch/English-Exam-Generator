// Deterministic image distortions with known marks. No real learners or photographs.
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { sheet, bubble, analyze } from '../teacher/omr.js'
import { seeded } from '../teacher/quality.js'
import { writeFileSync } from 'node:fs'
const holdout = process.argv[3] === 'erasure-holdout'
const seed = holdout ? 'Grid 3 / independent erasures 01' : 'Grid 3 / beta 3'
const random = seeded(seed)
const id = '9ace5102-017a-49ca-a273-be3be6457abe'
globalThis.document = { createElement: () => createCanvas(1, 1) }
const n = Number(process.argv[2] ?? 1000)
const names = ['angle', 'rotation', 'noise', 'shadow', 'blur', 'perspective', 'compression', 'mixed']
const stats = Object.fromEntries(
  names.map((name) => [
    name,
    { sheets: 0, rejected: 0, accepted: 0, wrong: 0, uncertain: 0, unsafe: 0, review: 0 },
  ]),
)
const times = []
const dst = createCanvas(540, 760),
  ctx = dst.getContext('2d')
const erasures = holdout || process.argv[3] === 'erasures'
const multi = erasures || process.argv[3] === 'grid3'
const residuals = {
  erased: { review: 0, unsafe: 0 },
  partial: { review: 0, unsafe: 0 },
  changed: { review: 0, unsafe: 0 },
}
const count = multi ? 100 : 40,
  model = multi ? 'B' : 'A'
const fixtures = Array.from({ length: multi ? 3 : 1 }, (_, page) => {
  const source = sheet({ id, title: 'Benchmark', paperChoices: 5, model, items: Array(count).fill({}) }, page)
  const pen = source.getContext('2d')
  const pristine = pen.getImageData(0, 0, 1000, 1414)
  return { source, pen, pristine }
})
for (let i = 0; i < n; i++) {
  const page = i % fixtures.length,
    { source, pen, pristine } = fixtures[page],
    length = Math.min(40, count - page * 40)
  pen.putImageData(pristine, 0, 0)
  const truth = Array.from({ length }, (_, k) => {
    const j = Math.floor(random() * 5)
    function fill(choice, color = '#102030') {
      pen.fillStyle = color
      pen.beginPath()
      const [x, y] = bubble(k, choice)
      pen.arc(x + random() * 3 - 1.5, y + random() * 3 - 1.5, 11 + 3 * random(), 0, 7)
      pen.fill()
    }
    // Three additional ambiguous cases. Keep a dark segment of one mark
    // or leave a faint residual next to a different, fully filled bubble.
    if (erasures && k < 3) {
      const [x, y] = bubble(k, j)
      fill(j)
      if (k === 0 || k === 2) {
        const level = Math.floor(196 + random() * 30)
        pen.fillStyle = 'rgb(' + [level, level, level].join(',') + ')'
        pen.beginPath()
        pen.arc(x, y, 13, 0, 2 * Math.PI)
        pen.fill()
      } else {
        pen.fillStyle = '#f4f4f4'
        pen.fillRect(x - 13, y - 12, 10 + random() * 5, 24)
      }
      if (k === 2) fill((j + 1) % 5)
      return -1
    }
    if (k !== length - 1) fill(j, k === length - 2 ? '#a4a4a4' : '#102030')
    if (k === length - 3) fill((j + 1) % 5)
    return k >= length - 3 ? -1 : j
  })
  const name = names[i % names.length],
    group = stats[name],
    mixed = name === 'mixed'
  group.sheets++
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.filter = 'none'
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 540, 760)
  ctx.translate(270, 380)
  ctx.rotate((name === 'rotation' ? Math.PI : 0) + (random() - 0.5) * 0.116)
  if (name === 'blur' || mixed) ctx.filter = 'blur(' + (0.4 + random() * 0.85) + 'px)'
  if (name === 'perspective') {
    const strength = 0.03 + random() * 0.08
    const transform = (t) => t / (1 + strength * t)
    for (let j = 0; j < 1414; j += 2) {
      const y = transform(j / 1414),
        width = 490 / (1 + (strength * j) / 1414)
      ctx.drawImage(source, 0, j, 1000, 2, -width / 2, y * 692 - 346, width, 1.6)
    }
  } else ctx.drawImage(source, -245, -346, 490, 692)
  if (name === 'compression' || mixed) {
    const img = await loadImage(dst.toBuffer('image/jpeg', 40 + Math.floor(random() * 45)))
    ctx.resetTransform()
    ctx.filter = 'none'
    ctx.drawImage(img, 0, 0)
  }
  const pixels = ctx.getImageData(0, 0, 540, 760)
  if (name === 'noise' || name === 'shadow' || mixed) {
    const strength = random() * 40 + 15
    for (let k = 0; k < pixels.data.length; k += 4) {
      const lum = name === 'noise' ? 1 : 0.4 + (0.58 * ((k / 4) % 540)) / 540
      const noise = name === 'shadow' ? 0 : (random() - 0.5) * strength
      for (let c = 0; c < 3; c++) pixels.data[k + c] = lum * pixels.data[k + c] + noise
    }
  }
  const t = performance.now()
  let scan
  try {
    scan = analyze(pixels, id, count, undefined, 5, model)
    if (scan.page !== page || scan.rows.length !== length) throw Error('Wrong identity or row count')
  } catch (e) {
    if (!/markers|sheet/i.test(e.message)) throw e
    group.rejected++
  } finally {
    times.push(performance.now() - t)
  }
  if (scan)
    for (const [j, { answer }] of scan.rows.entries()) {
      if (erasures && j < 3) {
        const kind = ['erased', 'partial', 'changed'][j]
        residuals[kind][answer < 0 ? 'review' : 'unsafe']++
      }
      if (truth[j] === -1) group[answer < 0 ? 'review' : 'unsafe']++
      else group[answer === truth[j] ? 'accepted' : answer < 0 ? 'uncertain' : 'wrong']++
    }
}
times.sort((a, b) => a - b)
const rows = [
  '# Synthetic OMR study',
  '',
  'Seed `Grid 3 / beta 3`. Each generated Grid 2 sheet contains 37 unambiguous marks, one double, one faint mark and one blank. Angled cases include small rotations. Perspective uses progressively narrower scan lines. Mixed cases combine blur, JPEG compression, noise and a shadow. A rejected sheet has no row classifications. False accepts include wrong definite choices and ambiguous rows given a single answer. Uncertain counts are unambiguous rows sent for review. Review counts are ambiguity correctly deferred. All results require teacher review.',
  '',
  '| Distortion | Sheets | Rejected sheets | Correct singles | Wrong singles | Uncertain | Unsafe accepts | Review |',
  '|---|---|---|---|---|---|---|---|',
]
for (const [name, values] of Object.entries(stats))
  rows.push('| ' + [name, ...Object.values(values)].join(' | ') + ' |')
const sum = (key) => Object.values(stats).reduce((s, t) => s + t[key], 0)
const quantile = (p) => times[Math.floor(times.length * p)].toFixed(2)
rows.push(
  '',
  n +
    ' sheets. False accepts ' +
    (sum('wrong') + sum('unsafe')) +
    '. False rejects at the sheet level ' +
    sum('rejected') +
    '. Uncertain singles ' +
    sum('uncertain') +
    '. Recognition median ' +
    quantile(0.5) +
    ' ms, interquartile range ' +
    quantile(0.25) +
    '–' +
    quantile(0.75) +
    ' ms. Image construction and decoding excluded.',
  '',
  'These are synthetic 540 × 760 images. They do not estimate physical scanner accuracy. Reproduce with `npm run bench:omr`.',
  '',
)
console.log(rows.slice(-5).join('\n'))
if (multi) {
  rows[0] += ' · Grid 3'
  rows[2] = rows[2].replace(
    'Grid 2 sheet contains 37',
    'Grid 3 page (form B, cycling 40/40/20 rows) contains 37 or 17',
  )
  rows[rows.length - 2] = rows.at(-2).replace('bench:omr', 'bench:omr -- 1000 grid3')
}
if (erasures) {
  rows[0] += ' with erasure fixtures'
  if (holdout) rows[0] += ' · second seed'
  rows[2] = rows[2].replace('Grid 3 / beta 3', seed)
  rows[2] = rows[2]
    .replace('37 or 17', '34 or 14')
    .replace('mark and one blank', 'mark, one blank and three erasure fixtures')
  rows[rows.length - 2] = rows
    .at(-2)
    .replace('1000 grid3', holdout ? '1000 erasure-holdout' : '1000 erasures')
  rows.push(
    '## Residual mark cases',
    '',
    'Each accepted sheet contributes one of each. Erased means light grey residue. Partial removes a vertical slice of a dark mark. Changed combines light grey residue with a second dark choice. All three require explicit review. A faint trace may be indistinguishable from a blank in a real image.',
    '',
    '| Case | Sent for review | Unsafe accepts |',
    '|---|---|---|',
  )
  for (const [name, { review, unsafe }] of Object.entries(residuals))
    rows.push('| ' + [name, review, unsafe].join(' | ') + ' |')
  rows.push('')
  console.log(residuals)
  if (n === 1000)
    writeFileSync(holdout ? 'docs/OMR-ERASURE-HOLDOUT.md' : 'docs/OMR-ERASURES.md', rows.join('\n'))
} else if (n === 1000) writeFileSync(multi ? 'docs/OMR-GRID3.md' : 'docs/OMR-STUDY.md', rows.join('\n'))
