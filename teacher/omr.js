export const letters = 'ABCDE'
export function paperItems(choices, key, multiple = false) {
  const options = [...letters.slice(0, choices)]
  if (
    ![2, 3, 4, 5].includes(choices) ||
    typeof key !== 'string' ||
    !key.length ||
    key.length > (multiple ? 100 : 40) ||
    [...key].some((k) => !options.includes(k))
  )
    throw Error(
      multiple
        ? 'Enter 1–100 letters within the selected choice range.'
        : 'Enter 1–40 letters within the selected choice range.',
    )
  return [...key].map((correct, i) => ({
    question: 'Question ' + (i + 1),
    category: 'External paper',
    options,
    correct,
  }))
}
const bits = (n, size) => n.toString(2).padStart(size, '0')
// Keep the beta.1 frame for ordinary four-choice exams. External papers use
// a different prefix, plus a second row binding the next UUID bits and length.
export function pagesFor(count) {
  if (!Number.isInteger(count) || count < 1 || count > 100) throw Error('Invalid row count.')
  return Math.ceil(count / 40)
}
function bands(id, count, choices, page = 0, model = 'A') {
  if (count > 40) {
    if (![2, 3, 4, 5].includes(choices ?? 4) || !['A', 'B', 'C', 'D'].includes(model))
      throw Error('Invalid grid.')
    return [
      [1304, '1010' + bits(parseInt(id.slice(0, 8), 16), 32) + '10'],
      [
        1330,
        bits(parseInt(id.replaceAll('-', '').slice(8, 14), 16), 24) +
          bits(count, 7) +
          bits(page, 2) +
          bits(choices ?? 4, 3) +
          bits('ABCD'.indexOf(model), 2),
      ],
    ]
  }
  const first = bits(parseInt(id.slice(0, 8), 16), 32) + '01'
  if (choices == null) return [[1304, '1011' + first]]
  if (![2, 3, 4, 5].includes(choices)) throw Error('Invalid grid.')
  return [
    [1304, '0' + bits(choices, 3) + first],
    [1330, bits(parseInt(id.replaceAll('-', '').slice(8, 16), 16), 32) + bits(count, 6)],
  ]
}
// Registration points map the sheet plane into camera coordinates.
export function projection([a, b, c, d]) {
  const x = b.x - c.x,
    y = b.y - c.y,
    u = d.x - c.x,
    v = d.y - c.y
  const dx = a.x - b.x + c.x - d.x,
    dy = a.y - b.y + c.y - d.y,
    det = x * v - u * y
  if (Math.abs(det) < 1000) throw Error('Select all four corners again.')
  const g = (dx * v - u * dy) / det,
    h = (x * dy - dx * y) / det
  return (X, Y) => {
    const s = (X - 60) / 880,
      t = (Y - 60) / 1294
    return ['x', 'y'].map(
      (k) => (a[k] + s * ((1 + g) * b[k] - a[k]) + t * ((1 + h) * d[k] - a[k])) / (1 + g * s + h * t),
    )
  }
}
export function bubble(i, j) {
  return [165 + 445 * Math.floor(i / 20) + j * 78, 321 + (i % 20) * 49]
}
export function sheet(c, page = 0) {
  const pages = pagesFor(c.items.length)
  if (!Number.isInteger(page) || page < 0 || page >= pages) throw Error('Invalid sheet page.')
  const canvas = document.createElement('canvas')
  canvas.width = 1000
  canvas.height = 1414
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, 1000, 1414)
  ctx.fillStyle = '#102435'
  for (const x of [60, 940]) for (const y of [60, 1354]) ctx.fillRect(x - 18, y - 18, 36, 36)
  ctx.font = 'bold 28px Arial'
  ctx.fillText('English Teacher Hub   /   Answer sheet', 105, 73)
  ctx.font = 'bold 22px Arial'
  ctx.fillText(c.title, 85, 130, 655)
  ctx.fillText(c.id.slice(0, 8), 765, 130)
  ctx.font = '20px Arial'
  ctx.fillText('Student code  ___________________      Class  __________      Date  __________', 85, 184)
  ctx.fillText('Fill one circle completely in dark ink. Keep all four square markers visible.', 85, 237)
  ctx.lineWidth = 2
  c.items.slice(page * 40, page * 40 + 40).forEach((q, i) => {
    for (let j = 0; j < (c.paperChoices ?? 4); j++) {
      const [x, y] = bubble(i, j)
      ctx.textAlign = 'center'
      if (i % 20 === 0) ctx.fillText(letters[j], x, 285)
      if (!j) ctx.fillText(String(40 * page + i + 1), x - 72, y + 7)
      ctx.beginPath()
      ctx.arc(x, y, 15, 0, 2 * Math.PI)
      ctx.stroke()
    }
  })
  ctx.fillStyle = '#102435'
  for (const [y, code] of bands(c.id, c.items.length, c.paperChoices, page, c.model))
    Array.from(code).forEach((bit, i) => {
      if (bit === '1') ctx.fillRect(110 + i * 20, y - 10, 15, 20)
    })
  ctx.font = '17px Arial'
  ctx.fillText(
    (pages > 1
      ? 'Grid 3 · Page ' + (page + 1) + ' of ' + pages
      : c.paperChoices
        ? 'Grid 2 · ' + c.paperChoices + ' choices'
        : 'English Teacher Hub') +
      ' · Form ' +
      (c.model || 'A') +
      '    /    ' +
      c.items.length +
      ' questions    /    ' +
      c.id.slice(0, 8),
    500,
    1360,
  )
  return canvas
}
// Local luminance comparison keeps dark and bright halves of the same sheet comparable.
function markers(gray, w, h) {
  const stride = w + 1,
    sum = new Uint32Array(stride * (h + 1)),
    ink = new Uint8Array(gray.length)
  for (let y = 0; y < h; y++) {
    let row = 0
    for (let x = 0; x < w; x++) {
      row += gray[y * w + x]
      sum[(y + 1) * stride + x + 1] = sum[y * stride + x + 1] + row
    }
  }
  const r = Math.max(12, Math.round(Math.min(w, h) * 0.043))
  for (let y = 1; y < h - 1; y++) {
    const a = Math.max(0, y - r),
      b = Math.min(h, y + r)
    for (let x = 1; x < w - 1; x++) {
      const l = Math.max(0, x - r),
        u = Math.min(w, x + r)
      const local =
        (sum[b * stride + u] - sum[a * stride + u] - sum[b * stride + l] + sum[a * stride + l]) /
        ((u - l) * (b - a))
      ink[y * w + x] = gray[y * w + x] < local * 0.58
    }
  }
  const stack = new Int32Array(gray.length),
    corners = [null, null, null, null]
  for (let start = 0; start < ink.length; start++) {
    if (!ink[start]) continue
    let n = 1,
      count = 0,
      left = w,
      top = h,
      right = 0,
      bottom = 0
    stack[0] = start
    ink[start] = 0
    while (n) {
      const i = stack[--n],
        x = i % w,
        y = Math.floor(i / w)
      count++
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
      for (const j of [i - 1, i + 1, i - w, i + w])
        if (ink[j]) {
          ink[j] = 0
          stack[n++] = j
        }
    }
    const dx = right - left + 1,
      dy = bottom - top + 1,
      x = (right + left) / 2,
      y = (bottom + top) / 2
    if (dx < r * 0.37 || dx > r * 1.7 || dy / dx < 0.58 || dy / dx > 1.6 || count / (dx * dy) < 0.61) continue
    const index = y < h / 2 ? (x < w / 2 ? 0 : 1) : x > w / 2 ? 2 : 3
    const weight = Math.hypot(x / w - 0.5, y / h - 0.5)
    if (!corners[index] || corners[index].weight < weight) corners[index] = { x, y, weight }
  }
  if (corners.some((p) => !p))
    throw Error('Markers unclear. Tap the four squares clockwise starting at top left.')
  return corners
}
// Only registration searches the reduced image. Every ID bit, answer and
// reference sample still comes from the original luminance buffer.
function coarseCorners(gray, w, h) {
  const width = w >> 1,
    height = h >> 1,
    small = new Uint8Array(width * height)
  for (let y = 0; y < height; y++) {
    let i = 2 * y * w
    for (let x = 0; x < width; x++, i += 2)
      small[y * width + x] = (gray[i] + gray[i + 1] + gray[i + w] + gray[i + w + 1] + 2) >> 2
  }
  return markers(small, width, height).map(({ x, y, weight }) => ({ x: x * 2 + 0.5, y: y * 2 + 0.5, weight }))
}
export function analyze({ data, width: w, height: h }, id, count, points, choices, model = 'A') {
  const pages = pagesFor(count)
  const gray = new Uint8Array(w * h)
  for (let i = 0; i < gray.length; i++)
    gray[i] = (data[i * 4] * 77 + data[i * 4 + 1] * 150 + data[i * 4 + 2] * 29) >> 8
  if (!points && Math.min(w, h) >= 900) {
    try {
      return readSheet(gray, w, h, coarseCorners(gray, w, h), id, count, pages, choices, model)
    } catch {
      // A faint or cropped marker can be lost on reduction. Re-run the
      // complete registration and ID checks before requiring manual corners.
    }
  }
  return readSheet(gray, w, h, points || markers(gray, w, h), id, count, pages, choices, model)
}
function readSheet(gray, w, h, found, id, count, pages, choices, model) {
  let map, corners
  function light(x, y, r) {
    let total = 0,
      n = 0
    for (let a = -r; a <= r; a += 2)
      for (let b = -r; b <= r; b += 2) {
        if (a * a + b * b > r * r) continue
        const [u, v] = map(x + a, y + b).map(Math.round)
        if (u < 0 || u >= w || v < 0 || v >= h) throw Error('Sheet outside frame.')
        total += gray[u + v * w]
        n++
      }
    return total / n
  }
  const identifiers = Array.from({ length: pages }, (_, page) => bands(id, count, choices, page, model))
  let page = -1
  for (let turn = 0; turn < 4; turn++) {
    corners = found.map((_, i) => found[(i + turn) % 4])
    map = projection(corners)
    page = identifiers.findIndex((expected) =>
      expected.every(([y, code]) =>
        [...code].every((bit, i) => {
          const x = 117 + i * 20
          const value = light(x, y, 4) / Math.max(1, light(x, 1283, 3))
          return bit === '1' ? value < 0.5 : value > 0.75
        }),
      ),
    )
    if (page >= 0) break
    if (turn === 3) throw Error('Sheet ID unreadable or wrong activity. Check the printout or reset corners.')
  }
  const rows = Array.from({ length: Math.min(40, count - page * 40) }, (_, i) => {
    const fill = Array.from({ length: choices ?? 4 }, (_, j) => {
      const [x, y] = bubble(i, j)
      const background = (light(x - 26, y, 4) + light(x + 26, y, 4)) / 2
      return Math.max(0, 1 - light(x, y, 9) / Math.max(1, background))
    })
    const [top, second] = [...fill].sort((a, b) => b - a)
    // A mostly rubbed-out answer beside a solid mark can leave a large
    // fill gap. Require dark coverage AND a clean runner-up independently.
    const status =
      top < 0.07 ? 'Blank' : second > 0.45 ? 'Multiple' : top > 0.74 && second < 0.07 ? 'Marked' : 'Uncertain'
    return {
      status,
      answer: status === 'Marked' ? fill.indexOf(top) : -2,
      confidence: Math.round(100 * (top - second)),
      fill,
    }
  })
  return { corners, rows, page }
}
