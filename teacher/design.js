import { constraints, selectExact } from '../shared/constraints.js'
import { checkWritten } from '../shared/written.js'
import { validateSheets, decodeLayout, bindDrawing, sheetEditor, sheetCSS, drawSheet } from './sheets.js'
import { specification, checkSpecification, totalMarks } from '../shared/assessment.js'
import { snapshot, html, printPages, visualPDF } from './folio.js'
import { designedWord } from './exports.js'
import { escape as e, shuffle } from '../engine.js'
import { illustration } from '../shared/media.js'
import { credit, review, decodeImages, validImage } from '../shared/packages.js'
import { choosePicture } from './pictures.js'
import { editor, seal, verify, safeJSON } from '../shared/vault.js'
import { download } from '../shared/storage.js'
import { diagnose, versions, seeded } from './quality.js'

const defaults = {
  paper: 'A4',
  landscape: false,
  columns: 1,
  margin: 12,
  compact: false,
  mono: false,
  footer: 'English Teacher Hub',
  instructions: 'Choose one answer per question.',
  table: '',
}
const dims = { A4: [210, 297], Letter: [215.9, 279.4] }
export function validateLayout(x) {
  if (
    !x ||
    !Object.hasOwn(dims, x.paper) ||
    ![1, 2].includes(x.columns) ||
    !Number.isInteger(x.margin) ||
    x.margin < 8 ||
    x.margin > 30 ||
    !validImage(x.logo) ||
    ['footer', 'instructions', 'table'].some((k) => typeof x[k] !== 'string' || x[k].length > 400)
  )
    throw Error('Invalid page settings.')
  validateSheets(x)
  return x
}
export async function check(p, allowWritten = false) {
  if (p?.written && !allowWritten) throw Error('Invalid project.')
  if (
    !Number.isInteger(p?.grade) ||
    p.grade < 0 ||
    p.grade > 12 ||
    typeof p.title !== 'string' ||
    p.title.length > 120 ||
    !['A', 'B', 'C', 'D'].includes(p.model)
  )
    throw Error('Invalid project.')
  validateLayout(p.layout)
  if (p.written) checkWritten(p.items)
  else review(p.items)
  for (const q of p.items)
    if (
      !Number.isInteger(q.marks) ||
      q.marks < 1 ||
      q.marks > 100 ||
      (!p.written && ![0, 1, 2, 3].includes(q.lines))
    )
      throw Error('Invalid question settings.')
  await decodeImages(p.items)
  await decodeLayout(p.layout)
  return p
}
const dimensions = (x) => (x.landscape ? [...dims[x.paper]].reverse() : dims[x.paper])
function style(x) {
  const [w, h] = dimensions(x)
  return `${sheetCSS}@page{size:${w}mm ${h}mm;margin:0} .folio{direction:ltr;box-sizing:border-box;width:${w}mm;height:${h - 0.6}mm;padding:${x.margin}mm;background:white;color:#171927;display:flex;flex-direction:column;gap:3mm;overflow-wrap:anywhere;font:${x.compact ? '11pt/1.2' : '12pt/1.4'} Arial,sans-serif;filter:${x.mono ? 'grayscale(1)' : 'none'}}.folio *{box-sizing:border-box}.folio+.folio{break-before:page}.folio h2{font: bold 17pt Arial;margin:0}.folio .mast,.folio .foot{display:flex;justify-content:space-between;align-items:center;border-bottom:1pt solid;padding-bottom:2mm;gap:4mm}.folio .foot{border:0;border-top:1pt solid;font-size:9pt;padding-top:2mm}.folio .cols{display:grid;grid-template-columns:repeat(${x.columns},minmax(0,1fr));gap:7mm;min-height:0;flex:1;grid-template-rows:minmax(0,1fr)}.folio .block{padding:${x.compact ? '1.5' : '3'}mm 0;border-bottom:1px solid #ccc;break-inside:avoid;white-space:pre-wrap}.folio img{display:block;margin:0;max-width:100%;width:auto;object-fit:contain}.folio .answers{display:grid;grid-template-columns:repeat(${x.columns === 1 ? 2 : 1},minmax(0,1fr));gap:1mm 3mm}.folio table{width:100%;border-collapse:collapse}.folio td{border:1px solid;padding:1mm}.folio .blocks{min-height:0}.folio .line{height:8mm;border-bottom:1px dotted}.folio .pts{float:right;font-size:10pt}.folio .foot span:last-child{flex-shrink:0}`
}
async function paginate(root, p, key) {
  const { layout: x, items } = p
  validateLayout(x)
  const total = items.reduce((s, q) => s + q.marks, 0)
  const table = x.table
    ? '<table>' +
      x.table
        .split('\n')
        .map(
          (r) =>
            '<tr>' +
            r
              .split('|')
              .map((c) => '<td>' + e(c) + '</td>')
              .join('') +
            '</tr>',
        )
        .join('') +
      '</table>'
    : ''
  const credits =
    x.logo || items.some((q) => q.image) || (!key && x.sheets?.some((page) => page.some((o) => o.image)))
      ? e(credit)
      : ''
  root.innerHTML = '<style>' + style(x).replace(/@page[^}]*}/, '') + '</style>'
  let cols, col
  let number = 0
  async function page(extra = false) {
    const first = !cols
    root.insertAdjacentHTML(
      'beforeend',
      `<article class="folio"><div class="mast">${illustration({ image: x.logo })}<div>${e(p.school)}<h2>${e(p.title)}${key ? ' · Answer key' : ''}</h2>${e(p.teacher)}</div><b>${p.model} · ___ / ${total}</b></div>${first && !key ? '<div>Name ____________________ &nbsp; Class _______ &nbsp; Date __________</div><strong>' + e(x.instructions) + '</strong>' + table : ''}<div class="cols">${'<div class="blocks"></div>'.repeat(x.columns)}</div><div class="foot"><span>${e(x.footer)} ${credits}</span><span>100 / 100</span></div></article>`,
    )
    cols = root.lastElementChild.querySelectorAll('.blocks')
    col = 0
    const anchor = !key && !extra ? x.attach?.indexOf(++number) : -1
    if (anchor >= 0) await drawSheet(root.lastElementChild, x.sheets[anchor], anchor, true)
  }
  await page()
  if (x.logo) await root.querySelector('.mast img').decode()
  for (const [i, q] of items.entries()) {
    const block = document.createElement('div')
    block.className = 'block'
    block.dataset.block = i
    block.draggable = true
    block.tabIndex = 0
    block.role = 'button'
    if (p.written)
      block.innerHTML = `<span class="pts">[${q.marks}]</span><b>${i + 1}. ${e(q.category)}</b><br>${e(q.question)}${illustration(q)}${!key ? q.options.map((v, k) => '<br>' + 'ABCDE'[k] + '. ' + e(v)).join('') : ''}${key ? '<br><b>' + e(q.correct) + '</b>' : '<div class="line"></div>'.repeat(q.writingLines)}`
    else
      block.innerHTML = `${q.section ? '<b>' + e(q.section) + '</b><br>' : ''}<span class="pts">[${q.marks}]</span><b>${i + 1}.</b> ${e(q.question)}${illustration(q)}${key ? '<br><b>' + 'ABCD'[q.options.indexOf(q.correct)] + ' · ' + e(q.correct) + '</b>' : '<div class="answers">' + q.options.map((o, k) => '<span>○ ' + 'ABCD'[k] + '. ' + e(o) + '</span>').join('') + '</div>' + '<div class="line"></div>'.repeat(q.lines)}`
    if (q.newPage && i) {
      await page()
      if (x.logo) await root.lastElementChild.querySelector('.mast img').decode()
    }
    cols[col].append(block)
    if (block.querySelector('img')) await block.querySelector('img').decode()
    if (cols[col].scrollHeight > cols[col].clientHeight + 1) {
      if (cols[col].children.length > 1) {
        if (++col >= x.columns) {
          await page()
          if (x.logo) await root.lastElementChild.querySelector('.mast img').decode()
        }
        cols[col].append(block)
      }
      if (cols[col].scrollHeight > cols[col].clientHeight + 1)
        throw Error(
          'Question ' + (i + 1) + ' does not fit. Reduce header content, picture height or columns.',
        )
    }
  }
  if (!key && x.sheets) {
    for (const [i, objects] of x.sheets.entries()) {
      const target = x.attach?.[i]
      if (target > number) throw Error('Missing exam page. Choose a lower page number.')
      if (target) continue
      await page(true)
      const frame = root.lastElementChild
      if (x.logo) await frame.querySelector('.mast img').decode()
      await drawSheet(frame, objects, i)
    }
  }
  const sheets = root.querySelectorAll('.folio')
  sheets.forEach((a, i) => {
    a.querySelector('.foot span:last-child').textContent = i + 1 + ' / ' + sheets.length
  })
}
function project(items, meta) {
  return {
    grade: meta.grade,
    title: meta.title,
    school: meta.school || '',
    teacher: meta.teacher || '',
    model: meta.model || 'A',
    written: meta.written === true,
    layout: meta.layout || {
      ...defaults,
      ...(meta.written ? { instructions: 'Write your answers in the spaces provided.' } : {}),
    },
    items: meta.written ? items : items.map((q) => ({ marks: 1, lines: 0, ...q })),
  }
}
function plan(container, p) {
  return snapshot(container, style(p.layout), dimensions(p.layout))
}
async function output(p, key, pages, format, zip) {
  if (p.written) checkWritten(p.items)
  else review(p.items)
  if (p.items.some((q) => q.status === 'Rejected')) throw Error('Revise rejected questions before exporting.')
  if (format === 'print') return printPages(pages)
  if (format === 'docx') return designedWord(p, pages, zip, key)
  const name = 'paper-' + p.model + (key ? '-key' : '')
  if (format === 'html') return download(name + '.html', html(pages), 'text/html')
  download(name + '.pdf', await visualPDF(pages))
}

