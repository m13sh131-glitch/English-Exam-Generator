import { connected, closedGuide } from './arabic-paths.js'
// Guides use a 120 × 120 teaching grid. Each path is one ordered pen stroke.
const bowl = 'M105 52 Q116 87 62 87 Q10 87 18 52'
const teeth = 'M106 50 Q110 88 88 72 Q74 90 66 68 Q61 84 52 78 Q51 109 23 101 Q10 95 18 74'
const jim = 'M32 39 Q43 26 64 38 L92 48 Q26 51 27 86 Q30 114 89 101'
const sad = 'M59 72 Q96 22 105 56 Q115 80 54 74 Q45 67 45 74 Q44 103 24 98 Q10 94 15 75'
const ta = 'M22 84 Q82 29 95 62 Q107 88 23 84 M40 16V70'
const ain = 'M69 26 Q46 12 37 39 Q33 56 59 56 L86 45 Q24 60 31 89 Q36 111 87 98'
export const guides = {
  A: 'M60 15L22 102 M60 15L98 102 M39 65H81',
  B: 'M30 16V102 M30 16H61C96 16 96 57 61 57H30 M30 57H63C104 57 104 102 63 102H30',
  C: 'M96 29C45 -15 11 39 30 81Q51 119 96 89',
  D: 'M30 16V102 M30 16C119 10 119 108 30 102',
  E: 'M30 16V102 M30 16H91 M30 58H80 M30 102H91',
  F: 'M30 16V102 M30 16H91 M30 58H80',
  G: 'M94 31C13 -32 0 145 95 94V63H66',
  H: 'M25 16V102 M95 16V102 M25 58H95',
  I: 'M60 16V102 M34 16H86 M34 102H86',
  J: 'M85 16V80Q80 118 34 89 M45 16H100',
  K: 'M27 16V102 M92 16L28 61L95 102',
  L: 'M30 16V102H92',
  M: 'M20 102V16L60 74L100 16V102',
  N: 'M23 102V16L97 102V16',
  O: 'M60 16C9 16 9 103 60 103C111 103 111 16 60 16',
  P: 'M30 16V102 M30 16H63C104 16 104 63 63 63H30',
  Q: 'M60 16C9 16 9 99 60 99C111 99 111 16 60 16 M68 76L99 106',
  R: 'M30 16V102 M30 16H63C104 16 104 61 63 61H30 M58 61L95 102',
  S: 'M91 28C37 -12 3 55 60 59C118 64 80 130 23 90',
  T: 'M18 16H102 M60 16V102',
  U: 'M26 16V72C26 113 94 113 94 72V16',
  V: 'M21 16L60 102L99 16',
  W: 'M14 16L33 102L60 50L87 102L106 16',
  X: 'M23 16L97 102 M97 16L23 102',
  Y: 'M21 16L60 60L99 16 M60 60V102',
  Z: 'M22 16H98L22 102H98',
  ا: 'M60 15L62 98',
  ب: bowl + ' M57 102h5',
  ت: bowl + ' M67 35h5 M48 35h5',
  ث: bowl + ' M57 22h5 M68 36h5 M46 36h5',
  ج: jim + ' M57 76h5',
  ح: jim,
  خ: jim + ' M54 17h5',
  ذ: 'M62 30 Q115 95 31 82 M55 14h5',
  ص: sad,
  ض: sad + ' M82 29h5',
  ط: ta,
  ظ: ta + ' M77 31h5',
  ع: ain,
  غ: ain + ' M52 10h5',
  ف: 'M97 65 Q63 60 86 40 Q105 27 102 73 Q100 93 34 88 Q11 87 21 55 M90 18h5',
  ق: 'M91 63 Q57 56 78 38 Q98 28 95 68 C90 112 11 113 27 64 M92 15h5 M73 15h5',
  ك: 'M91 15L94 80 Q92 94 38 90 Q15 89 23 61 M60 37L45 49Q70 47 46 66',
  ل: 'M86 16L89 79C89 110 17 113 29 69',
  م: 'M63 61C114 69 78 28 66 45Q63 49 63 61Q26 60 35 79L41 106',
  ه: 'M67 38C120 83 29 103 31 72Q32 50 67 38',
  د: 'M62 30 Q115 95 31 82',
  ر: 'M86 42Q99 82 32 97',
  ز: 'M86 42Q99 82 32 97 M80 24h5',
  س: teeth,
  ش: teeth + ' M78 24h5 M90 37h5 M67 37h5',
  ن: 'M86 47C118 117 4 117 33 47 M57 43h5',
  و: 'M86 62C36 62 70 12 84 46Q101 86 30 101',
  ي: 'M100 38C82 9 57 61 79 62C137 69 3 120 23 54 M62 101h5 M42 101h5',
}
export const forms = Object.fromEntries(
  Array.from('ابتثجحخدذرزسشصضطظعغفقكلمنهوي', (c) => [
    c,
    'ادذرزو'.includes(c) ? c + ' ـ' + c : c + ' ' + c + 'ـ ـ' + c + 'ـ ـ' + c,
  ]),
)
// Single-storey manuscript forms. Descenders use the lower part of the grid.
export const lowercase = {
  a: 'M82 52C72 32 31 42 33 70Q34 104 82 82 M82 42V92',
  b: 'M37 12V92 M37 55Q76 22 87 58C97 90 62 105 37 81',
  c: 'M85 52C61 24 28 52 36 78Q46 103 85 85',
  d: 'M82 52C46 22 17 66 43 88Q62 100 82 82 M82 12V92',
  e: 'M33 64H86C89 28 33 32 33 65Q35 108 86 82',
  f: 'M81 21Q53 4 53 40V95 M31 48H78',
  g: 'M82 50C32 15 12 96 64 86L82 78 M82 40V90Q80 126 38 105',
  h: 'M36 12V94 M36 61C48 34 84 36 84 62V94',
  i: 'M60 44V94 M58 22H62',
  j: 'M70 40V91Q69 121 41 105 M68 19H72',
  k: 'M38 12V94 M84 41L38 68L88 94',
  l: 'M60 12V94',
  m: 'M20 42V94 M20 59Q40 24 59 57V94 M59 57Q88 22 100 58V94',
  n: 'M36 42V94 M36 61C48 34 84 36 84 62V94',
  o: 'M60 42C23 42 23 94 60 94C97 94 97 42 60 42',
  p: 'M37 38V111 M37 49Q79 20 86 59Q92 99 37 80',
  q: 'M82 50C37 18 14 85 57 87Q73 87 82 76 M82 39V111',
  r: 'M43 42V94 M43 61Q59 33 83 46',
  s: 'M82 48C53 28 16 58 60 66C104 74 74 109 35 87',
  t: 'M56 19V76Q56 102 83 88 M31 44H81',
  u: 'M35 42V72Q38 109 84 81 M84 42V94',
  v: 'M30 42L60 94L90 42',
  w: 'M16 42L37 94L60 55L82 94L104 42',
  x: 'M34 42L86 94 M86 42L34 94',
  y: 'M32 36L59 82 M86 36L45 111',
  z: 'M33 42H87L33 94H87',
}
// Continuous joins, with detached dots practiced as separate strokes.
export const joined = {
  نبت: 'M109 48Q116 77 87 73Q78 73 77 57Q80 77 56 73Q49 72 49 57Q54 85 17 72Q7 69 13 49 M98 31h4 M64 89h4 M36 36h4 M22 36h4',
  بين: 'M109 45Q115 67 91 67Q82 67 82 49Q85 75 56 67Q50 66 51 51C74 104 1 112 15 63 M99 84h4 M69 83h4 M56 83h4 M28 52h4',
  تاج: 'M106 48Q112 71 87 70H73V25 M96 32h4 M82 32h4 M10 49Q33 39 56 54C-18 63 11 109 52 98 M33 79h4',
  باب: 'M106 48Q112 71 87 70H73V25 M58 54Q69 88 22 78Q7 75 13 54 M94 86h4 M32 93h4',
  بيت: 'M109 49Q116 77 87 73Q78 73 77 57Q80 77 56 73Q49 72 49 57Q54 85 17 72Q7 69 13 49 M94 90h4 M69 91h4 M56 91h4 M36 36h4 M22 36h4',
  بنت: 'M109 49Q116 77 87 73Q78 73 77 57Q80 77 56 73Q49 72 49 57Q54 85 17 72Q7 69 13 49 M94 90h4 M63 43h4 M36 36h4 M22 36h4',
  تين: 'M109 45Q115 67 91 67Q82 67 82 49Q85 75 56 67Q50 66 51 51C74 104 1 112 15 63 M104 28h4 M90 28h4 M69 83h4 M56 83h4 M28 52h4',
  يد: 'M106 50Q114 73 74 72Q61 72 53 56Q82 91 18 82 M91 91h4 M76 91h4',
}
export function traceClosed(root, text) {
  if (!/^[ء-يً-ْ]{4,14}$/u.test(text)) throw Error('Unknown syllable.')
  const model = closedGuide(text, guides)
  const intro = model.link
    ? 'صِل الحرف الأوّل بالثاني، ثمّ مدّ الخط إلى الحرف التالي.'
    : 'ارفع القلم بين الحرفين. لا يتصل الحرف الأول بما بعده.'
  const heading =
    '<p>' +
    intro +
    ' تتبّع الحركة ثم السّكون بعد الحروف.</p><div class="forms" dir="rtl">' +
    model.pair +
    (model.keys[1].endsWith('ـ') ? 'ـ' : '') +
    '</div>'
  const repeat = () => traceClosed(root, text)
  drawGuide(root, model.pair, (s) => s.split('|')[1], heading, model.strokes, null, null, repeat, true)
}

