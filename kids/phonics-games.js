import { lessons, closed, labels } from './phonics-data.js'
import { art, owl, scene } from './phonics-art.js'
import { trace, traceClosed } from './tracing.js'
import { escape as e } from '../engine.js'

export const titles = [
  'أين الحرف؟',
  'صوت الحركة',
  'قصير أم طويل؟',
  'ضَع الحركة',
  'أَكْمِل المدّ',
  'صائد السكون',
  'طابِق الصوت',
  'بالونات الحروف',
  'قطار الأبجدية',
  'الصورة والحرف',
  'ذاكرة الأصوات',
  'مرسم الحروف',
  'ركّب الكلمة',
  'كنز الأصوات',
  'متاهة نُورَة',
  'سلّتا المدّ',
  'الحرف الساكن',
  'لغز الصورة',
  'استمع وقارن',
  'اكتشف العالم',
]
const choose = (a) => a[Math.floor(Math.random() * a.length)]
function mix(items) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[k]] = [a[k], a[i]]
  }
  return a
}
const picture = (w) => (w.image ? '<img alt="" width="100" src="' + w.image + '">' : art(w.pic))
const letters = (w) => w.text.match(/[\u0621-\u064a][\u064b-\u0652]*/gu)
const btn = (title, attr = '') => '<button ' + attr + '>' + title + '</button>'
export function games(ctx, id) {
  const { root, $, render, index, sound, words, settings, profile, track, lesson, level } = ctx
  const l = lessons[index],
    core = l.sounds,
    other = mix(lessons.filter((x) => x !== l))
  const menu = () => games(ctx)
  root.classList.remove('won')
  if (!id) {
    render(
      '<section class="phBox"><button id="myWorld">عالم ' +
        l.letter +
        '</button><div class="gamesNav">' +
        titles
          .map((name, i) =>
            btn(
              art(lessons[(index + i) % 28].words[0].pic) +
                name +
                (settings.rewards && profile.letters[index]?.games.includes(i + 1) ? ' ★' : ''),
              'data-game="' + (i + 1) + '"',
            ),
          )
          .join('') +
        '</div></section>',
      'اختر لعبة. يمكنك المحاولة متى شئت!',
      undefined,
      'ready',
    )
    $('myWorld').onclick = () => lesson()
    root.querySelectorAll('[data-game]').forEach((el) => (el.onclick = () => games(ctx, +el.dataset.game)))
    return
  }
  const again = () => games(ctx, id)
  let done = false,
    mistakes = 0
  function task(instruction, html) {
    render(
      '<section class="phBox playPh"><h2>' +
        (typeof id === 'string' ? 'اسمع واختر الصورة' : titles[id - 1]) +
        '</h2><div id="phRound">' +
        html +
        '</div><div id="feedbackPh" role="status"></div><div class="phRow">' +
        btn('العب مجددًا', 'id="againPh"') +
        btn('كل الألعاب', 'id="listPh"') +
        btn('الدرس', 'id="myWorld"') +
        '</div></section>',
      instruction,
      undefined,
      id === 12 ? 'write' : id === 6 || id === 17 ? 'closed' : id === 19 ? 'listen' : 'choose',
    )
    $('againPh').onclick = again
    $('listPh').onclick = menu
    $('myWorld').onclick = () => lesson()
  }
  function judge(ok, target, answer, final = true) {
    if (done) return
    track('result', target, ok, answer)
    if (!ok) {
      mistakes++
      sound.speak('retry')
    }
    $('feedbackPh').textContent = ok ? (final ? 'أحسنت يا بطل!' : 'رائع! استمر') : 'هيا نحاول مرة أخرى!'
    if (ok && final) win()
  }
  function win() {
    if (done) return
    done = true
    if (typeof id === 'number') track('games', id)
    sound.celebrate()
    $('feedbackPh').textContent = mistakes ? 'ممتاز! واصلت المحاولة.' : 'رائع! اكتمل النشاط.'
    if (settings.rewards) {
      root.classList.add('won')
      $('feedbackPh').insertAdjacentHTML(
        'beforeend',
        art(l.words[typeof id === 'number' ? (id - 1) % 5 : 0].pic) + ' ★',
      )
    }
  }
  function hear(s) {
    sound.play([s])
  }
  function choices(seq, correct, instruction, preview = '', text = (x) => x.text, clip = correct) {
    const deck = mix(seq)
    task(
      instruction,
      preview +
        (clip ? btn('استمع', 'id="listenPh" class="phMain"') : '') +
        '<div class="choicePh">' +
        deck.map((x, k) => btn(e(text(x)), 'data-pick="' + k + '"')).join('') +
        '</div>',
    )
    if (clip) {
      $('listenPh').onclick = () => hear(clip)
      hear(clip)
    }
    root.querySelectorAll('[data-pick]').forEach(
      (el) =>
        (el.onclick = () => {
          if (done) return
          const x = deck[+el.dataset.pick]
          judge(x === correct, correct.id, x.id)
          if (x === correct) el.classList.add('matchPh')
          else el.classList.add('retryPh')
        }),
    )
  }
  if (typeof id === 'string') {
    const target = words.find((w) => w.id === id)
    if (!target) return menu()
    const deck = mix([target, ...mix(l.words).slice(0, 3)])
    task(
      'استمع إلى الكلمة ثم اختر الصورة الصحيحة.',
      btn('استمع', 'id="listenPh"') +
        '<div class="choicePh">' +
        deck
          .map((v, i) => btn(picture(v), 'aria-label="الخيار ' + (i + 1) + '" data-listen="' + i + '"'))
          .join('') +
        '</div>',
    )
    $('listenPh').onclick = () => hear(target)
    root.querySelectorAll('[data-listen]').forEach(
      (el) =>
        (el.onclick = () => {
          if (done) return
          const choice = deck[+el.dataset.listen]
          if (choice === target) track('words', target.id)
          judge(choice === target, target.id, choice.id)
        }),
    )
    hear(target)
    return
  }
  const count = level > 4 ? 5 : 3
  if (id === 1)
    return choices(
      [l, ...other.slice(0, count - 1)].map((x) => x.name),
      l.name,
      'استمع إلى اسم حرفي واختره.',
      '',
      (v) => lessons.find((t) => t.name === v).letter,
    )
  if (id === 2)
    return choices(
      core.slice(0, 3),
      choose(core.slice(0, 3)),
      'ما الحركة التي سمعتها؟',
      '',
      (v) => labels[core.indexOf(v)],
    )
  if (id === 3 || id === 16) {
    const seq = mix(core.slice(0, 6)).slice(0, id === 3 ? 2 : 6)
    let step = 0
    task(
      id === 3 ? 'استمع فقط. هل الصوت قصير أم ممدود؟' : 'ضع كل بطاقة في سلّتها.',
      '<div id="cargo"></div>' +
        btn('استمع', 'id="listenPh"') +
        '<div class="choicePh">' +
        btn('قصير', 'id="shortPh"') +
        btn('ممدود', 'id="longPh"') +
        '</div>',
    )
    function draw() {
      $('cargo').textContent = (id === 16 ? seq[step].text : '؟') + ' · ' + (step + 1) + ' / ' + seq.length
      $('listenPh').onclick = () => hear(seq[step])
      hear(seq[step])
    }
    function answer(long) {
      if (done) return
      const correct = core.indexOf(seq[step]) >= 3 === long
      judge(correct, seq[step].id, long ? 'ممدود' : 'قصير', step === seq.length - 1)
      if (correct && !done) {
        if (id === 16) $(long ? 'longPh' : 'shortPh').textContent += ' ' + seq[step].text
        step++
        draw()
      }
    }
    $('shortPh').onclick = () => answer(false)
    $('longPh').onclick = () => answer(true)
    draw()
    return
  }
  if (id === 4 || id === 5) {
    const offset = id === 4 ? 0 : 3,
      deck = core.slice(offset, offset + 3),
      correct = choose(deck)
    choices(
      deck,
      correct,
      id === 4 ? 'اختر الحركة الناقصة.' : 'اختر حرف المدّ المناسب للصوت.',
      '<div id="cargo">' + (id === 4 ? l.letter : core[deck.indexOf(correct)].text + ' + ؟') + '</div>',
      (x) => (id === 4 ? ['◌َ', '◌ِ', '◌ُ'] : ['ا', 'ي', 'و'])[deck.indexOf(x)],
    )
    root.querySelectorAll('[data-pick]').forEach((el) =>
      el.addEventListener('click', () => {
        if (done) $('cargo').textContent = correct.text
      }),
    )
    return
  }
  if (id === 6)
    return choices(
      [core[6], ...mix(core.slice(0, 6)).slice(0, 3)],
      core[6],
      'ابحث عن المقطع الذي ينتهي بحرف ساكن.',
      '',
      (x) => x.text,
      null,
    )
  if (id === 7) return choices(core, choose(core), 'اسمع المقطع ثم طابقه مع بطاقته.')
  if (id === 8) {
    const seq = mix([l, l, l, ...other.slice(0, 5)])
    let left = 3
    task(
      'افقع البالونات الثلاثة التي تحمل حرف ' + l.letter + '.',
      '<div class="choicePh balloons">' +
        seq.map((v, k) => btn(v.letter, 'data-pop="' + k + '"')).join('') +
        '</div>',
    )
    root.querySelectorAll('[data-pop]').forEach(
      (el) =>
        (el.onclick = () => {
          const item = seq[+el.dataset.pop]
          if (item === l) {
            el.disabled = true
            el.style.visibility = 'hidden'
            left--
            hear(l.name)
          }
          judge(item === l, l.name.id, item.name.id, !left)
        }),
    )
    return
  }
  if (id === 9 || id === 13) {
    const word = choose(l.words),
      start = Math.min(28 - count, Math.max(index - 1, 0))
    const order = id === 9 ? lessons.slice(start, start + count).map((x) => x.letter) : letters(word)
    const tiles = mix(order)
    task(
      id === 9 ? 'أوصل عربات القطار حسب الترتيب الهجائي.' : 'حرّك الحروف بالضغط عليها لتكوين الكلمة.',
      (id === 9 ? art('train') : picture(word) + btn('استمع', 'id="listenPh"')) +
        '<div id="cargo">…</div><div class="choicePh">' +
        tiles.map((a, i) => btn(a, 'data-tile="' + i + '"')).join('') +
        '</div>' +
        btn('تراجع', 'id="undoTile"'),
    )
    if (id === 13) $('listenPh').onclick = () => hear(word)
    const selected = []
    const redraw = () =>
      ($('cargo').textContent = selected.map((x) => x.textContent).join(id === 9 ? ' ــ ' : '') || '…')
    $('undoTile').onclick = () => {
      if (!done && selected.length) {
        selected.pop().disabled = false
        redraw()
      }
    }
    root.querySelectorAll('[data-tile]').forEach(
      (el) =>
        (el.onclick = () => {
          if (done) return
          const correct = order[selected.length]
          const match = el.textContent === correct
          if (match) {
            selected.push(el)
            el.disabled = true
            redraw()
          }
          judge(match, correct, el.textContent, selected.length === order.length)
        }),
    )
    return
  }
  if (id === 10) {
    const deck = mix([l, ...other.slice(0, count - 1)]),
      word = choose(words)
    task(
      'أي صورة تبدأ بحرف ' + l.letter + '؟',
      '<div class="choicePh">' +
        deck
          .map((x, i) =>
            btn(
              picture(x === l ? word : x.words[0]),
              'aria-label="الصورة ' + (i + 1) + '" data-image-ph="' + i + '"',
            ),
          )
          .join('') +
        '</div>',
    )
    root.querySelectorAll('[data-image-ph]').forEach(
      (el) =>
        (el.onclick = () => {
          if (done) return
          const target = deck[+el.dataset.imagePh],
            entry = target === l ? word : target.words[0]
          judge(target === l, word.id, entry.id)
          el.append(entry.text)
          el.disabled = true
          hear(entry)
        }),
    )
    return
  }
  if (id === 11) {
    const cards = mix(core).slice(0, 3)
    const deck = mix(
      cards.flatMap((a, i) => [
        { a, i, voice: true },
        { a, i, voice: false },
      ]),
    )
    let first,
      matched = 0,
      locked = false
    task(
      'اكشف بطاقتين. ابحث عن كل صوت وبطاقته المكتوبة.',
      '<div class="choicePh memory">' +
        deck.map((o, i) => btn('؟', 'aria-label="بطاقة ' + (i + 1) + '" data-memory="' + i + '"')).join('') +
        '</div>',
    )
    root.querySelectorAll('[data-memory]').forEach(
      (el) =>
        (el.onclick = () => {
          if (locked || el === first || done) return
          const card = deck[+el.dataset.memory]
          el.textContent = card.voice ? 'صوت' : card.a.text
          if (card.voice) hear(card.a)
          if (!first) {
            first = el
            return
          }
          const prior = deck[+first.dataset.memory],
            pair = first
          first = null
          if (prior.i === card.i) {
            pair.disabled = el.disabled = true
            pair.textContent = el.textContent = card.a.text
            matched++
          } else {
            locked = true
            setTimeout(() => {
              el.textContent = pair.textContent = '؟'
              locked = false
            }, 950)
          }
          judge(prior.i === card.i, prior.a.id, card.a.id, matched === 3)
        }),
    )
    return
  }
  if (id === 12) {
    task(
      'تتبّع النقاط من السهم. جرّب قلمك الحرّ أيضًا.',
      '<div id="tracerPh"></div><details><summary>لوحة الكتابة الحرة</summary>' +
        inkTools([...l.shapes, core[6].text, ...closed.map((w) => w.text)]) +
        '</details>',
    )
    trace(
      $('tracerPh'),
      l.base,
      (s) => s.split('|')[1],
      () => judge(false, l.base, 'مسار'),
      () => {
        track('writing')
        win()
      },
    )
    freehand($('inkPh'), $, settings)
    return
  }
  if (id === 14) {
    const order = mix(core).slice(0, 3)
    let step = 0
    task(
      'اجمع ثلاثة مفاتيح بالترتيب الذي تسمعه.',
      '<div id="loot">' +
        art('chest') +
        '</div>' +
        btn('اسمع الترتيب', 'id="listenPh"') +
        '<div class="choicePh">' +
        mix(order)
          .map((s) => btn(s.text, 'data-key-ph="' + s.id + '"'))
          .join('') +
        '</div>',
    )
    $('listenPh').onclick = () => sound.play(order.slice(step))
    $('listenPh').click()
    root.querySelectorAll('[data-key-ph]').forEach(
      (el) =>
        (el.onclick = () => {
          if (done) return
          const target = order[step].id
          if (target === el.dataset.keyPh) {
            step++
            el.disabled = true
            $('loot').insertAdjacentHTML('beforeend', art('key'))
          }
          judge(target === el.dataset.keyPh, target, el.dataset.keyPh, step === 3)
        }),
    )
    return
  }
  if (id === 15) {
    const target = choose([2, 8])
    let pos = 0
    task(
      'حرّك نُورَة بالأسهم إلى حرف ' + l.letter + ' عبر الممرّ.',
      '<div id="mazePh" dir="ltr" tabindex="0"></div><div dir="ltr" class="choicePh">' +
        ['←', '↑', '↓', '→'].map((x, i) => btn(x, 'data-step="' + [-1, -3, 3, 1][i] + '"')).join('') +
        '</div>',
    )
    function draw() {
      $('mazePh').innerHTML = Array.from(
        { length: 9 },
        (_, i) =>
          '<span>' +
          (pos === i
            ? owl
            : i === 1 || i === 7
              ? '■'
              : i === target
                ? l.letter
                : i === 2 || i === 8
                  ? other[0].letter
                  : '·') +
          '</span>',
      ).join('')
    }
    function move(step) {
      const dest = pos + step
      if (
        done ||
        dest < 0 ||
        dest > 8 ||
        [1, 7].includes(dest) ||
        (Math.abs(step) === 1 && Math.floor(pos / 3) !== Math.floor(dest / 3))
      )
        return
      pos = dest
      draw()
      if ([2, 8].includes(dest))
        judge(dest === target, l.letter, dest === target ? l.letter : other[0].letter)
    }
    root.querySelectorAll('[data-step]').forEach((el) => (el.onclick = () => move(+el.dataset.step)))
    $('mazePh').onkeydown = (ev) => {
      const n = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -3, ArrowDown: 3 }[ev.key]
      if (n) {
        ev.preventDefault()
        move(n)
      }
    }
    draw()
    return
  }
  if (id === 17 || id === 18) {
    const w = id === 17 ? choose(closed) : choose(l.words)
    const glyphs = letters(w),
      missing =
        id === 17 ? glyphs.findIndex((x) => x.includes('ْ')) : Math.floor(Math.random() * glyphs.length)
    const deck =
      id === 17
        ? glyphs.map((text, i) => ({ text, id: w.id + '-' + i }))
        : [
            { text: glyphs[missing][0], id: w.id },
            ...mix(lessons.filter((x) => x.letter !== glyphs[missing][0]))
              .slice(0, 3)
              .map((x) => ({ text: x.letter, id: x.name.id })),
          ]
    const wanted = deck[id === 17 ? missing : 0]
    choices(
      deck,
      wanted,
      id === 17 ? 'أيّ حرف يحمل السكون؟' : 'ما الحرف الذي يُكْمِل الكلمة؟',
      picture(w) +
        '<div id="cargo">' +
        glyphs.map((x, i) => (i === missing && id === 18 ? 'ـ□ـ' : x)).join('') +
        '</div>',
      (x) => x.text,
      w,
    )
    return
  }
  if (id === 19) {
    const s = choose(core)
    task(
      'استمع، سجّل ثم قارن. إن لم يتوفر الميكروفون، ردّد بصوتك.',
      '<div id="cargo">' +
        s.text +
        '</div>' +
        btn('استمع', 'id="listenPh"') +
        '<div class="micPh"></div>' +
        btn('ردّدت بنفسي', 'id="compared" disabled'),
    )
    $('listenPh').onclick = async () => {
      if (await sound.play([s])) {
        track('heard', s.id)
        if ($('compared')) $('compared').disabled = false
      }
    }
    sound.mic(root.querySelector('.micPh'))
    $('compared').onclick = win
    return
  }
  const deck = mix(words.slice(0, 5)),
    found = new Set()
  task(
    'استكشف المشهد والمس خمس صور لتعرف أسماءها.',
    '<div class="discovery">' +
      scene(index) +
      deck
        .map((w, i) => btn(picture(w), 'aria-label="اكتشف ' + (i + 1) + '" data-find="' + i + '"'))
        .join('') +
      '</div><div id="cargo">٠ / ٥</div>',
  )
  root.querySelectorAll('[data-find]').forEach(
    (el) =>
      (el.onclick = () => {
        const w = deck[+el.dataset.find]
        found.add(w.id)
        el.classList.add('matchPh')
        track('words', w.id)
        $('cargo').textContent = w.text + ' · ' + found.size + ' / ٥'
        if (found.size === 5) win()
        hear(w)
      }),
  )
}
function freehand(canvas, $, settings) {
  const ctx = canvas.getContext('2d')
  let lines = [],
    redo = [],
    active,
    pointer,
    job = 0
  function draw(limit = Infinity) {
    ctx.clearRect(0, 0, 720, 260)
    ctx.fillStyle = '#cedbea'
    ctx.font = 'bold 146px PhNaskh'
    ctx.textAlign = 'center'
    ctx.fillText($('samplePh').selectedOptions[0].textContent, 360, 165)
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#55399c'
    for (const line of lines) {
      ctx.beginPath()
      for (const pt of line) {
        if (limit-- <= 0) break
        ctx.lineTo(...pt)
        if (line.length === 1) ctx.lineTo(pt[0] + 0.1, pt[1])
      }
      ctx.stroke()
    }
  }
  const stroke = (ev) => {
    if (!active || pointer !== ev.pointerId || active.length >= 1500) return
    const b = canvas.getBoundingClientRect()
    active.push([((ev.clientX - b.left) * 720) / b.width, ((ev.clientY - b.top) * 260) / b.height])
    draw()
  }
  canvas.onpointerdown = (ev) => {
    if (active || lines.length >= 100 || ev.button !== 0) return
    pointer = ev.pointerId
    job++
    canvas.setPointerCapture(ev.pointerId)
    active = []
    lines.push(active)
    redo = []
    stroke(ev)
  }
  canvas.onpointermove = stroke
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (ev) => {
        if (pointer === ev.pointerId) active = null
      }
  $('undoInk').onclick = () => {
    job++
    if (lines.length) redo.push(lines.pop())
    draw()
  }
  $('redoInk').onclick = () => {
    job++
    if (redo.length) lines.push(redo.pop())
    draw()
  }
  $('samplePh').onchange = $('cleanInk').onclick = () => {
    job++
    active = null
    lines = []
    redo = []
    draw()
  }
  $('replayInk').onclick = () => {
    if (settings.still || matchMedia('(prefers-reduced-motion: reduce)').matches) return draw()
    const stamp = ++job,
      total = lines.reduce((n, v) => n + v.length, 0)
    let n = 0
    function frame() {
      if (!canvas.isConnected || stamp !== job) return
      draw(n)
      if (n < total) {
        n += Math.ceil(total / 120)
        requestAnimationFrame(frame)
      }
    }
    frame()
  }
  draw()
}

