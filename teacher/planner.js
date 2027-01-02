import { escape as e } from '../engine.js'
import { editor, seal, verify, safeJSON } from '../shared/vault.js'
import { download } from '../shared/storage.js'
import { drafts } from './quality.js'
const fields = {
  date: 'Teaching date',
  group: 'Class',
  unit: 'Unit',
  title: 'Lesson',
  objective: 'Learning objective',
  strategy: 'Teaching strategy',
  activity: 'Classroom activity',
  homework: 'Homework',
  assessment: 'Assessment',
  revision: 'Revision',
  text: 'Lesson material',
}
const key = 'planner'
const iso = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export function validatePlans(plans) {
  if (!Array.isArray(plans) || plans.length > 150) throw Error('Choose up to 150 plans.')
  for (const plan of plans) {
    if (
      !plan.title?.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(plan.date) ||
      !Number.isFinite(Date.parse(plan.date))
    )
      throw Error('Choose a lesson title and date.')
    for (const k in fields)
      if (typeof plan[k] !== 'string' || plan[k].length > (k === 'text' ? 60000 : 400))
        throw Error('Check lesson fields.')
  }
  return plans
}
export function material(lesson) {
  const lines = Object.entries(fields).map(([k, label]) => label + '\n' + lesson[k])
  const rows = drafts(lesson.text, lesson.title)
  const facts = rows.map((q, i) =>
    i % 2
      ? q.explanation.replace(
          new RegExp('\\b' + q.correct + '\\b', 'i'),
          q.options.find((o) => o !== q.correct),
        )
      : q.explanation,
  )
  return [
    lesson.title,
    lesson.objective,
    lesson.text,
    'Read and complete the gaps.',
    ...rows.map((q, i) => i + 1 + '. ' + q.question),
    'Match each numbered gap to a word.',
    ...rows.map((q) => q.correct).sort(),
    'True or false according to the passage?',
    ...facts.map((f, i) => i + 1 + '. ' + f),
    'Teacher only · check the statements and revise any ambiguity before sharing',
    ...rows.map((q, i) => i + 1 + '. ' + q.correct + ' · ' + (i % 2 ? 'False' : 'True')),
    'Preparation notes',
    ...lines.slice(0, -1),
  ].join('\n\n')
}
export async function planner(root, seed, use, signal) {
  const documentState = editor(key)
  let plans = (await documentState.current()) || [],
    selected = -1
  if (signal.aborted) return
  const $ = (id) => root.querySelector('#' + id)
  root.innerHTML = `<div class="studio"><section class="panel no-print"><h2>My week</h2><label>Week containing<input id="week" type="date" value="${iso(new Date())}"></label><label>Filter by class<input id="classFilter" type=search></label><div id="agenda"></div><button id="newPlan">New lesson</button><details><summary>Backup and recovery</summary><button id="exportPlans">Download plans</button><label>Restore plans<input type=file id="importPlans" accept=".json"></label><button id="recoverPlans">Previous revision</button><button id="deletePlans">Delete all plans</button></details></section>
 <section class="panel"><h2>Lesson preparation</h2><form id="lessonForm" class="formgrid">${Object.entries(
   fields,
 )
   .map(
     ([k, v], i) =>
       '<label ' +
       (i >= 4 ? 'class="wide"' : '') +
       '>' +
       v +
       (i < 4
         ? '<input dir="auto" id="plan-' + k + '" type="' + (i === 0 ? 'date' : 'text') + '" maxlength="400">'
         : '<textarea dir="auto" id="plan-' +
           k +
           '" rows="' +
           (k === 'text' ? 7 : 2) +
           '" maxlength="' +
           (k === 'text' ? 60000 : 400) +
           '"></textarea>') +
       '</label>',
   )
   .join('')}</form>
 <div class="toolbar"><button id="savePlan" class="primary">Save lesson</button><button id="copyPlan">Use as template</button><button id="removePlan">Delete</button><button id="printPlan">Print lesson</button><button id="resources">Draft revision pack</button><button id="openSource">Open in Source Lab</button></div><p role="status" id="planMessage"></p><div hidden id="pack"><label>Check and edit this draft. Remove the key before sharing.<textarea dir=auto id="packText" rows=16></textarea></label><button id="savePack">Export reviewed text</button></div></section></div>`
  const read = () => Object.fromEntries(Object.keys(fields).map((k) => [k, $('plan-' + k).value]))
  const msg = (s) => ($('planMessage').textContent = s)
  function edit(p = {}, index = -1) {
    selected = index
    for (const k in fields) $('plan-' + k).value = p[k] ?? (k === 'date' ? $('week').value : '')
    $('removePlan').disabled = index < 0
    $('pack').hidden = true
    msg(index < 0 ? 'New lesson · save to keep your changes.' : 'Editing saved lesson.')
  }
  function agenda() {
    const date = new Date(($('week').value || iso(new Date())) + 'T12:00:00')
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7))
    $('agenda').innerHTML = Array.from({ length: 7 }, () => {
      const value = iso(date),
        day = date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
      date.setDate(date.getDate() + 1)
      return (
        '<div class="bankrow"><button data-day="' +
        value +
        '">' +
        day +
        ' ＋</button>' +
        plans
          .map((p, i) =>
            p.date === value && p.group.toLowerCase().includes($('classFilter').value.toLowerCase())
              ? '<button class="agenda" data-plan="' +
                i +
                '">' +
                e(p.group) +
                ' · ' +
                e(p.title) +
                '</button>'
              : '',
          )
          .join('') +
        '</div>'
      )
    }).join('')
  }
  $('week').onchange = $('classFilter').oninput = agenda
  $('agenda').onclick = (ev) => {
    const { day, plan } = ev.target.dataset
    if (day) edit({ date: day })
    if (plan != null) edit(plans[plan], +plan)
  }
  // Block competing edits while a selected lesson, backup or deletion is pending.
  let busy = false
  async function perform(fn, writing = false) {
    if (busy || signal.aborted) return
    const controls = writing ? root.querySelectorAll('button, input, textarea') : []
    if (writing) {
      busy = true
      for (const control of controls) control.disabled = true
      $('lessonForm').setAttribute('aria-busy', 'true')
    }
    try {
      await fn()
    } catch (err) {
      if (!signal.aborted) msg(err.message)
    } finally {
      if (writing && !signal.aborted) {
        busy = false
        for (const control of controls) control.disabled = false
        $('removePlan').disabled = selected < 0
        $('lessonForm').removeAttribute('aria-busy')
      }
    }
  }
  function action(k, fn) {
    const writing = ['savePlan', 'removePlan', 'deletePlans', 'recoverPlans'].includes(k)
    $(k).onclick = () => perform(fn, writing)
  }
  async function save(list) {
    validatePlans(list)
    await documentState.save(list)
    signal.throwIfAborted()
    plans = list
    agenda()
  }
  action('savePlan', async () => {
    const p = read(),
      list = plans.slice(),
      i = selected < 0 ? list.length : selected
    list[i] = p
    await save(list)
    selected = i
    $('week').value = p.date
    agenda()
    $('removePlan').disabled = false
    msg('Saved on this device.')
  })
  action('newPlan', () => edit())
  action('copyPlan', () => edit({ ...read(), date: $('week').value }))
  action('removePlan', async () => {
    if (confirm(document.documentElement.lang === 'ar' ? 'هل تريد حذف هذا الدرس؟' : 'Delete this lesson?')) {
      await save(plans.filter((_, i) => i !== selected))
      edit()
    }
  })
  action('openSource', () => {
    const p = read()
    if (!p.text.trim()) throw Error('Add lesson material.')
    use(p)
  })
  action('resources', () => {
    $('packText').value = material(read())
    $('pack').hidden = false
    $('packText').focus()
  })
  action('savePack', () => {
    if (confirm('I reviewed the text and key.')) download('revision.txt', $('packText').value, 'text/plain')
  })
  action('printPlan', () => {
    const p = read(),
      out = document.createElement('div')
    out.id = 'lessonPrint'
    out.innerHTML = Object.entries(fields)
      .map(([k, label]) => '<h3>' + label + '</h3><p dir="auto">' + e(p[k]) + '</p>')
      .join('')
    root.append(out)
    try {
      window.print()
    } finally {
      out.remove()
    }
  })
  action('exportPlans', async () => download('lessons.json', JSON.stringify(await seal(plans))))
  async function restore(list) {
    signal.throwIfAborted()
    validatePlans(list)
    if (
      confirm(
        document.documentElement.lang === 'ar'
          ? 'هل تريد استبدال دروس المخطط؟ عدد الدروس في النسخة هو ' + list.length
          : 'Replace the planner with ' + list.length + ' lessons?',
      )
    ) {
      await save(list)
      if (list.length) {
        $('week').value = list[0].date
        $('classFilter').value = ''
        agenda()
      }
      edit(list[0], list.length ? 0 : -1)
      msg('Planner restored.')
    }
  }
  $('importPlans').onchange = (ev) => {
    const f = ev.target.files[0]
    ev.target.value = ''
    if (!f) return
    return perform(async () => {
      if (f.size > 12000000) throw Error('Choose a file under 12 MB.')
      await restore(await verify(safeJSON(await f.text())))
    }, true)
  }
  action('recoverPlans', async () => restore(await documentState.current(true)))
  action('deletePlans', async () => {
    if (
      confirm(
        document.documentElement.lang === 'ar'
          ? 'هل تريد حذف جميع الدروس وإصدارها السابق؟'
          : 'Delete all lessons and their previous revision?',
      )
    ) {
      await documentState.remove()
      signal.throwIfAborted()
      plans = []
      edit()
      agenda()
      msg('Planner cleared.')
    }
  })
  agenda()
  edit(seed || {})
}
