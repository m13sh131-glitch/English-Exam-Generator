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
export function trace(root, char, t, fail, done) {
  const paths = guides[char].split(' M').map((s, i) => (i ? 'M' + s : s))
  root.innerHTML = `<div class="forms" dir="rtl">${forms[char] || char}</div><svg class="pen" viewBox="0 0 120 120" aria-label="${t('Trace|تتبّع')} ${char}" tabindex="0">
 <path d="M0 16H120M0 60H120M0 102H120" stroke="#d6d1f8" stroke-dasharray="3"/>
 ${paths.map((d) => `<path class="stroke" d="${d}" fill="none" stroke-linecap="round" stroke-width="9"/>`).join('')}
 <circle id="origin" fill="#218661" r="4"/><path id="arrow" d="M-3 -4L3 0L-3 4" stroke="#452fb7" stroke-width="2" fill="none"/>
 <polyline fill="none" stroke="#ed7443" stroke-width="4" stroke-linecap="round"/></svg>
 <div class="step"></div><label class="repeat">${t('Path tolerance|هامش التتبع')}<select id="tolerance"><option value="16">${t('Wide|واسع')}</option><option value="12" selected>${t('Standard|عادي')}</option><option value="7">${t('Precise|دقيق')}</option></select></label><button id="replayPen" disabled>${t('Replay last stroke|إعادة آخر خط')}</button><output id="coverage"></output><button id="guidePen">${t('Show direction|اعرض الاتجاه')}</button> <button id="stepPen">${t('Keyboard step|خطوة بلوحة المفاتيح')}</button>`
  const svg = root.querySelector('svg'),
    strokes = [...svg.querySelectorAll('.stroke')],
    ink = svg.querySelector('polyline')
  let index = 0,
    cursor = 0,
    active = false,
    points = [],
    path,
    length
  const at = (n) => path.getPointAtLength(Math.min(n, length))
  function start() {
    active = false
    points = []
    cursor = 0
    ink.setAttribute('points', '')
    if (index === paths.length) {
      root.querySelectorAll('button').forEach((b) => (b.disabled = true))
      done()
      return
    }
    path = strokes[index]
    length = path.getTotalLength()
    strokes.forEach((p, i) =>
      p.setAttribute('stroke', i < index ? '#65c5aa' : i === index ? '#b2a6f8' : '#e3e1f1'),
    )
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
    if (
      !document.body.classList.contains('still') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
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
      fail()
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
    else fail()
    start()
  }
  root.querySelector('#guidePen').onclick = () => {
    start()
    for (let i = 0; i <= length; i++) draw(at(i))
    if (!document.body.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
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
    for (let i = cursor; i <= Math.min(length, cursor + 18); i++) draw(at(i))
    cursor += 18
    if (cursor >= length) {
      index++
      start()
    }
  }
  start()
}
