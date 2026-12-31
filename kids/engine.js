import { escape as e, shuffle, normalize } from '../engine.js'
import { catalog } from '../assets/catalog.js'
import { imageURL, illustration } from '../shared/media.js'
import { trace } from './tracing.js'
import { icon } from '../assets/icons.js'

export const translate = (ar) => (s) => {
  const [en, arabic] = String(s).split('|')
  return ar && arabic ? arabic : en
}
const btn = (i, text, extra = '') => `<button data-pick="${i}" ${extra}>${text}</button>`
function tile(x, t) {
  return Object.hasOwn(catalog, x)
    ? `<img class="glyph" src="${e(imageURL({ id: x }))}" alt="${e(t(catalog[x][0]))}">`
    : e(t(x))
}
export function prepare(game, level) {
  const n = level + 2
  if (['pairs', 'memory'].includes(game.mode)) return [{ pairs: shuffle(game.rounds[0].pairs).slice(0, n) }]
  const rounds = shuffle(game.rounds).slice(0, game.custom ? game.rounds.length : n)
  return rounds.map((r) => {
    if (!r.choices) return { ...r }
    return {
      ...r,
      choices: shuffle([r.answer, ...shuffle(r.choices.filter((x) => x !== r.answer)).slice(0, level)]),
    }
  })
}
export function clock(hour) {
  const angle = (hour * Math.PI) / 6
  return `<svg class="clock" role="img" aria-label="Short hand at ${hour}, long hand at 12" viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="#fff" stroke="#6c55db" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<text x="${60 + 45 * Math.sin(((i + 1) * Math.PI) / 6)}" y="${64 - 45 * Math.cos(((i + 1) * Math.PI) / 6)}" font-size="11" text-anchor="middle">${i + 1}</text>`).join('')}<path stroke="#ea7748" stroke-width="3" d="M60 60V24"/><path stroke="#252453" stroke-width="5" d="M60 60l${25 * Math.sin(angle)} ${-25 * Math.cos(angle)}"/><circle cx="60" cy="60" r="4" fill="#252453"/></svg>`
}
function pairGame(root, r, mode, t, fail, done) {
  const memory = mode === 'memory',
    n = r.pairs.length
  const pack = (k) => shuffle(r.pairs.map((pair, i) => ({ value: pair[k], i, side: k })))
  const deck = memory ? shuffle([...pack(0), ...pack(1)]) : [...pack(0), ...pack(1)]
  root.innerHTML = `<div dir="ltr" class="${memory ? 'memory' : 'pairs'}" style="--rows:${n}">${deck.map((c, j) => btn(j, memory ? '?' : tile(c.value, t))).join('')}</div>`
  const buttons = [...root.querySelectorAll('button')]
  let first = -1,
    busy = false,
    remaining = n
  buttons.forEach(
    (b, j) =>
      (b.onclick = () => {
        if (busy || j === first || b.disabled) return
        const card = deck[j]
        if (first < 0 && !memory && card.side === 1) {
          fail()
          return
        }
        b.classList.add('lit')
        b.innerHTML = tile(card.value, t)
        if (first < 0) {
          first = j
          return
        }
        const a = buttons[first]
        if (card.i === deck[first].i) {
          a.disabled = b.disabled = true
          remaining--
          first = -1
          if (!remaining) done()
        } else {
          fail()
          busy = true
          setTimeout(() => {
            a.classList.remove('lit')
            b.classList.remove('lit')
            if (memory) b.textContent = a.textContent = '?'
            first = -1
            busy = false
          }, 600)
        }
      }),
  )
}
function ordering(root, r, t, fail, done) {
  const pieces = shuffle(r.sequence)
  if (pieces.join() === r.sequence.join()) pieces.push(pieces.shift())
  let n = 0
  root.innerHTML = `<div class="prompt">${tile(r.prompt, t)}</div><div class="built" aria-live="polite" dir="${/^[ا-ي]/.test(r.sequence[0]) ? 'rtl' : 'ltr'}"></div><div class="choices">${pieces.map((x, i) => btn(i, tile(x, t))).join('')}</div>`
  root.querySelectorAll('button').forEach(
    (b, i) =>
      (b.onclick = () => {
        if (pieces[i] !== r.sequence[n]) return fail(r.sequence[n])
        b.disabled = true
        n++
        root.querySelector('.built').textContent = r.sequence
          .slice(0, n)
          .join(r.sequence.every((x) => x.length === 1) ? '' : ' ')
        if (n === pieces.length) done()
      }),
  )
}
function jigsaw(root, r, t, fail, done) {
  const src = imageURL({ id: r.prompt })
  const parts = [0, 1, 2, 3],
    order = shuffle(parts)
  if (order.join() === parts.join()) order.reverse()
  let selected = -1
  root.innerHTML =
    tile(r.prompt, t) + '<div dir="ltr" class="jigsaw">' + parts.map((i) => btn(i, '')).join('') + '</div>'
  const buttons = [...root.querySelectorAll('button')]
  function render() {
    buttons.forEach((b, i) => {
      const k = order[i]
      b.style.backgroundImage = 'url("' + src + '")'
      b.style.backgroundPosition = (k % 2) * 100 + '% ' + Math.floor(k / 2) * 100 + '%'
      b.setAttribute('aria-label', t('Piece |قطعة ') + (k + 1) + t(' in place | في المكان ') + (i + 1))
      b.classList.toggle('lit', selected === i)
    })
  }
  render()
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (selected < 0) selected = i
        else {
          const a = selected
          ;[order[a], order[i]] = [order[i], order[a]]
          selected = -1
          if (order.join() === parts.join()) {
            render()
            done()
            return
          }
          if (order[a] !== a && order[i] !== i) fail()
        }
        render()
      }),
  )
}
function maze(root, r, t, fail, done) {
  let x = 0,
    y = 0
  const keys = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight']
  root.innerHTML =
    '<div dir="ltr" class="maze" role="img"></div><div dir="ltr" class="choices">' +
    ['←', '↑', '↓', '→'].map((v, i) => btn(i, v)).join('') +
    '</div>'
  const grid = root.querySelector('.maze')
  const render = () => {
    grid.innerHTML = r.map
      .flatMap((row, j) =>
        [...row].map(
          (v, i) =>
            '<span class="' +
            (v === '#' ? 'wall' : '') +
            '">' +
            (x === i && y === j ? '🦊' : j === 4 && i === 4 ? '🏁' : '') +
            '</span>',
        ),
      )
      .join('')
    grid.setAttribute('aria-label', t('Row, column|الصف والعمود') + ' ' + (y + 1) + ', ' + (x + 1))
  }
  function step(i) {
    const a = x + [-1, 0, 0, 1][i],
      b = y + [0, -1, 1, 0][i]
    if (r.map[b]?.[a] !== '.') return fail()
    x = a
    y = b
    render()
    if (x === 4 && y === 4) done()
  }
  root.onkeydown = (ev) => {
    const i = keys.indexOf(ev.key)
    if (i >= 0) {
      ev.preventDefault()
      step(i)
    }
  }
  root.querySelectorAll('button').forEach((b, i) => (b.onclick = () => step(i)))
  render()
  root.querySelector('button').focus({ preventScroll: true })
}
function listen(root, r, t) {
  const play = root.querySelector('#hear')
  const transcript = root.querySelector('.transcript')
  play.onclick = () => {
    const lang = /[\u0600-\u06ff]/.test(r.prompt) ? 'ar' : 'en'
    const voice = window.speechSynthesis?.getVoices().find((v) => v.localService && v.lang.startsWith(lang))
    if (!voice) {
      transcript.textContent = t('No local voice. Read instead: |لا يوجد صوت محلي. اقرأ النص ') + r.prompt
      return
    }
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(r.prompt)
    u.voice = voice
    u.lang = voice.lang
    u.rate = 0.8
    u.onerror = () => {
      transcript.textContent = r.prompt
    }
    speechSynthesis.speak(u)
  }
}
function choices(root, r, mode, t, fail, done, step, n) {
  const prompt =
    mode === 'clock'
      ? clock(+r.prompt)
      : mode === 'listen'
        ? `<button id="hear">${icon('volume-2')} ${t('Listen|استمع')}</button><div class="transcript"></div><details><summary>${t('Read instead|اقرأ النص')}</summary>${e(r.prompt)}</details>`
        : tile(r.prompt, t)
  const race = { goal: '⚽', space: '🚀', race: '🚗' }[mode]
  const deck = mode === 'treasure' ? Array.from({ length: 9 }, (_, i) => String(i + 1)) : r.choices
  root.innerHTML =
    (race
      ? `<div dir="ltr" class="track"><span style="left:${(step / n) * 86}%">${tile(race, t)}</span>${mode === 'goal' ? '🥅' : '🏁'}</div>`
      : '') +
    `<div dir="auto" class="prompt" ${mode === 'sort' ? 'draggable="true"' : ''}>${prompt}${illustration(r)}</div><div class="choices ${mode}" dir="ltr">${deck.map((v, i) => btn(i, mode === 'treasure' ? '🎁' : tile(v, t), mode === 'treasure' ? 'aria-label="' + t('Row |صف ') + (Math.floor(i / 3) + 1) + t(' column | عمود ') + ((i % 3) + 1) + '"' : '')).join('')}</div>`
  if (mode === 'listen') listen(root, r, t)
  const options = [...root.querySelectorAll('[data-pick]')]
  options.forEach((b, i) => {
    const pick = () => {
      if (deck[i] === r.answer) {
        if (race) root.querySelector('.track span').style.left = ((step + 1) / n) * 86 + '%'
        b.classList.add('lit')
        done()
      } else {
        b.classList.add('miss')
        fail(r.answer)
      }
    }
    b.onclick = pick
    if (mode === 'sort') {
      b.ondragover = (ev) => ev.preventDefault()
      b.ondrop = (ev) => {
        ev.preventDefault()
        pick()
      }
    }
  })
}
export function answerTiles(answer) {
  const words = answer.trim().split(/\s+/u)
  if (words.length > 1) return { pieces: words, joiner: ' ' }
  const pieces =
    typeof Intl.Segmenter === 'function'
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(words[0]),
          (part) => part.segment,
        )
      : Array.from(words[0])
  return { pieces, joiner: '' }
}

function buildAnswer(root, r, t, fail, done) {
  const { pieces, joiner } = answerTiles(r.answer)
  const order = shuffle(pieces)
  if (order.join(joiner) === pieces.join(joiner)) order.push(order.shift())
  const chosen = []
  root.innerHTML =
    '<div class="prompt" dir="auto">' +
    e(r.prompt) +
    illustration(r) +
    '</div><p>' +
    t('Put the tiles in order.|رتّب البطاقات.') +
    '</p><div class="built" role="status" dir="auto"></div><div class="choices">' +
    order.map((word, i) => btn(i, e(word))).join('') +
    '</div><button id="undoTile">' +
    t('Undo|تراجع') +
    '</button> <button id="checkTiles">' +
    t('Check|تحقق') +
    '</button>'
  const tiles = [...root.querySelectorAll('[data-pick]')]
  const undo = root.querySelector('#undoTile'),
    check = root.querySelector('#checkTiles')
  const text = () => chosen.map((i) => order[i]).join(joiner)
  function update() {
    root.querySelector('.built').textContent = text()
    undo.disabled = !chosen.length
    check.disabled = chosen.length !== order.length
  }
  tiles.forEach(
    (tile, i) =>
      (tile.onclick = () => {
        chosen.push(i)
        tile.disabled = true
        update()
        ;(tiles.find((b) => !b.disabled) || check).focus({ preventScroll: true })
      }),
  )
  undo.onclick = () => {
    const tile = tiles[chosen.pop()]
    tile.disabled = false
    update()
    tile.focus()
  }
  check.onclick = () => {
    if (text() === pieces.join(joiner)) return done()
    fail()
    const first = chosen.findIndex((i, j) => order[i] !== pieces[j])
    for (const i of chosen.splice(first)) tiles[i].disabled = false
    update()
    tiles.find((b) => !b.disabled).focus()
  }
  update()
}
export function mountRound(root, game, r, t, fail, done, step, n) {
  const mode = game.mode
  if (mode === 'tiles') return buildAnswer(root, r, t, fail, done)
  if (mode === 'recall' || mode === 'dictation') {
    root.innerHTML =
      '<div class="prompt">' +
      e(r.prompt) +
      illustration(r) +
      '</div>' +
      (mode === 'dictation'
        ? '<button id="hear">' + t('Listen|استمع') + '</button><div class="transcript" role="status"></div>'
        : '') +
      '<label>' +
      t('Type the answer|اكتب الإجابة') +
      '<input dir="auto" maxlength="140" autocomplete="off" spellcheck="false"></label><button id="checkRecall">' +
      t('Check|تحقق') +
      '</button>'
    if (mode === 'dictation') listen(root, { prompt: r.answer }, t)
    const answer = root.querySelector('input')
    const check = () => {
      if (normalize(answer.value) === normalize(r.answer)) done()
      else {
        fail()
        answer.select()
      }
    }
    answer.onkeydown = (ev) => {
      if (ev.key === 'Enter' && !ev.isComposing) check()
    }
    root.querySelector('#checkRecall').onclick = check
    answer.focus()
    return
  }
  if (mode === 'cards') {
    root.innerHTML =
      '<div class="prompt">' +
      e(r.prompt) +
      illustration(r) +
      '</div><button id="flipCard">' +
      t('Reveal answer|اكشف الإجابة') +
      '</button>'
    root.querySelector('button').onclick = () => {
      root.querySelector('button').remove()
      root.insertAdjacentHTML(
        'beforeend',
        '<p>' +
          e(r.answer) +
          '</p><button>' +
          t('I remembered|تذكرت') +
          '</button> <button>' +
          t('Practice more|تدريب إضافي') +
          '</button>',
      )
      const [a, b] = root.querySelectorAll('button')
      a.onclick = done
      b.onclick = () => {
        fail()
        done()
      }
    }
    return
  }
  if (mode === 'trace') return trace(root, r.prompt, t, fail, done)
  if (mode === 'pairs' || mode === 'memory') return pairGame(root, r, mode, t, fail, done)
  if (mode === 'maze') return maze(root, r, t, fail, done)
  if (mode === 'jigsaw') return jigsaw(root, r, t, fail, done)
  if (mode === 'order') return ordering(root, r, t, fail, done)
  return choices(root, r, mode, t, fail, done, step, n)
}