export async function appliedLayout(items, meta, root, format, key, zip) {
  const p = structuredClone(project(items, meta))
  await check(p, true)
  const container = document.createElement('div')
  if (root) {
    if (!root.isConnected) return
    root.replaceChildren(container)
  } else {
    container.style.cssText = 'position:fixed;left:-200vw;top:0;visibility:hidden'
    document.body.append(container)
  }
  try {
    await paginate(container, p, key)
    if (root) {
      container.querySelectorAll('.folio').forEach((el) => el.classList.add('exam-paper'))
      container.querySelectorAll('.block').forEach((el) => {
        el.removeAttribute('draggable')
        el.removeAttribute('tabindex')
        el.removeAttribute('role')
      })
    } else await output(p, key, plan(container, p), format, zip)
  } finally {
    if (!root) container.remove()
  }
}

export function design(root, items, meta, apply, toast, zip) {
  const draft = editor('design'),
    template = editor('template')
  const initial = project(items, meta)
  let p = structuredClone(initial),
    idx = 0,
    key = false,
    drag,
    revision = 0
  const boardUI = { page: 0, layer: 0, open: false, snap: true }
  const undo = [],
    redo = []
  root.innerHTML = `<section class="panel"><div class="toolbar"><button id="acceptLayout" class="primary">Apply to exam</button><button id="undo">Undo</button><button id="redo">Redo</button><button id="recover">Recover autosave</button><button id="previous">Previous save</button><button id="forget">Clear autosave</button><button id="project">Export project</button><label>Open project<input type=file accept=".json" id="loadDesign"></label></div><div role="status" id="layoutState"></div></section><div class="studio"><section class="panel" id="inspector"></section><div><section class="panel"><div class="toolbar"><label>Zoom<select id="zoom"><option value="0">Fit width</option><option value=".5">50%</option><option value=".75">75%</option><option value="1">100%</option><option value="1.25">125%</option><option value="1.5">150%</option><option value="2">200%</option></select></label><button id="proof">Show key</button><button id="press" class="primary">Print / native text PDF</button><button id="htmlPaper">Save HTML</button><button id="visualPDF">Image PDF fallback</button><button id="wordPaper">Editable DOCX</button></div><p class="muted">Visual PDF includes a searchable text layer. Word may reflow. Select a question to edit it. Drag it to reorder or use the move controls.</p></section><div id="layoutPaper" class="paperwrap"></div></div></div>`
  const $ = (id) => root.querySelector('#' + id),
    state = $('layoutState')
  function change(fn, save = true) {
    if (p.items.length) undo.push(structuredClone(p))
    if (undo.length > 20) undo.shift()
    redo.length = 0
    fn()
    render(save)
  }
  const action = (id, fn) =>
    ($(id).onclick = async () => {
      try {
        await fn()
      } catch (err) {
        state.textContent = err.message
      }
    })
  function move(a, b, group = false) {
    if (b < 0 || b >= p.items.length || a === b) return
    let n = 1
    if (group) while (a + n < p.items.length && !p.items[a + n].section) n++
    if (b > a && b < a + n) return
    change(() => {
      const rows = p.items.splice(a, n)
      idx = Math.min(b, p.items.length)
      p.items.splice(idx, 0, ...rows)
    })
  }
  function render(save = false) {
    for (const name of ['acceptLayout', 'project', 'proof', 'press', 'htmlPaper', 'visualPDF', 'wordPaper'])
      $(name).disabled = !p.items.length
    if (!p.items.length) {
      $('inspector').innerHTML =
        '<h2>Open a paper</h2><p>Recover a local project or open a teacher file above. To start from scratch, generate questions in Exam Studio.</p><button data-view="Exam Studio">Exam Studio</button>'
      $('undo').disabled = true
      $('redo').disabled = true
      return
    }
    idx = Math.min(idx, p.items.length - 1)
    const q = p.items[idx],
      x = p.layout
    const select = (k, list, value) =>
      '<select id="' +
      k +
      '">' +
      list.map((v) => '<option ' + (value === v ? 'selected' : '') + '>' + e(v) + '</option>').join('') +
      '</select>'
    const box = (k, label) =>
      '<label class="choice"><input id="' +
      k +
      '" type=checkbox ' +
      (x[k] ? 'checked' : '') +
      '>' +
      label +
      '</label>'
    $('inspector').innerHTML =
      `<h2>Page setup</h2><div class="formgrid"><label>Paper${select('paper', ['A4', 'Letter'], x.paper)}</label><label>Columns${select('columns', [1, 2], x.columns)}</label><label>Margins (mm)<input id="margin" type="number" min="8" max="30" value="${x.margin}"></label></div>${box('landscape', 'Landscape') + box('compact', 'Compact') + box('mono', 'Black and white')}<details><summary>Header, table and footer</summary><label>Title<input id="designTitle" maxlength=120 value="${e(p.title)}"></label><button id="logo">School logo</button>${['instructions', 'table', 'footer'].map((k) => '<label>' + { instructions: 'Instructions', table: 'Table · separate cells with |', footer: 'Footer' }[k] + '<textarea id="' + k + '" maxlength=400>' + e(x[k]) + '</textarea></label>').join('')}</details><div class="toolbar"><button id="template">Save template</button><button id="loadTemplate">Use template</button></div>
 <h2>Question ${idx + 1}</h2><label>Section heading<input id="section" maxlength=100 value="${e(q.section)}"></label><label>Prompt<textarea id="prompt" maxlength=400>${e(q.question)}</textarea></label><label>Marks<input type=number id="marks" min=1 max=100 value="${q.marks}"></label><label>Answer lines${select('lines', [0, 1, 2, 3], q.lines)}</label><label class="choice"><input type=checkbox id="newPage" ${q.newPage ? 'checked' : ''}>Start page</label><div class="toolbar"><button id="pic">Picture</button><button id="up">Move up</button><button id="down">Move down</button></div><label>Move section to question<input type=number id="target" min=1 max="${p.items.length}" value="${idx + 1}"></label><button id="relocate">Move section</button>`
    for (const k of [
      'paper',
      'columns',
      'margin',
      'compact',
      'landscape',
      'mono',
      'instructions',
      'table',
      'footer',
      'designTitle',
      'section',
      'prompt',
      'marks',
      'lines',
      'newPage',
    ]) {
      const el = $(k)
      el.onchange = () => {
        if (
          !el.reportValidity() ||
          (el.value === '' && ['marks', 'margin', 'prompt', 'designTitle'].includes(k))
        ) {
          render()
          return
        }
        change(() => {
          const obj =
            k === 'designTitle' ? p : ['section', 'prompt', 'marks', 'lines', 'newPage'].includes(k) ? q : x
          if (k === 'prompt' && q.status === 'Approved') q.status = 'Pending'
          obj[k === 'prompt' ? 'question' : k === 'designTitle' ? 'title' : k] =
            el.type === 'checkbox'
              ? el.checked
              : ['columns', 'margin', 'marks', 'lines'].includes(k)
                ? +el.value
                : el.value
        })
      }
    }
    action('up', () => move(idx, idx - 1))
    action('down', () => move(idx, idx + 1))
    action('relocate', () => {
      if ($('target').reportValidity()) move(idx, +$('target').value - 1, true)
    })
    if (!key) sheetEditor($('inspector'), boardUI, x, change, () => render(false), state)
    action('pic', () =>
      choosePicture(q.image, (v) =>
        change(() => {
          q.image = v
          if (q.status === 'Approved') q.status = 'Pending'
        }),
      ),
    )
    action('logo', () => choosePicture(x.logo, (v) => change(() => (x.logo = v))))
    action('template', async () => {
      await decodeLayout(validateLayout(x))
      await template.save(x)
      state.textContent = 'Saved page settings.'
    })
    action('loadTemplate', async () => {
      const layout = validateLayout(await template.current())
      await decodeLayout(layout)
      change(() => (p.layout = layout))
    })
    $('undo').disabled = !undo.length
    $('redo').disabled = !redo.length
    $('proof').textContent = key ? 'Show questions' : 'Show key'
    const id = ++revision,
      container = document.createElement('div')
    $('layoutPaper').replaceChildren(container)
    for (const k of ['press', 'htmlPaper', 'visualPDF', 'wordPaper']) $(k).disabled = true
    state.textContent = 'Measuring pages…'
    paginate(container, p, key)
      .then(async () => {
        if (id !== revision) return
        container.querySelectorAll('.block')[idx].classList.add('selected')
        fit(container)
        if (!key) bindDrawing(container, boardUI, x, change)
        for (const k of ['press', 'htmlPaper', 'visualPDF', 'wordPaper']) $(k).disabled = false
        if (save) await draft.save(p)
        if (id === revision)
          state.textContent =
            container.querySelectorAll('.folio').length + ' pages' + (save ? ' · Autosaved' : '')
      })
      .catch((err) => {
        if (id === revision) state.textContent = err.message
      })
  }
  const paper = $('layoutPaper'),
    index = (ev) => ev.target.closest('[data-block]')?.dataset.block
  function fit(container) {
    const sheet = container?.querySelector('.folio')
    if (!sheet) return
    const scale = Number($('zoom').value) || Math.min(1, paper.clientWidth / sheet.offsetWidth)
    container.style.transformOrigin = 'top left'
    container.style.transform = 'scale(' + scale + ')'
    container.style.marginBottom = Math.round(container.offsetHeight * (scale - 1)) + 'px'
  }
  $('zoom').onchange = () => fit(paper.firstElementChild)
  paper.onclick = (ev) => {
    if (index(ev) != null) {
      idx = +index(ev)
      render()
      $('prompt').focus()
    }
  }
  paper.onkeydown = (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault()
      paper.onclick(ev)
    }
  }
  paper.ondragstart = (ev) => (drag = index(ev))
  paper.ondragover = (ev) => ev.preventDefault()
  paper.ondrop = (ev) => {
    ev.preventDefault()
    if (drag != null && index(ev) != null) move(+drag, +index(ev))
    drag = null
  }
  paper.ondragend = () => (drag = null)
  action('undo', () => {
    redo.push(p)
    p = undo.pop()
    render(true)
  })
  action('redo', () => {
    undo.push(p)
    p = redo.pop()
    render(true)
  })
  action('proof', () => {
    key = !key
    render()
  })
  for (const [id, format] of Object.entries({
    press: 'print',
    htmlPaper: 'html',
    visualPDF: 'pdf',
    wordPaper: 'docx',
  })) {
    action(id, async () => {
      const current = revision
      $(id).disabled = true
      try {
        await output(structuredClone(p), key, plan(paper, p), format, zip)
      } finally {
        if (current === revision) $(id).disabled = false
      }
    })
  }
  action('project', async () => download('project.eth.json', JSON.stringify(await seal(await check(p)))))
  action('acceptLayout', async () => {
    await check(p)
    apply(p)
  })
  action('forget', async () => {
    if (confirm('Remove the current and previous autosaves?')) {
      await draft.remove()
      state.textContent = 'Autosaves removed.'
    }
  })
  async function restore(row) {
    if (!row) throw Error('No project saved.')
    const next = await check(row)
    if (confirm('Open ' + next.title + ' with ' + next.items.length + ' questions and answers?'))
      change(() => {
        p = next
        idx = 0
      }, false)
  }
  for (const k of ['recover', 'previous'])
    action(k, async () => restore(await draft.current(k === 'previous')))
  $('loadDesign').onchange = async (ev) => {
    try {
      const f = ev.target.files[0]
      if (f.size > 12000000) throw Error('Choose a project under 12 MB.')
      await restore(await verify(safeJSON(await f.text())))
    } catch (err) {
      toast(err.message)
    }
  }
  render()
}

