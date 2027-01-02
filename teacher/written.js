import { promptDrafts } from './prompt-drafts.js'
import { makeTask } from '../student/task.js'
import { download } from '../shared/storage.js'
import { validResponses } from '../shared/written.js'
import { safeJSON } from '../shared/vault.js'
import { writtenItem, writtenTypes, checkWritten, verifyWrittenScores } from '../shared/written.js'
import { escape as e } from '../engine.js'
import { appliedLayout } from './design.js'
import { result } from '../shared/assessment.js'

export function writtenEditor(root, save, current = [], audio = '', scope = '') {
  const ar = document.documentElement.lang === 'ar'
  const $ = (id) => root.querySelector('#' + id)
  root.innerHTML = `<summary>Written assessment</summary><p data-safety>Teacher marked. Enter a prompt and a private key or rubric. For matching, enter one pair per line separated by a vertical bar. Use True or False for a statement.</p>
 <div id="draftTools"></div><fieldset id="draftFields" disabled><legend>${ar ? 'مسودة الاختبار' : 'Paper draft'}</legend><label>Paper title<input id="writingTitle" maxlength="100"></label><p>${ar ? 'للاختيار المتعدد أدخل بديلين إلى خمسة في سطور منفصلة، الإجابة الصحيحة أولًا.' : 'For multiple choice, enter two to five options on separate lines, correct answer first.'}</p>
 ${current.length ? '<label><input type="checkbox" id="mixCurrent">' + (ar ? 'إضافة الاختبار الحالي' : 'Include current exam') + '</label>' : ''}
 <label>Listening script<textarea id="mixedScript" maxlength="4000"></textarea></label><div id="writingList"></div>
 <div class="toolbar"><button id="addWritten">Add question</button><button id="saveWritten" class="primary">Review and save paper</button></div>
 </fieldset><p role="status" id="writingMessage"></p>`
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
      $('writingList')
        .querySelectorAll('legend')
        .forEach((l, i) => (l.textContent = 'Q' + (i + 1)))
      $('addWritten').disabled = false
      drafts.changed()
    }
    $('writingList').append(row)
    $('addWritten').disabled = $('writingList').childElementCount >= 40
    return row
  }
  add()
  const drafts = promptDrafts(root, add, scope, current, audio)
  $('addWritten').onclick = () => {
    add().querySelector('select').focus()
    drafts.changed()
  }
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
      if ($('mixCurrent')?.checked) {
        if (current.some((q) => q.status === 'Rejected')) throw Error('Revise rejected items first.')
        items.unshift(
          ...current.map((q) => ({
            category: 'Multiple choice',
            question: q.question,
            options: [...q.options],
            correct: q.correct,
            marks: q.marks || 1,
            skill: q.skill || q.category || 'Choice',
            writingLines: 1,
            ...(q.image ? { image: q.image } : {}),
          })),
        )
        checkWritten(items)
      }
      if (
        confirm(
          ar ? 'هل راجعت الأسئلة ومعايير التصحيح؟' : 'Have you reviewed each question and marking guide?',
        )
      )
        await drafts.submit((clear) =>
          save(
            {
              title,
              items,
              written: true,
              audio: $('mixedScript').value.trim() || ($('mixCurrent')?.checked ? audio : ''),
            },
            clear,
          ),
        )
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
    '</div><button id="digitalTask">Download mixed task</button><details id="markPanel"><summary>Enter written marks</summary><label>Import written response<input type="file" accept=".json" id="mixedImport"></label><div id="mixedReview"></div><label>Student code<input id="writtenCode" maxlength="32"></label>' +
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
  let submission
  $('digitalTask').onclick = () => {
    const payload = JSON.stringify(makeTask(activity))
    if (new Blob([payload]).size > 6000000) {
      $('writtenStatus').textContent = 'Task too large.'
      return
    }
    download('student-task.json', payload)
  }
  if (location.origin === 'http://127.0.0.1:8137') {
    const storage = 'eth.inbox.' + activity.id
    $('mixedImport').parentElement.insertAdjacentHTML(
      'afterend',
      '<button id="inbox">Open / refresh local inbox</button><button id="closeInbox">Delete inbox</button><p id="inboxInfo" role="status"></p><div id="incoming"></div>',
    )
    async function inbox(close) {
      try {
        let saved = JSON.parse(sessionStorage.getItem(storage) || 'null')
        async function call(body) {
          const response = await fetch('/live', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(6000),
          })
          if (!response.ok) {
            if (response.status === 400) sessionStorage.removeItem(storage)
            throw Error('Start the live host or reopen the inbox.')
          }
          return response.json()
        }
        if (close) {
          if (!saved || !confirm('Delete the inbox and all unmarked files?')) return
          await call({ ...saved, action: 'deleteFiles' })
          sessionStorage.removeItem(storage)
          $('inboxInfo').textContent = ''
          $('incoming').replaceChildren()
          return
        }
        if (!saved) {
          saved = await call({
            action: 'acceptFiles',
            id: activity.id,
            lengths: activity.items.map((q) => q.options.length),
          })
          sessionStorage.setItem(storage, JSON.stringify(saved))
        }
        const { responses } = await call({ ...saved, action: 'files' })
        $('inboxInfo').textContent = saved.url + ' · ' + saved.pin + ' · 2h'
        $('incoming').replaceChildren(
          ...responses.map((row) => {
            const button = document.createElement('button')
            button.textContent = row.code
            button.onclick = () => loadResponse(row)
            return button
          }),
        )
      } catch (error) {
        if (root.isConnected) $('writtenStatus').textContent = error.message
      }
    }
    $('inbox').onclick = () => inbox(false)
    $('closeInbox').onclick = () => inbox(true)
  }
  const fields = () => [...root.querySelectorAll('.scoreWritten')]
  $('mixedImport').onchange = async (ev) => {
    try {
      const f = ev.target.files[0]
      if (!f || f.size > 6000000) throw Error('Check the file size.')
      loadResponse(safeJSON(await f.text()))
    } catch (error) {
      $('writtenStatus').textContent = error.message
    } finally {
      ev.target.value = ''
    }
  }
  function loadResponse(t) {
    try {
      if (
        t.type !== 'response8' ||
        t.id !== activity.id ||
        typeof t.code !== 'string' ||
        !/^[a-z0-9_-]{1,32}$/i.test(t.code) ||
        !validResponses(activity.items, t.answers)
      )
        throw Error('Check activity and written responses.')
      if (
        (submission || fields().some((x) => x.value) || $('writtenCode').value) &&
        !confirm('Replace the current draft?')
      )
        return
      submission = t
      $('writtenCode').value = t.code
      $('writtenCode').readOnly = true
      $('mixedReview').innerHTML =
        activity.items
          .map((q, i) => {
            const v = t.answers[i],
              choice = q.options.length > 0
            fields()[i].value = choice ? (q.options[v] === q.correct ? q.marks : 0) : ''
            return (
              '<div class="card" dir="auto"><b>Q' +
              (i + 1) +
              '</b> ' +
              e(q.question) +
              '<p>' +
              e((choice ? q.options[v] : v) || '—') +
              '</p><small>' +
              e(q.correct) +
              '</small></div>'
            )
          })
          .join('') + '<button id="dropResponse">Discard response</button>'
      $('dropResponse').onclick = () => {
        if (confirm('Discard this draft?')) clearSubmission()
      }
      $('writtenStatus').textContent = 'Review every mark before confirming.'
    } catch (err) {
      $('writtenStatus').textContent = err.message
    }
  }
  function clearSubmission() {
    submission = null
    $('writtenCode').readOnly = false
    $('writtenCode').value = ''
    $('mixedReview').replaceChildren()
    fields().forEach((x) => (x.value = ''))
  }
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
        ...(submission ? { responses: submission.answers } : {}),
        source: 'Written',
        answers: inputs.map(() => -1),
      }
      verifyWrittenScores(activity.items, row)
      const { score, max } = result(activity.items, row)
      if (!confirm(row.code + ' · ' + score + ' / ' + max + '?')) return
      await save(row)
      clearSubmission()
      inputs.forEach((input) => (input.value = ''))
      $('writtenStatus').textContent = row.code + ' · ' + score + ' / ' + max
    } catch (err) {
      $('writtenStatus').textContent = err.message
    } finally {
      button.disabled = false
    }
  }
}