// Keep the preceding vowel and final consonant together in every spoken
// example. Individual tiles are silent, including the tile carrying sukun.
export function sukun(ctx) {
  const { $, root, render, sound, lesson, index, track, settings } = ctx
  const current = lessons[index]
  const models = [
    ...new Set([
      current.sounds[6],
      ...current.extra,
      ...[1, 4, 23].map((i) => lessons[i].sounds[6]),
      ...closed,
    ]),
  ]
  render(
    '<section class="phBox sukunLab"><h2>ورشة السُّكون</h2>' +
      '<label>اختر مقطعًا أو كلمة<select id="closedSample">' +
      models.map((item, i) => '<option value="' + i + '">' + e(item.text) + '</option>').join('') +
      '</select></label><p>انطق المتحرّك أوّلًا، ثمّ قِف على السّاكن من دون إضافة حركة إليه.</p>' +
      '<div class="phRow" id="closedSteps"></div><div class="phRow">' +
      btn('', 'id="movingSound"') +
      btn('', 'id="wholeSound" class="phMain"') +
      '</div><h3>رتّب البطاقات من اليمين إلى اليسار</h3>' +
      '<div id="closedTiles" class="phRow"></div><output id="assembledPh"></output>' +
      '<p id="closedHint" role="status"></p>' +
      btn('حاول مجدّدًا', 'id="resetClosed"') +
      '<details id="writeClosed"><summary>اكتب المقطع أو الكلمة</summary>' +
      '<div id="pairGuide"></div><h3>جرّب الكتابة الحرّة</h3>' +
      inkTools(models.map((item) => item.text)) +
      '</details>' +
      btn('عُد إلى حرفي', 'id="backClosed"') +
      '</section>',
    'استمع إلى الفرق ثم ركّب المقطع واكتبه.',
    undefined,
    'closed',
  )
  $('backClosed').onclick = () => lesson()
  freehand($('inkPh'), $, settings)
  // Only one selector controls the listening model and the writing guide.
  $('samplePh').closest('label').hidden = true
  function chooseModel() {
    sound.stop()
    $('cue').textContent = ''
    root.classList.remove('won')
    const item = models[$('closedSample').selectedIndex]
    traceClosed($('pairGuide'), item.text)
    const pieces = letters(item)
    const closedIndex = pieces.findIndex((x) => x.includes('ْ'))
    const carrier = pieces[closedIndex][0]
    const moving = lessons.find((x) => x.letter === carrier).sounds[0]
    const prefix = pieces.slice(0, closedIndex).join('')
    const pair = prefix + pieces[closedIndex]
    const rest = pieces.slice(closedIndex + 1).join('')
    $('samplePh').selectedIndex = $('closedSample').selectedIndex
    $('cleanInk').click()
    $('closedSteps').innerHTML =
      (item.pic ? art(item.pic) : '') +
      '<div><b>' +
      prefix +
      '</b>المتحرّك</div><div><b>' +
      pieces[closedIndex] +
      '</b>السّاكن</div>' +
      '<div><b><em>' +
      pair +
      '</em>' +
      rest +
      '</b>معًا</div>'
    $('movingSound').textContent = 'متحرّك · ' + moving.text
    $('movingSound').onclick = () => sound.play([moving])
    $('wholeSound').textContent = 'استمع · ' + item.text
    $('wholeSound').onclick = () => sound.play([item])
    for (const id of ['wholeSound', 'closedSteps']) $(id).dataset.sound = item.id
    $('movingSound').dataset.sound = moving.id
    function reset() {
      root.classList.remove('won')
      $('assembledPh').textContent = ''
      $('closedHint').textContent = 'ابدأ بالحرف المتحرّك.'
      const deck = mix(pieces)
      let pos = 0
      if (deck.join('') === item.text) deck.reverse()
      $('closedTiles').replaceChildren()
      for (const piece of deck) {
        const tile = document.createElement('button')
        tile.textContent = piece
        tile.onclick = () => {
          if (tile.disabled) return
          const correct = piece === pieces[pos]
          if (!correct) {
            $('closedHint').textContent =
              pos === closedIndex ? 'ابحث عن الحرف الذي فوقه سكون.' : 'انظر إلى النموذج وحاول مرّة أخرى.'
            track('result', item.id, false, piece)
            sound.speak('retry')
            return
          }
          tile.disabled = true
          $('assembledPh').textContent += piece
          pos++
          if (pos === pieces.length) {
            $('closedHint').textContent = 'أحسنت! اقرأ ما كتبت ثم جرّب بقلمك.'
            track('result', item.id, true)
            if (settings.rewards) root.classList.add('won')
            sound.play([item])
          } else $('closedHint').textContent = pos === closedIndex ? 'صِل المتحرّك بالساكن.' : 'أكمل الكلمة.'
        }
        $('closedTiles').append(tile)
      }
    }
    $('resetClosed').onclick = reset
    reset()
  }
  $('closedSample').onchange = chooseModel
  chooseModel()
}

function inkTools(samples) {
  return (
    '<label>النموذج<select id="samplePh">' +
    samples.map((x, i) => '<option value="' + i + '">' + e(x) + '</option>').join('') +
    '</select></label><canvas width="720" height="260" id="inkPh" aria-label="لوحة الكتابة"></canvas>' +
    btn('تراجع', 'id="undoInk"') +
    btn('إعادة', 'id="redoInk"') +
    btn('مسح', 'id="cleanInk"') +
    btn('عرض', 'id="replayInk"')
  )
}