export function trace(root, original, t, fail, done, char = original) {
  if (!Object.hasOwn(guides, original)) throw Error('Unknown guide.')
  const choices = forms[original]
    ? [...forms[original].split(' '), ...Object.keys(joined)]
    : [original, original.toLowerCase()]
  if (!choices.includes(char)) throw Error('Unknown practice form.')
  const paths = (guides[char] || lowercase[char] || connected[char] || joined[char])
    .split(' M')
    .map((s, i) => ({ path: i ? 'M' + s : s, x: 0 }))
  const position = (c) =>
    !connected[c]
      ? ''
      : c.endsWith('ـ')
        ? c.startsWith('ـ')
          ? t('Middle|وسط الكلمة')
          : t('Beginning|أوّل الكلمة')
        : t('End|آخر الكلمة')
  const heading = `<label class="repeat">${t('Practice form|نموذج التدريب')}<select id="penForm">${choices.map((c) => '<option value="' + c + '" ' + (c === char ? 'selected' : '') + '>' + c + (position(c) ? ' · ' + position(c) : '') + '</option>').join('')}</select></label><div class="forms" dir="rtl">${forms[char] || char}</div>`
  const repeat = () => trace(root, original, t, fail, done, char)
  drawGuide(
    root,
    char,
    t,
    heading,
    paths,
    char === original ? fail : null,
    char === original ? done : null,
    repeat,
    false,
  )
  const form = root.querySelector('#penForm')
  form.onchange = () => {
    trace(root, original, t, fail, done, form.value)
    root.querySelector('#penForm').focus()
  }
}
function drawGuide(root, char, t, heading, paths, fail, done, repeat, pair) {
  const delta = pair ? 26 : 0
  root.innerHTML =
    heading +
    `<svg class="pen" viewBox="0 0 ${pair ? '250 162' : '120 120'}" aria-label="${t('Trace|تتبّع')} ${char}" tabindex="0">
 <path d="${pair ? 'M0 42H250M0 101H250M0 128H250' : 'M0 16H120M0 60H120M0 102H120'}" stroke="#d6d1f8" stroke-dasharray="3"/>
 ${paths.map(({ path, x }) => `<path class="stroke" d="${path}" transform="translate(${x} ${delta})" fill="none" stroke-linecap="round" stroke-width="9"/>`).join('')}
 <circle id="origin" fill="#218661" r="4"/><path id="arrow" d="M-3 -4L3 0L-3 4" stroke="#452fb7" stroke-width="2" fill="none"/>
 <polyline fill="none" stroke="#ed7443" stroke-width="4" stroke-linecap="round"/></svg>
 <div class="step" aria-live="polite"></div><button id="undoPen" disabled>${t('Undo stroke|تراجع عن الخط')}</button><button id="redoPen" disabled>${t('Redo stroke|إعادة الخط')}</button><label class="repeat">${t('Path tolerance|هامش التتبع')}<select id="tolerance"><option value="16">${t('Wide|واسع')}</option><option value="12" selected>${t('Standard|عادي')}</option><option value="7">${t('Precise|دقيق')}</option></select></label><button id="replayPen" disabled>${t('Replay last stroke|إعادة آخر خط')}</button><output id="coverage"></output><button id="guidePen">${t('Show direction|اعرض الاتجاه')}</button> <button id="stepPen">${t('Keyboard step|خطوة بلوحة المفاتيح')}</button> <button id="resetPen">${t('Start again|أعد المحاولة')}</button>`
  root.querySelector('#resetPen').onclick = () => {
    repeat()
    root.querySelector('#stepPen').focus()
  }
  const undo = root.querySelector('#undoPen'),
    redo = root.querySelector('#redoPen')
  let furthest = 0
  undo.onclick = () => {
    if (index > 0) {
      index--
      start()
    }
  }
  redo.onclick = () => {
    if (index < furthest) {
      index++
      start()
    }
  }
  const svg = root.querySelector('svg'),
    strokes = [...svg.querySelectorAll('.stroke')],
    ink = svg.querySelector('polyline')
  let index = 0,
    cursor = 0,
    active = false,
    points = [],
    path,
    length
  const at = (n) => {
    const pt = path.getPointAtLength(Math.min(n, length))
    return { x: pt.x + paths[index].x, y: pt.y + delta }
  }
  function start() {
    active = false
    points = []
    cursor = 0
    ink.setAttribute('points', '')
    furthest = Math.max(furthest, index)
    undo.disabled = index === 0
    redo.disabled = index >= furthest
    strokes.forEach((p, i) =>
      p.setAttribute('stroke', i < index ? '#65c5aa' : i === index ? '#b2a6f8' : '#e3e1f1'),
    )
    svg.querySelector('circle').style.visibility = svg.querySelector('#arrow').style.visibility =
      index === paths.length ? 'hidden' : 'visible'
    if (index === paths.length) {
      if (!done) {
        if (pair) {
          root.querySelector('.step').textContent = 'أحسنت! جرّب الآن الكتابة بيدك.'
          return
        }
        root.querySelector('.step').textContent = t(
          'Practice complete. Return to the original form to finish the round.|اكتمل التدريب. ارجع إلى النموذج الأصلي لإكمال الجولة.',
        )
        return
      }
      root.querySelectorAll('button').forEach((b) => (b.disabled = true))
      root.querySelector('#penForm').disabled = true
      done()
      return
    }
    path = strokes[index]
    length = path.getTotalLength()
    const a = at(0),
      b = at(12)
    svg.querySelector('circle').setAttribute('cx', a.x)
    svg.querySelector('circle').setAttribute('cy', a.y)
    svg
      .querySelector('#arrow')
      .setAttribute(
        'transform',
        `translate(${b.x} ${b.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`,
      )
    root.querySelector('.step').textContent = t('Stroke |الخط ') + (index + 1) + ' / ' + paths.length
  }
  function draw(p) {
    points.push(p.x + ',' + p.y)
    ink.setAttribute('points', points.join(' '))
  }
  let previous,
    last = [],
    backward = 0
  const replay = root.querySelector('#replayPen'),
    coverage = root.querySelector('#coverage')
  replay.onclick = () => {
    start()
    ink.setAttribute('points', last.join(' '))
    if (!root.closest('.still') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const len = ink.getTotalLength()
      ink.animate(
        [
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDasharray: len, strokeDashoffset: 0 },
        ],
        { duration: 1200 },
      )
    }
  }
  function report() {
    last = points.slice()
    replay.disabled = !last.length
    coverage.textContent =
      t('Path covered · |المسار المتتبّع · ') +
      Math.min(100, Math.round((cursor / length) * 100)) +
      '%' +
      (backward > 8 ? t(' · Follow the arrow| · اتبع السهم') : '')
  }
  function sample(ev) {
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse())
    const from = previous || p
    const count = Math.max(1, Math.min(60, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 3)))
    previous = p
    for (let n = 1; n <= count && active; n++)
      compare({ x: from.x + ((p.x - from.x) * n) / count, y: from.y + ((p.y - from.y) * n) / count })
  }
  function compare(p) {
    let best = Infinity,
      next = cursor
    for (let i = Math.max(0, cursor - 5); i <= Math.min(length + 1, cursor + 24); i++) {
      const q = at(i),
        dist = Math.hypot(q.x - p.x, q.y - p.y)
      if (dist < best) {
        best = dist
        next = i
      }
    }
    backward += Math.max(0, cursor - next - 1)
    if (
      backward > 16 ||
      best > +root.querySelector('#tolerance').value ||
      (!points.length && Math.hypot(p.x - at(0).x, p.y - at(0).y) > 10)
    ) {
      report()
      active = false
      fail?.()
      start()
      return
    }
    cursor = Math.max(cursor, next)
    draw(p)
  }
  svg.onpointerdown = (ev) => {
    if (index === paths.length || !ev.isPrimary) return
    start()
    svg.setPointerCapture(ev.pointerId)
    previous = null
    backward = 0
    active = true
    sample(ev)
  }
  svg.onpointermove = (ev) => {
    if (active && ev.isPrimary) sample(ev)
  }
  svg.onpointercancel = () => {
    if (active) start()
  }
  svg.onpointerup = (ev) => {
    if (!active || !ev.isPrimary) return
    sample(ev)
    if (!active) return
    report()
    if (length < 8 || cursor >= length * 0.88) index++
    else fail?.()
    start()
  }
  root.querySelector('#guidePen').onclick = () => {
    if (index === paths.length) return
    start()
    for (let i = 0; i <= length; i++) draw(at(i))
    if (!root.closest('.still') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      ink.animate(
        [
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDasharray: length, strokeDashoffset: 0 },
        ],
        { duration: 1300 },
      )
    points = []
  }
  root.querySelector('#stepPen').onclick = () => {
    if (index === paths.length) return
    for (let i = cursor; i <= Math.min(length, cursor + 18); i++) draw(at(i))
    cursor += 18
    if (cursor >= length) {
      index++
      start()
    }
  }
  start()
}
