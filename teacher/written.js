import { writtenItem, writtenTypes, checkWritten, verifyWrittenScores } from '../shared/written.js'
import { escape as e } from '../engine.js'
import { appliedLayout } from './design.js'
import { result } from '../shared/assessment.js'

export function writtenEditor(root, save) {
  const ar = document.documentElement.lang === 'ar'
  const $ = (id) => root.querySelector('#' + id)
  root.innerHTML = `<summary>Written assessment</summary><p data-safety>Teacher marked. Enter a prompt and a private key or rubric. For matching, enter one pair per line separated by a vertical bar. Use True or False for a statement.</p>
 <label>Paper title<input id="writingTitle" maxlength="100"></label><div id="writingList"></div>
 <div class="toolbar"><button id="addWritten">Add question</button><button id="saveWritten" class="primary">Review and save paper</button></div>
 <p role="status" id="writingMessage"></p>`
  function add() {
    const row = document.createElement('fieldset')
    row.className = 'card'
    row.innerHTML = `<legend>Q${$('writingList').childElementCount + 1}</legend><label>Question type<select class="responseKind">${writtenTypes.map((kind) => '<option value="' + e(kind) + '">' + e(kind) + '</option>').join('')}</select></label>
    <label>Skill<input maxlength="80" class="writtenSkill"></label><label>Question<textarea maxlength="400" class="writtenPrompt"></textarea></label>
    <label>Key, rubric or pairs<textarea maxlength="600" class="writtenKey"></textarea></label><label>Marks each<input class="writtenPoints" type="number" value="1" min="1" max="100"></label>
    <button class="removeWritten">${ar ? 'حذف السؤال' : 'Remove question'}</button>`
    row.querySelector('button').onclick = () => {
      if (
        [...row.querySelectorAll('textarea')].some((t) => t.value) &&
        !confirm(ar ? 'حذف السؤال؟' : 'Remove question?')
      )
        return
      row.remove()
      root.querySelectorAll('legend').forEach((l, i) => (l.textContent = 'Q' + (i + 1)))
      $('addWritten').disabled = false
    }
    $('writingList').append(row)
    $('addWritten').disabled = $('writingList').childElementCount >= 40
    return row
  }
  add()
  $('addWritten').onclick = () => add().querySelector('select').focus()
  $('saveWritten').onclick = async (event) => {
    const button = event.currentTarget
    button.disabled = true
    try {
      const title = $('writingTitle').value.trim()
      if (!title) throw Error('Choose a paper title.')
      const items = checkWritten(
        [...$('writingList').children].map((row) => {
          const value = (id) => row.querySelector('.' + id).value
          return writtenItem(
            value('responseKind'),
            value('writtenPrompt'),
            value('writtenKey'),
            value('writtenSkill'),
            Number(value('writtenPoints')),
          )
        }),
      )
      if (
        confirm(
          ar ? 'هل راجعت الأسئلة ومعايير التصحيح؟' : 'Have you reviewed each question and marking guide?',
        )
      )
        await save({ title, items, written: true })
    } catch (err) {
      $('writingMessage').textContent = err.message
    } finally {
      button.disabled = false
    }
  }
}
export function writtenPanel(root, activity, zip, save) {
  const $ = (id) => root.querySelector('#' + id)
  const meta = { title: activity.title, grade: 0, written: true, model: 'A' }
  root.innerHTML =
    '<h3>Written assessment</h3><label>Edition<select id="writtenEdition"><option value="student">Student</option><option value="teacher">Marking guide</option></select></label><div class="toolbar">' +
    [
      ['pdf', 'Visual PDF'],
      ['docx', 'Editable DOCX'],
      ['html', 'Save HTML'],
      ['print', 'Print / PDF'],
    ]
      .map(([id, label]) => '<button id="written-' + id + '">' + label + '</button>')
      .join('') +
    '</div><details><summary>Enter written marks</summary><label>Student code<input id="writtenCode" maxlength="32"></label>' +
    activity.items
      .map(
        (q, i) =>
          '<details><summary>Q' +
          (i + 1) +
          ' · ' +
          e(q.category) +
          '</summary><p dir="auto">' +
          e(q.question) +
          '</p><p dir="auto">' +
          e(q.correct) +
          '</p></details><label>Q' +
          (i + 1) +
          ' / ' +
          q.marks +
          '<input type="number" class="scoreWritten" required step=".5" min="0" max="' +
          q.marks +
          '"></label>',
      )
      .join('') +
    '<button id="submitWritten">Confirm marks</button></details><p role="status" id="writtenStatus"></p>'
  for (const format of ['pdf', 'docx', 'html', 'print']) {
    const button = $('written-' + format)
    button.onclick = async () => {
      const key = $('writtenEdition').value === 'teacher'
      button.disabled = true
      const message = $('writtenStatus')
      try {
        message.textContent = 'Measuring pages…'
        await appliedLayout(activity.items, meta, null, format, key, zip)
        message.textContent = ''
      } catch (err) {
        message.textContent = err.message
      } finally {
        button.disabled = false
      }
    }
  }
  $('submitWritten').onclick = async (event) => {
    const button = event.currentTarget
    button.disabled = true
    try {
      const inputs = [...root.querySelectorAll('.scoreWritten')]
      const row = {
        code: $('writtenCode').value.trim(),
        credit: inputs.map((input) => input.valueAsNumber),
        source: 'Written',
        answers: inputs.map(() => -1),
      }
      verifyWrittenScores(activity.items, row)
      const { score, max } = result(activity.items, row)
      if (!confirm(row.code + ' · ' + score + ' / ' + max + '?')) return
      await save(row)
      $('writtenCode').value = ''
      inputs.forEach((input) => (input.value = ''))
      $('writtenStatus').textContent = row.code + ' · ' + score + ' / ' + max
    } catch (err) {
      $('writtenStatus').textContent = err.message
    } finally {
      button.disabled = false
    }
  }
}
