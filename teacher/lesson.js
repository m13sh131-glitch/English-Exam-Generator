import { escape as e } from '../engine.js'
import { illustration } from '../shared/media.js'
import { licenses } from '../shared/packages.js'
import { icon } from '../assets/icons.js'
export const licenseFields = (meta) =>
  `<label>Content author<input id="author" maxlength="120" value="${e(meta.author || 'Classroom teacher')}"></label><label>License for your content<select id="license">${licenses.map((name) => `<option ${meta.license === name ? 'selected' : ''}>${e(name)}</option>`).join('')}</select></label>`
export function cards(items) {
  const d = document.createElement('dialog')
  d.className = 'panel cards'
  d.setAttribute('aria-label', 'Lesson slides')
  document.body.append(d)
  let i = 0,
    answer = false
  function render() {
    const q = items[i]
    d.innerHTML = `<p>${i + 1} / ${items.length}</p><h2>${e(q.question)}</h2>${illustration(q)}
 ${answer ? `<p class="reveal">${e(q.correct)}</p>` : `<div class="options">${q.options.map((o) => '<span>' + e(o) + '</span>').join('')}</div>`}
 <div class="toolbar"><button id="prevSlide" ${i ? '' : 'disabled'}>Previous</button><button id="flip" class="primary">${answer ? 'Hide' : 'Reveal'} answer</button><button id="nextSlide" ${i + 1 === items.length ? 'disabled' : ''}>Next</button><button id="exitSlides">Close</button></div>`
    const move = (n) => {
      answer = false
      i += n
      render()
    }
    d.querySelector('#prevSlide').onclick = () => move(-1)
    d.querySelector('#nextSlide').onclick = () => move(1)
    d.querySelector('#flip').onclick = () => {
      answer = !answer
      render()
    }
    d.querySelector('#exitSlides').onclick = () => d.close()
    d.querySelector('#flip').focus()
  }
  d.onclose = () => d.remove()
  render()
  d.showModal()
}
export const editRows = (items) =>
  items
    .map(
      (q, i) => `<div class="editrow">
 <label>Question ${i + 1}<textarea maxlength="400" data-edit="${i}">${e(q.question)}</textarea></label>
 ${q.options.map((o, k) => `<div class="editorline"><input type="radio" name="ans${i}" aria-label="Correct choice ${k + 1}" data-key="${i}" value="${k}" ${q.correct === o ? 'checked' : ''}><input type="text" aria-label="Choice ${k + 1}" maxlength="140" data-choice="${i}" data-index="${k}" value="${e(o)}"></div>`).join('')}
 <details><summary>Review and metadata</summary><p>${e(q.source)}</p>${['skill', 'objective', 'semester', 'unit', 'lesson', 'topic', 'type', 'explanation'].map((k) => '<label>' + k + '<input data-row="' + i + '" data-field="' + k + '" maxlength="400" value="' + e(q[k] || (k === 'skill' ? q.category : '')) + '"></label>').join('')}${[
   ['status', ['Pending', 'Approved', 'Rejected']],
   ['difficulty', ['Unrated', 'Foundation', 'Core', 'Stretch']],
 ]
   .map(
     ([k, values]) =>
       '<label>' +
       k +
       '<select data-row="' +
       i +
       '" data-field="' +
       k +
       '">' +
       values.map((v) => '<option ' + (v === q[k] ? 'selected' : '') + '>' + v + '</option>').join('') +
       '</select></label>',
   )
   .join('')}</details>
 <button data-image="${i}">${icon('image')} ${q.image ? 'Edit picture' : 'Add picture'}</button>
 <div class="toolbar"><button data-replace="${i}">Replace</button><button data-remove="${i}">Remove</button></div></div>`,
    )
    .join('')
