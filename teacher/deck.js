import { escape as e } from '../engine.js'
import { illustration } from '../shared/media.js'
import { credit } from '../shared/packages.js'
import { download } from '../shared/storage.js'
import { editor } from '../shared/vault.js'
import { choosePicture } from './pictures.js'
import { licenseFields } from './lesson.js'
import { resource, kinds, checkSlides } from './resources.js'
import { raster } from './exports.js'

const slide = (kind, title) => ({ kind, title, body: '', notes: '', answer: '', options: [] })
function generate(items, meta) {
  const list = [slide('Title', meta.title || 'Today’s lesson')]
  if (meta.audio) list.push({ ...slide('Listening', 'Listen for details'), body: meta.audio })
  return [
    ...list,
    ...items.map((q) => ({
      ...slide('Quiz', q.question),
      image: q.image,
      options: q.options,
      answer: q.correct,
      notes: q.explanation || '',
    })),
  ]
}
const css = `.present{box-sizing:border-box;background:#181939;color:white;font:clamp(18px,2vw,34px)/1.5 system-ui;padding:4%;border-radius:18px;overflow:auto;overflow-wrap:anywhere}.present:fullscreen{border-radius:0}.present h2{color:white;font-size:1.4em}.present small{color:#c7c2fc}.present img{display:block;max-width:80%;height:min(28vh,220px)!important;object-fit:contain;margin:1em auto}.present p{white-space:pre-wrap}.present button{border:2px solid #e0daff;font:inherit;padding:.45em .75em;border-radius:12px;background:#fff;color:#242043;cursor:pointer;margin:4px}.present .decknav button{font-size:17px}.present button:disabled{opacity:.55}.present .solution{color:#75e7ca}.present [hidden]{display:none}.present .caption{font-size:12px}`
function markup(list) {
  return (
    '<div class="present" tabindex="-1">' +
    list
      .map(
        (
          s,
          i,
        ) => `<section hidden><small>${i + 1} / ${list.length} · ${e(s.kind)}</small><h2 dir="auto">${e(s.title)}</h2>${illustration(s)}${s.kind === 'Listening' ? '<button class="hear">Play passage</button><details><summary>Transcript</summary><p dir="auto">' + e(s.body) + '</p></details>' : '<p dir="auto">' + e(s.body) + '</p>'}
 ${s.options.map((o) => '<button class="vote" data-ok="' + (o === s.answer) + '">' + e(o) + '</button>').join('')}<p role="status"></p>
 ${s.answer ? '<button class="revealSlide">Reveal</button><p hidden class="solution">' + e(s.answer) + '</p>' : ''}
 ${s.image ? '<p class="caption">' + e(credit) + '</p>' : ''}</section>`,
      )
      .join('') +
    '<div class="decknav"><button class="prev">← Previous</button><button class="next">Next →</button><button class="full">Full screen</button></div></div>'
  )
}
// Self-contained so downloaded HTML has the same controls and no external requests.
function player(el, initial = 0) {
  const all = [...el.querySelectorAll('section')]
  const one = (s) => el.querySelector(s)
  let index = initial
  function show(n) {
    window.speechSynthesis?.cancel()
    index = Math.max(0, Math.min(n, all.length - 1))
    all.forEach((s, i) => (s.hidden = i !== index))
    one('.prev').disabled = index === 0
    one('.next').disabled = index === all.length - 1
    el.scrollTop = 0
  }
  one('.prev').onclick = () => show(index - 1)
  one('.next').onclick = () => show(index + 1)
  one('.full').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.().catch(() => {})
  el.onkeydown = (ev) => {
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      ev.preventDefault()
      show(index + (ev.key === 'ArrowRight' ? 1 : -1))
    }
  }
  for (const s of all) {
    const status = s.querySelector('[role=status]')
    for (const b of s.querySelectorAll('.vote'))
      b.onclick = () => (status.textContent = b.dataset.ok === 'true' ? 'Correct' : 'Try again')
    const reveal = s.querySelector('.revealSlide')
    if (reveal)
      reveal.onclick = () => {
        const a = s.querySelector('.solution')
        a.hidden = !a.hidden
        reveal.textContent = a.hidden ? 'Reveal' : 'Hide'
      }
    const hear = s.querySelector('.hear')
    if (hear)
      hear.onclick = () => {
        const voice = window.speechSynthesis
          ?.getVoices()
          .find((v) => v.localService && v.lang.startsWith('en'))
        if (!voice) {
          status.textContent = 'Open the transcript and read aloud. No local English voice available.'
          return
        }
        speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(s.querySelector('details p').textContent)
        u.voice = voice
        speechSynthesis.speak(u)
      }
  }
  show(index)
  return {
    get index() {
      return index
    },
  }
}
export function deck(root, items, meta, seed) {
  const saved = editor('deck')
  let list = seed?.content || generate(items, meta),
    index = 0
  const $ = (id) => root.querySelector('#' + id)
  root.innerHTML = `<style>${css}</style><section class="panel"><div class="toolbar"><button id="insert">Add slide</button><button id="omit">Remove</button><button id="storeDeck">Save locally</button><button id="loadDeck">Reopen</button><button id="deleteDeck">Delete save</button><button class="primary" id="htmlDeck">Export HTML</button></div>
 <details><summary>Share a teacher deck or convert to PPTX</summary>${licenseFields(seed || meta)}<button id="packDeck">Export teacher deck</button><p>Includes notes and answers. For PowerPoint use <code>python scripts/slides.py deck.eth.json lesson.pptx</code> with python-pptx installed.</p></details>
 <p role="status" id="deckStatus">Check each slide before presenting. Use arrow keys inside the preview.</p></section>
 <div class="studio"><section class="panel" id="slideEditor"></section><div id="stage"></div></div>`
  const message = (s) => ($('deckStatus').textContent = s)
  const action = (k, fn) =>
    ($(k).onclick = async () => {
      try {
        await fn()
      } catch (err) {
        message(err.message)
      }
    })
  function draw() {
    const s = list[index]
    $('slideEditor').innerHTML =
      `<label>Edit slide<select id="pickSlide">${list.map((v, i) => '<option value="' + i + '" ' + (i === index ? 'selected' : '') + '>' + (i + 1) + ' · ' + e(v.title) + '</option>').join('')}</select></label>
 <label>Layout<select id="layout">${kinds.map((v) => '<option ' + (v === s.kind ? 'selected' : '') + '>' + v + '</option>').join('')}</select></label>
 <label>Heading<textarea id="slideTitle" maxlength=400 dir="auto">${e(s.title)}</textarea></label><label>Body or script<textarea id="slideBody" maxlength=4000 dir="auto">${e(s.body)}</textarea></label>
 <button id="slidePicture">Illustration</button>
 ${s.kind === 'Quiz' ? '<label>Choices · one per line<textarea id="slideOptions" maxlength=600>' + e(s.options.join('\n')) + '</textarea></label>' : ''}
 <label>Answer or definition<input id="slideAnswer" maxlength=400 value="${e(s.answer)}"></label><label>Teacher notes<textarea id="notes" maxlength=4000>${e(s.notes)}</textarea></label>`
    $('pickSlide').onchange = () => {
      index = +$('pickSlide').value
      draw()
    }
    $('layout').onchange = () => {
      s.kind = $('layout').value
      if (s.kind !== 'Quiz') s.options = []
      draw()
    }
    action('slidePicture', () =>
      choosePicture(s.image, (img) => {
        s.image = img
        preview()
      }),
    )
    for (const [id, k] of Object.entries({
      slideTitle: 'title',
      slideBody: 'body',
      slideOptions: 'options',
      notes: 'notes',
      slideAnswer: 'answer',
    })) {
      if ($(id))
        $(id).oninput = () => {
          s[k] = k === 'options' ? $(id).value.split('\n').filter(Boolean) : $(id).value
          preview()
        }
    }
    preview()
  }
  function preview() {
    $('stage').innerHTML = markup(list)
    player($('stage').firstElementChild, index)
  }
  action('insert', () => {
    if (list.length >= 105) throw Error('Maximum 105 slides.')
    list.splice(++index, 0, slide('Reading', 'New slide'))
    draw()
  })
  action('omit', () => {
    if (list.length > 1) {
      list.splice(index, 1)
      index = Math.min(index, list.length - 1)
      draw()
    }
  })
  action('storeDeck', async () => {
    await saved.save(checkSlides(list))
    message('Saved on this device.')
  })
  action('loadDeck', async () => {
    list = checkSlides(await saved.current())
    index = 0
    draw()
  })
  action('deleteDeck', async () => {
    if (confirm('Delete the saved deck?')) {
      await saved.remove()
      message('Saved deck removed.')
    }
  })
  action('htmlDeck', () => {
    checkSlides(list)
    if (!confirm('I checked the slides and answers. Export interactive HTML including solutions?')) return
    download(
      'lesson.html',
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
        e(list[0].title) +
        '</title><style>body{margin:0;background:#181939}' +
        css +
        '</style>' +
        markup(list) +
        '<script>(' +
        player.toString() +
        ')(document.querySelector(".present"));document.querySelector(".present").focus()</script></html>',
      'text/html',
    )
  })
  action('packDeck', async () => {
    const content = checkSlides(list),
      pics = await raster(content)
    pics.forEach((pic, i) => {
      if (pic)
        content[i].image = {
          alt: pic.alt,
          size: 90,
          data:
            'data:image/jpeg;base64,' + btoa(Array.from(pic.bytes, (b) => String.fromCharCode(b)).join('')),
        }
    })
    const pack = await resource({
      kind: 'presentation',
      title: content[0].title.slice(0, 120),
      author: $('author').value,
      license: $('license').value,
      content,
    })
    download('deck.eth.json', JSON.stringify(pack))
  })
  draw()
}