export function blueprint(root, items, meta, apply) {
  const $ = (id) => root.querySelector('#' + id)
  const groups = new Map()
  for (const q of items) {
    const row = specification([q])[0]
    const id = JSON.stringify(row)
    if (!groups.has(id)) groups.set(id, { ...row, questions: [] })
    groups.get(id).questions.push(q)
  }
  const rows = [...groups.values()]
  const field = (id, label, value, max = 160) =>
    '<label>' + label + '<input id="' + id + '" value="' + e(value) + '" maxlength="' + max + '"></label>'
  const number = (id, label, value, min, max) =>
    '<label>' +
    label +
    '<input type="number" id="' +
    id +
    '" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    value +
    '"></label>'
  root.innerHTML =
    '<section class="panel"><h2>Assessment blueprint</h2><p data-safety>Set the grade in Studio. Difficulty from prompt length is a suggestion until reviewed. By default forms shuffle the same questions.</p><div class="formgrid">' +
    field('subject', 'Subject', meta.blueprint?.subject || 'English') +
    field('semester', 'Semester', meta.term || 'First Term') +
    number('minutes', 'Minutes', Number(meta.blueprint?.duration) || 45, 1, 480) +
    number('targetCount', 'Total questions', items.length, 1, 100) +
    number('targetMarks', 'Total marks', totalMarks(items), 1, 10000) +
    field('seed', 'Seed', meta.blueprint?.seed || 'Lesson 1', 80) +
    '</div><h3>Table of specifications · Grade ' +
    e(meta.grade) +
    '</h3>' +
    rows
      .map(
        (r, i) =>
          '<details open><summary>' +
          e(r.skill) +
          ' · ' +
          e(r.difficulty) +
          ' · ' +
          e(r.type) +
          ' (' +
          r.questions.length +
          ')</summary><div class="formgrid">' +
          field('skill' + i, 'Skill', r.skill) +
          field('type' + i, 'Question type', r.type) +
          field('unit' + i, 'Unit', r.unit) +
          field('lesson' + i, 'Lesson', r.lesson) +
          field('objective' + i, 'Objective', r.objective, 400) +
          '<label>Difficulty<select id="level' +
          i +
          '">' +
          ['Foundation', 'Core', 'Stretch']
            .map(
              (level) =>
                '<option value="' +
                level +
                '" ' +
                (r.difficulty === level ? 'selected' : '') +
                '>' +
                level +
                '</option>',
            )
            .join('') +
          '</select></label>' +
          number('quota' + i, 'Questions', r.questions.length, 0, r.questions.length) +
          number('weight' + i, 'Marks each', r.marks, 1, 100) +
          '</div></details>',
      )
      .join('') +
    '<details><summary>Independent targets</summary><label>One target per line<textarea maxlength="4000" id="targets" placeholder="skill | Reading | 2"></textarea></label><p>unit · lesson · skill · objective · difficulty · type · marks</p><p>Use field | value | count. Set group counts to the available pool size and choose the final totals above.</p><label><input type="checkbox" id="parallel">Use distinct approved items on each form</label></details>' +
    '<p id="runningTotal" role="status"></p><button id="prepare" class="primary">Prepare versions</button><div id="models" role="status"></div><h2>Review suggestions</h2>' +
    (diagnose(items)
      .map((n) => '<p class="warn">' + e(n) + '</p>')
      .join('') || 'No automatic flags.') +
    '</section>'
  const models = $('models')
  function counts() {
    models.replaceChildren()
    const n = rows.reduce((s, _, i) => s + Number($('quota' + i).value), 0)
    const m = rows.reduce((s, _, i) => s + Number($('quota' + i).value) * Number($('weight' + i).value), 0)
    $('runningTotal').textContent = n + ' questions · ' + m + ' marks'
  }
  root.querySelector('section').oninput = counts
  counts()
  $('prepare').onclick = () => {
    try {
      const read = (id) => $(id).value.trim()
      if (
        [...root.querySelectorAll('input')].some(
          (x) => !x.checkValidity() || (x.type === 'number' && !x.value),
        ) ||
        !read('subject') ||
        !read('semester') ||
        !read('seed')
      )
        throw Error('Check subject, semester, seed and numeric limits.')
      const seed = read('seed'),
        rng = seeded(seed)
      const pool = rows.flatMap((r, i) => {
        const count = +read('quota' + i)
        if (count && (!read('skill' + i) || !read('type' + i) || !read('objective' + i)))
          throw Error('Give each group a skill, objective and type.')
        return shuffle(r.questions, rng)
          .slice(0, count)
          .map((q) => ({
            ...q,
            unit: read('unit' + i),
            lesson: read('lesson' + i),
            skill: read('skill' + i),
            type: read('type' + i),
            objective: read('objective' + i),
            difficulty: read('level' + i),
            marks: +read('weight' + i),
            semester: read('semester'),
          }))
      })
      const rules = constraints(read('targets')),
        parallel = $('parallel').checked
      let selected = pool
      if (rules.length || parallel)
        selected = selectExact(
          parallel ? pool.filter((q) => q.status === 'Approved') : pool,
          +read('targetCount'),
          +read('targetMarks'),
          rules,
          rng,
        )
      const spec = {
        rules,
        parallel,
        grade: meta.grade,
        semester: read('semester'),
        subject: read('subject'),
        duration: +read('minutes'),
        seed,
        count: +read('targetCount'),
        marks: +read('targetMarks'),
        rows: specification(selected),
      }
      if (selected.some((q) => q.status === 'Rejected')) throw Error('Remove rejected items first.')
      const variants = versions(selected, seed)
      if (parallel) {
        const spare = pool.filter((q) => q.status === 'Approved' && !selected.includes(q))
        for (let j = 1; j < 4; j++) {
          const next = selected.map((q) => {
            const at = spare.findIndex(
              (x) => JSON.stringify(specification([x])) === JSON.stringify(specification([q])),
            )
            if (at < 0)
              throw Error('Add more approved items with identical specifications or turn off distinct forms.')
            return spare.splice(at, 1)[0]
          })
          variants[j] = versions(next, seed + '-' + j)[j]
        }
      }
      checkSpecification(variants, spec.rows, spec.count, spec.marks)
      models.innerHTML =
        '<p>All four forms match the selected marks, skills, types and levels. Equivalence is based on metadata only.</p><div style="overflow:auto"><table><caption>Table of specifications</caption><thead><tr><th>Skill</th><th>Level</th><th>Questions</th><th>Marks</th><th>Weight</th></tr></thead><tbody>' +
        spec.rows
          .map(
            (r) =>
              '<tr>' +
              [
                r.skill,
                r.difficulty,
                r.count,
                r.marks * r.count,
                ((100 * r.marks * r.count) / spec.marks).toFixed(1) + '%',
              ]
                .map((v) => '<td>' + e(v) + '</td>')
                .join('') +
              '</tr>',
          )
          .join('') +
        '</tbody></table></div><button id="specFile">Export specifications</button>' +
        variants
          .map(
            (v) =>
              '<div class="bankrow"><button data-model="' +
              v.model +
              '">Open version ' +
              v.model +
              '</button> Key · ' +
              v.key +
              '</div>',
          )
          .join('')
      $('specFile').onclick = () => download('specifications.json', JSON.stringify(spec, null, 2))
      models.onclick = (ev) => {
        const v = variants.find((v) => v.model === ev.target.dataset.model)
        if (v) apply(v, variants, spec)
      }
    } catch (err) {
      models.textContent = err.message
    }
  }
}
