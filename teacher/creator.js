import { savedList, download } from '../shared/storage.js'
import { parsePack, readPack } from '../shared/packages.js'
import { escape as e, shuffle } from '../engine.js'
import { licenseFields } from './lesson.js'
import { illustration } from '../shared/media.js'
import { choosePicture } from './pictures.js'
import { zone } from '../kids/zone.js'

export function creator(app, seed, notify) {
  const games = savedList('eth.games', (p) => typeof p?.title === 'string' && Array.isArray(p.items))
  const unavailable = games.warning ? '<p role="alert" data-safety>' + e(games.warning) + '</p>' : ''
  const draft = structuredClone(seed || { title: '', objective: '', grade: 1, items: [] })
  let selected = -1
  const $ = (id) => app.querySelector('#' + id)
  function open(p, index = -1) {
    Object.assign(draft, structuredClone(p))
    selected = index
    draw()
  }
  function draw() {
    const library = games.items
    app.innerHTML = `<div class="studio"><section class="panel"><h2>My games</h2>${unavailable}
 <label>Import a teacher game<input id="readGame" type="file" accept=".json"></label>
 <button id="newGame">New game</button>
 ${library.map((p, i) => `<div class="bankrow"><button data-library="${i}">${e(p.title)}</button> <button data-trash="${i}">Delete</button></div>`).join('')}
 <p class="muted">These games include solutions. Review imported text and images before playing with children.</p>
 </section><section class="panel"><h2>Game settings</h2><div class="formgrid">
 <label>Title<input id="gameTitle" maxlength="120" value="${e(draft.title)}"></label>
 <label>Learning objective<input id="goal" maxlength="200" value="${e(draft.objective)}"></label>
 <label>Format<select id="format"><option value="quiz">Quiz</option><option value="race">Car race</option><option value="goal">Football</option><option value="cards">Flashcards</option><option value="recall">Typed recall</option><option value="tiles">Build the answer</option><option value="dictation">Listen and type</option></select></label>
 <label>Difficulty<select id="difficulty"><option value="1">1 · Two choices</option><option value="2">2 · Three choices</option><option value="3">3 · Four choices</option></select></label>
 <label>Grade<input type="number" id="gameGrade" min="0" max="12" value="${draft.grade}"></label>
 ${licenseFields(draft)}</div><div class="toolbar"><button class="primary" id="playGame">Preview game</button><button id="saveGame">Save game</button><button id="exportGame">Export game</button></div>
 <details><summary>Build from words</summary><label>One clue and answer per line, separated by =<textarea id="words" placeholder="A small pet that purrs = cat"></textarea></label><button id="makeWords">Add at least four pairs</button></details>
 <div id="customRows"></div><button id="addRow">Add question</button></section></div>`
    $('format').value = draft.mode || 'quiz'
    $('difficulty').value = draft.difficulty || 2
    function add(q = { question: '', options: ['', '', '', ''], correct: '' }) {
      const row = document.createElement('fieldset'),
        group = crypto.randomUUID()
      row.className = 'editrow'
      row.image = q.image
      row.innerHTML = `<label>Question<input maxlength="400" value="${e(q.question)}"></label><div class="customPic">${illustration(q)}</div><button class="setPic">Choose picture</button>
 ${q.options.map((v, i) => `<label class="choice"><input type="radio" name="${group}" aria-label="Correct choice ${i + 1}" ${q.correct ? (v === q.correct ? 'checked' : '') : !i ? 'checked' : ''}><input type="text" aria-label="Option ${i + 1}" maxlength="140" value="${e(v)}" placeholder="Option ${i + 1}"></label>`).join('')}
 <button class="remove">Remove</button>`
      row.querySelector('.setPic').onclick = () =>
        choosePicture(row.image, (p) => {
          row.image = p
          row.querySelector('.customPic').innerHTML = illustration(row)
        })
      row.querySelector('.remove').onclick = () => row.remove()
      $('customRows').append(row)
    }
    draft.items.forEach(add)
    $('addRow').onclick = () => add()
    $('makeWords').onclick = async () => {
      const pairs = $('words')
        .value.trim()
        .split('\n')
        .map((s) => s.split('=').map((x) => x.trim()))
      const answers = pairs.map((p) => p[1])
      if (
        pairs.length < 4 ||
        pairs.length > 100 ||
        pairs.some((p) => p.length !== 2 || !p[0] || !p[1]) ||
        new Set(answers).size !== pairs.length
      )
        return notify('Enter 4–100 distinct pairs, like “Clue = word”.')
      pairs.forEach(([question, correct]) =>
        add({
          question,
          correct,
          options: shuffle([correct, ...shuffle(answers.filter((x) => x !== correct)).slice(0, 3)]),
        }),
      )
      $('words').value = ''
    }
    function collect() {
      const items = [...$('customRows').children].map((row) => {
        const options = [...row.querySelectorAll('[type=text]')].map((input) => input.value.trim())
        return {
          question: row.querySelector('input').value.trim(),
          options,
          correct: options[[...row.querySelectorAll('[type=radio]')].findIndex((x) => x.checked)],
          image: row.image,
        }
      })
      return parsePack({
        format: 'eth/7',
        kind: 'game',
        title: $('gameTitle').value,
        objective: $('goal').value,
        author: $('author').value,
        license: $('license').value,
        grade: Number($('gameGrade').value),
        mode: $('format').value,
        difficulty: Number($('difficulty').value),
        audio: '',
        items,
      })
    }
    const action = (id, fn) =>
      ($(id).onclick = async () => {
        try {
          await fn(collect())
        } catch (err) {
          notify(err.message)
        }
      })
    action('saveGame', async (pack) => {
      const next = library.slice()
      if (selected < 0) next.unshift(pack)
      else next[selected] = pack
      await games.replace(next)
      open(pack, Math.max(0, selected))
      notify('Saved on this device.')
    })
    action('exportGame', (pack) => download('game.eth.json', JSON.stringify(pack)))
    action('playGame', (pack) => {
      const game = {
        ...pack,
        custom: true,
        instruction: pack.objective,
        rounds: pack.items.map((q) => ({
          prompt: q.question,
          image: q.image,
          answer: q.correct,
          choices: q.options,
        })),
      }
      zone(app, () => open(pack, selected), game)
    })
    $('newGame').onclick = () => creator(app, null, notify)
    $('readGame').onchange = async (ev) => {
      try {
        const pack = await readPack(ev.target.files[0])
        if (pack.kind !== 'game') throw Error('Import papers in Exam Studio.')
        open(pack)
      } catch (err) {
        notify(err.message)
      }
    }
    app
      .querySelectorAll('[data-library]')
      .forEach((b) => (b.onclick = () => open(library[+b.dataset.library], +b.dataset.library)))
    app.querySelectorAll('[data-trash]').forEach(
      (b) =>
        (b.onclick = async () => {
          if (confirm('Delete this saved game?')) {
            try {
              await games.replace(library.filter((_, i) => i !== +b.dataset.trash))
              creator(app, null, notify)
            } catch (err) {
              notify(err.message)
            }
          }
        }),
    )
  }
  draw()
}
