import { groupCode, related } from './shared/progress.js'
import { validationReport } from './teacher/quality.js'
import { weight, totalMarks, result as scoreRow } from './shared/assessment.js'
import { savedList, requireStableWorkspace, workspaceLock } from './shared/storage.js'
import { cameraPreview } from './teacher/camera.js'
import { sheet, projection, bubble, analyze, paperItems, letters, pagesFor } from './teacher/omr.js'
import { creator } from './teacher/creator.js'
import { microphone, stopRecording } from './shared/voice.js'
import { zone } from './kids/zone.js'
import { parents } from './kids/progress.js'
import { illustration } from './shared/media.js'
import { review, credit, readPack, parsePack } from './shared/packages.js'
import { choosePicture } from './teacher/pictures.js'
import { word, raster } from './teacher/exports.js'
import { licenseFields, editRows, cards } from './teacher/lesson.js'
import { makeTask, checkTask } from './student/task.js'
import { libraryScreen, navigation, gradeName } from './teacher/shell.js'
import { downloadPDF } from './pdf.js'
import { bank } from './shared/content.js'
import { generate, validate, signature, escape as e, shuffle } from './engine.js'
const $ = (id) => document.getElementById(id),
  app = $('app')
let grade = 1,
  view = 'Library',
  items = [],
  meta = {},
  page = 0,
  answers = {},
  quizDone = false
const readExams = () => savedList('eth5', (s) => typeof s?.meta?.title === 'string' && Array.isArray(s.items))
let exams = readExams()
const stage = (g) =>
  !g ? 'Early years' : g <= 6 ? 'Elementary School' : g <= 9 ? 'Middle School' : 'High School'
const grades = new Map()
const pool = () => {
  if (!grades.has(grade))
    grades.set(
      grade,
      bank.filter((q) => q.grade === grade),
    )
  return grades.get(grade).filter(validate)
}
const categories = () => [...new Set(pool().map((q) => q.category))]
const options = () =>
  '<option value="all">All categories</option>' +
  categories()
    .map((c) => `<option>${e(c)}</option>`)
    .join('')
const icon = (path) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const paths = [
  'M5 3h10l4 4v14H5z M8 12h8 M8 16h8',
  'M8 4H5v17h14V4h-3 M8 3h8v4H8z M8 12l2 2 5-5',
  'M3 5h5v15H3z M10 5h5v15h-5z M17 5h4v15h-4z',
  'M3 4h8v16H3z M13 4h8v16h-8z',
]
function toast(s) {
  $('toast').textContent = s
  $('toast').style.display = 'block'
  setTimeout(() => ($('toast').style.display = 'none'), 3000)
}
function nav() {
  $('nav').innerHTML = navigation(view)
}
let controller = new AbortController(),
  variants = []
let deckSeed,
  planSeed,
  aiSource = '',
  aiQuestions = []
function show(v) {
  controller?.abort()
  controller = new AbortController()
  app.oninput = null
  const signal = controller.signal
  const lazy = async (loader, fn) => {
    app.innerHTML = '<p role="status">Opening…</p>'
    try {
      const mod = await loader()
      if (!signal.aborted) await fn(mod)
    } catch (err) {
      if (!signal.aborted) app.textContent = err.message
    }
  }
  stopRecording()
  view = v
  nav()
  $('crumb').textContent = v
  $('heading').textContent = v === 'Library' ? 'Curriculum library' : v
  window.scrollTo(0, 0)
  if (window.speechSynthesis) speechSynthesis.cancel()
  ;(
    ({
      'Game Creator': () => {
        creator(app, gameSeed, toast)
        gameSeed = null
      },
      'Kids Zone': () => zone(app, () => show('Library')),
      Parents: () => parents(app),
      Designer: () =>
        lazy(
          () => import('./teacher/design.js'),
          ({ design }) =>
            design(
              app,
              items,
              meta,
              (p) => {
                const { items: qs, grade: g, title, teacher, school, model, layout } = p
                const m = { grade: g, title, teacher, school, model, layout }
                grade = m.grade
                items = qs
                variants = []
                meta = { ...meta, ...m }
                show('Exam Studio')
              },
              toast,
              zip,
            ),
        ),
      Blueprint: () =>
        lazy(
          () => import('./teacher/design.js'),
          ({ blueprint }) =>
            blueprint(app, items, meta, (v, all, spec) => {
              meta = { ...meta, term: spec.semester, blueprint: spec }
              variants = all
              items = structuredClone(v.items)
              meta.model = v.model
              show('Exam Studio')
            }),
        ),
      Presentations: () =>
        lazy(
          () => import('./teacher/deck.js'),
          ({ deck }) => {
            deck(app, items, meta, deckSeed)
            deckSeed = null
          },
        ),
      Resources: () =>
        lazy(
          () => import('./teacher/resources.js'),
          ({ resources }) =>
            resources(
              app,
              (r) => {
                const p = r.content
                if (r.kind === 'lesson') {
                  planSeed = p
                  show('Planner')
                } else if (r.kind === 'presentation') {
                  deckSeed = r
                  show('Presentations')
                } else if (r.kind === 'game') {
                  gameSeed = p
                  show('Game Creator')
                } else if (r.kind === 'illustration') {
                  deckSeed = {
                    ...r,
                    content: [
                      {
                        kind: 'Illustration',
                        title: r.title,
                        image: p,
                        options: [],
                        notes: '',
                        answer: '',
                        body: '',
                      },
                    ],
                  }
                  show('Presentations')
                } else if (r.kind === 'flashcards') cards(p.items)
                else {
                  items = p.items
                  grade = p.grade
                  variants = []
                  meta = { ...p, items: undefined, term: 'First Term', per: '15', model: 'A' }
                  show('Exam Studio')
                }
              },
              signal,
            ),
        ),
      Planner: () =>
        lazy(
          () => import('./teacher/planner.js'),
          ({ planner }) => {
            const initial = planSeed
            planSeed = null
            return planner(
              app,
              initial,
              (lesson) => {
                importedScript = lesson.text
                show('Source Lab')
                importedScript = ''
                $('lesson').value = lesson.title
                $('objective').value = lesson.objective
              },
              signal,
            )
          },
        ),
      'Local AI': () =>
        lazy(
          () => import('./teacher/ai.js'),
          ({ assistant }) => {
            assistant(
              app,
              aiSource,
              signal,
              (text, qs) => {
                importedScript = text
                aiQuestions = qs
                show('Source Lab')
                importedScript = ''
                aiQuestions = []
              },
              (draft) => {
                gameSeed = {
                  title: 'Vocabulary practice',
                  objective: 'Build each word from its clue.',
                  grade,
                  mode: 'tiles',
                  items: draft,
                }
                show('Game Creator')
              },
            )
            aiSource = ''
          },
        ),
      'Source Lab': sourceLab,
      Listening: listening,
      'Classroom Live': () =>
        lazy(
          () => import('./teacher/live.js'),
          ({ live }) => live(app, items, signal),
        ),
      Classroom: classroom,
      Scanner: scanner,
      Analytics: analytics,
      Student: student,
      Library: library,
      Grade: gradeView,
      'Exam Studio': studio,
      Quiz: quiz,
      'Question Bank': questionBank,
      'Saved Exams': savedView,
      Backups: () =>
        lazy(
          () => import('./teacher/workspace.js'),
          ({ workspace }) => workspace(app, signal),
        ),
      About: about,
      Books: books,
    })[v] || library
  )()
}
function library() {
  libraryScreen(
    app,
    Array.from({ length: 13 }, (_, g) => bank.filter((q) => q.grade === g).length),
  )
}
function gradeView() {
  app.innerHTML = `<button data-view="Library">← All grades</button><h2 class="section">${gradeName(grade)} · ${stage(grade)}</h2><p class="muted">${pool().length} valid practice items · General English</p><div class="grid services">${[
    ['Exam Studio', 'Build and edit printable assessments'],
    ['Quiz', 'Interactive practice and scoring'],
    ['Question Bank', 'Search, filter and inspect items'],
    ['Books', 'Official resource portal'],
    ['Saved Exams', 'Open your saved assessments'],
  ]
    .map(
      ([n, d], i) =>
        `<button class="card service" data-view="${n}">${icon(paths[i % 4])}${n}<span>${d}</span></button>`,
    )
    .join('')}</div>`
}
function gradeSelect() {
  return `<select id="gradeSelect">${Array.from({ length: 13 }, (_, i) => `<option value="${i}" ${grade === i ? 'selected' : ''}>${gradeName(i)}</option>`).join('')}</select>`
}
function studio() {
  if (items.length && meta.grade !== grade) {
    variants = []
    items = []
    meta = {}
  }
  app.innerHTML = `<div class="studio"><div class="panel no-print"><h2>Assessment settings</h2><label>Import exam or worksheet<input id="importPaper" type="file" accept=".json"></label><div class="formgrid"><label>Grade${gradeSelect()}</label><label>Category<select id="cat">${options()}</select></label><label>School<input id="school" value="${e(meta.school || '')}"></label><label>Teacher<input id="teacher" value="${e(meta.teacher || '')}"></label><label>Title<input id="title" maxlength="120" value="${e(meta.title || 'English Language Exam')}"></label><label>Term<select id="term"><option>First Term</option><option>Second Term</option><option>Third Term</option></select></label><label>Model<select id="model"><option>A</option><option>B</option><option>C</option><option>D</option></select></label><label>Questions<input id="count" type="number" min="1" max="100" value="20"></label><label>Answer distribution<select id="mode"><option value="ordered">A B C D</option><option value="balanced">Balanced random</option></select></label><label>Questions per page<select id="per"><option>20</option><option>15</option><option>10</option></select></label></div><div class="toolbar"><button class="primary" id="build">Generate new exam</button><button id="save">Save exam</button></div><details id="assessmentReview" hidden><summary>Validation report</summary><div id="qualityReport"></div><button id="qualityFile">Export review JSON</button></details><details id="editDetails"><summary>Edit questions and pictures</summary><div id="editor"></div></details><details><summary>Share teacher content</summary>${licenseFields(meta)}<div class="toolbar"><button id="packExam">Export exam</button><button id="packSheet">Export worksheet</button></div>Includes answers. Share only with teachers.</details></div><div><div class="toolbar no-print"><button id="designer" class="primary">Design pages</button><button id="blueprint">Review &amp; versions</button><span id="variants"></span><button id="print">Download PDF</button><button id="key">Download answer key PDF</button><button class="primary" data-view="Classroom">Use in class</button><button id="docx">Download DOCX</button><button id="docKey">Key DOCX</button><button id="printView">Print</button><button id="cards">Flashcards / slides</button><button data-view="Presentations">Edit presentation</button><button id="convert">Create game</button></div><div id="preview" class="paperwrap"><p>Generate an exam to preview it.</p></div></div></div>`
  if (items.length) {
    renderPaper()
    for (const k of ['term', 'model', 'per']) $(k).value = meta[k]
    $('count').value = items.length
  }
  $('build').onclick = () => {
    try {
      const cat = $('cat').value
      if (+$('count').value > 100) throw Error('Choose up to 100 questions.')
      if (meta.audio && !confirm('Replace the listening activity with questions from the bank?')) return
      let candidates = pool().filter((q) => cat === 'all' || q.category === cat)
      const reviewed = candidates.filter((q) => q.source === 'Editorial practice v5.1')
      if (cat === 'all' && grade === 9 && reviewed.length >= Number($('count').value)) candidates = reviewed
      variants = []
      items = generate(candidates, Number($('count').value), $('mode').value)
      meta = Object.fromEntries(
        ['school', 'teacher', 'title', 'term', 'model', 'per'].map((k) => [k, $(k).value]),
      )
      meta.grade = grade
      renderPaper()
    } catch (err) {
      toast(err.message)
    }
  }
  $('save').onclick = async () => {
    if (!items.length) return toast('Generate an exam first.')
    try {
      review(items)
    } catch (err) {
      return toast(err.message)
    }
    try {
      await exams.replace([
        { items: structuredClone(items), meta: structuredClone(meta), date: new Date().toISOString() },
        ...exams.items,
      ])
      toast('Exam saved on this device.')
    } catch (err) {
      toast(err.message)
    }
  }
  const action = (id, fn) =>
    run(id, () => {
      review(items)
      if (!['designer', 'blueprint'].includes(id) && items.some((q) => q.status === 'Rejected'))
        throw Error('Remove or revise rejected questions first.')
      return fn()
    })
  const designed = async (format, key = false) => {
    const qs = items,
      config = { ...meta }
    const { appliedLayout } = await import('./teacher/design.js')
    return appliedLayout(qs, config, null, format, key, zip)
  }
  for (const [id, key] of [
    ['print', false],
    ['key', true],
  ])
    action(id, async () => {
      if (meta.layout) return designed('pdf', key)
      const qs = structuredClone(items),
        m = { ...meta }
      if (
        /[^\x00-\x7f’‘–—]/.test(
          JSON.stringify([qs.map((q) => [q.question, q.options]), m.title, m.teacher, m.school]),
        )
      ) {
        toast('For Unicode text use Print → Save as PDF.')
        document.body.classList.toggle('print-key', key)
        document.querySelector('.key-paper').hidden = !key
        window.print()
        document.querySelector('.key-paper').hidden = true
        document.body.classList.remove('print-key')
        return
      }
      downloadPDF(qs, m, key, await raster(qs))
    })
  action('docx', () => (meta.layout ? designed('docx') : word(items, meta, zip)))
  action('docKey', () => (meta.layout ? designed('docx', true) : word(items, meta, zip, true)))
  run('designer', () => {
    if (items.length) review(items)
    show('Designer')
  })
  action('blueprint', () => show('Blueprint'))
  if (variants.length) {
    $('variants').innerHTML = variants
      .map((v) => '<button data-variant="' + v.model + '">' + v.model + '</button>')
      .join('')
    $('variants').onclick = (ev) => {
      const v = variants.find((x) => x.model === ev.target.dataset.variant)
      if (v && confirm('Open the original version ' + v.model + '? Save current edits first.')) {
        items = structuredClone(v.items)
        meta.model = v.model
        studio()
      }
    }
  }
  action('cards', () => cards(items))
  action('printView', () => (meta.layout ? designed('print') : window.print()))
  action('convert', () => {
    gameSeed = { title: meta.title, grade, items: structuredClone(items), objective: 'Review ' + meta.title }
    show('Game Creator')
  })
  for (const [id, kind] of [
    ['packExam', 'exam'],
    ['packSheet', 'worksheet'],
  ])
    action(id, () => {
      const pack = parsePack({
        ...meta,
        format: 'eth/7',
        audio: meta.audio || '',
        kind,
        items,
        license: $('license').value,
        author: $('author').value,
      })
      file(kind + '.eth.json', JSON.stringify(pack))
    })
  $('importPaper').onchange = async (ev) => {
    try {
      const p = await readPack(ev.target.files[0])
      if (!ev.target.isConnected) return
      if (p.kind === 'game') throw Error('Open games in Game Creator.')
      if (
        !confirm(
          'Import ' +
            p.title +
            ' by ' +
            p.author +
            ' (' +
            p.license +
            ')? Review the answers and picture descriptions before use.',
        )
      )
        return
      const { items: qs, ...m } = p
      variants = []
      items = qs
      grade = p.grade
      meta = { ...m, term: 'First Term', per: '15', model: 'A' }
      studio()
    } catch (err) {
      toast(err.message)
    }
  }
  for (const k of ['title', 'school', 'teacher', 'term', 'per', 'model'])
    $(k).oninput = () => {
      if (items.length) {
        meta[k] = $(k).value
        renderPaper()
      }
    }
}
function qualityReport() {
  if (!$('qualityReport')) return
  $('assessmentReview').hidden = !items.length
  const report = validationReport(items)
  const flagged = report.byItem.filter((r) => r.flags.length).length
  $('qualityReport').innerHTML =
    '<p>' +
    flagged +
    ' items flagged. Check every answer before approving. Suggested levels use prompt length only.</p>' +
    report.overview.map((n) => '<p>' + e(n) + '</p>').join('') +
    report.byItem
      .map(
        (r) =>
          '<article class="bankrow"><strong>Q' +
          r.number +
          ' · ' +
          e(r.status) +
          '</strong><p>' +
          e(r.question) +
          '</p><p>' +
          [r.skill, r.type, r.difficulty + (r.inferred ? ' (suggested)' : ''), r.objective, r.source]
            .map(e)
            .join(' · ') +
          '</p>' +
          r.flags.map((f) => '<p class="warn">' + e(f) + '</p>').join('') +
          '</article>',
      )
      .join('')
  $('qualityFile').onclick = () =>
    file(
      'exam-review.json',
      JSON.stringify(
        { title: meta.title, grade, model: meta.model, blueprint: meta.blueprint, ...report },
        null,
        2,
      ),
    )
}
function renderPaper(updateEditor = true) {
  qualityReport()
  $('per').disabled = !!meta.layout
  if (meta.layout) {
    const target = document.createElement('div')
    $('preview').replaceChildren(target)
    if (updateEditor) $('editor').innerHTML = editRows(items)
    import('./teacher/design.js')
      .then(({ appliedLayout }) => appliedLayout(items, meta, target))
      .catch((err) => (target.textContent = err.message))
    return
  }
  let per = items.some((q) => q.image) ? 4 : Number(meta.per) || 20,
    total = Math.ceil(items.length / per)
  $('preview').innerHTML =
    Array.from(
      { length: total },
      (_, p) =>
        `<article class="paper exam-paper"><div class="frame"><div class="paperhead"><div><strong>${e(meta.school || 'School Name')}</strong><br>English Department<br>${e(meta.term || 'First Term')}</div><div class="score">SCORE<br>____ / ${totalMarks(items)}</div></div><h2>${e(meta.title)}</h2><p class="center">${gradeName(meta.grade)} · Model ${e(meta.model)} · ${totalMarks(items)} marks</p><div class="student">Student Name: ___________________________<br>Class: ____________ &nbsp; Date: ____________<br>Teacher: ${e(meta.teacher || '________________')}</div><div class="instruction">Choose the correct answer.</div>${items
          .slice(p * per, p * per + per)
          .map(
            (q, j) =>
              `<div class="question"><button class="no-print" data-image="${p * per + j}">${q.image ? 'Edit' : 'Add'} picture</button><p><strong>${p * per + j + 1}.</strong> ${e(q.question)} [${weight(q)}]</p>${illustration(q)}<div class="options">${q.options.map((o, k) => `<span>◯ ${letters[k]}. ${e(o)}</span>`).join('')}</div></div>`,
          )
          .join(
            '',
          )}${items.some((q) => q.image) ? '<small>' + e(credit) + '</small>' : ''}<div class="paperfooter"><span>English Teacher Hub</span><span>Page ${p + 1} of ${total}</span></div></div></article>`,
    ).join('') +
    `<article class="paper key-paper" hidden><div class="frame"><h2>Answer Key</h2><p>${e(meta.title)} · ${gradeName(meta.grade)} · Model ${e(meta.model)}</p>${items.map((q, i) => `<div class="question">${illustration(q)}${i + 1}. ${letters[q.options.indexOf(q.correct)]} — ${e(q.correct)}</div>`).join('')}</div></article>`
  if (updateEditor) $('editor').innerHTML = editRows(items)
}
function questionBank() {
  app.innerHTML = `<div class="panel"><div class="formgrid"><label>Grade${gradeSelect()}</label><label>Category<select id="filter">${options()}</select></label><label>Search<input id="search" placeholder="Search questions"></label></div><p id="resultCount" class="muted"></p><div id="results"></div><div class="toolbar"><button id="prev">Previous</button><button id="next">Next</button></div></div>`
  page = 0
  // The selected grade is stable for this view. Build the normalized index
  // once instead of validating and joining every question on each keystroke.
  const index = pool().map((q) => ({
    q,
    text: [
      q.question,
      q.source,
      q.category,
      q.skill,
      q.unit,
      q.lesson,
      q.semester,
      q.objective,
      q.topic,
      q.status,
      q.type,
      q.difficulty,
    ]
      .join(' ')
      .toLowerCase(),
  }))
  function render() {
    const term = $('search').value.toLowerCase(),
      category = $('filter').value
    const q = index
      .filter(({ q, text }) => (category === 'all' || q.category === category) && text.includes(term))
      .map((row) => row.q)
    page = Math.max(0, Math.min(page, Math.ceil(q.length / 20) - 1))
    $('resultCount').textContent =
      `${q.length} items · Page ${page + 1} of ${Math.max(1, Math.ceil(q.length / 20))}`
    $('results').innerHTML = q
      .slice(page * 20, page * 20 + 20)
      .map(
        (x) =>
          `<article class="bankrow"><span class="tag">${e(x.category)} · ${e(x.source)}</span><p>${e(x.question)}</p>${illustration(x)}<details><summary>Show answer</summary>${e(x.correct)}</details></article>`,
      )
      .join('')
    $('prev').disabled = page === 0
    $('next').disabled = (page + 1) * 20 >= q.length
  }
  $('search').oninput = $('filter').onchange = () => {
    page = 0
    render()
  }
  $('prev').onclick = () => {
    page--
    render()
  }
  $('next').onclick = () => {
    page++
    render()
  }
  render()
}
function quiz() {
  app.innerHTML = `<div class="panel"><div class="formgrid"><label>Grade${gradeSelect()}</label><label>Category<select id="qcat">${options()}</select></label><label>Questions<input id="qcount" type="number" min="1" max="30" value="10"></label></div><div class="toolbar"><button class="primary" id="start">Start quiz</button></div><div id="quizbody"></div></div>`
  $('start').onclick = () => {
    try {
      let c = $('qcat').value
      window.quizItems = generate(
        pool().filter((q) => c === 'all' || q.category === c),
        Number($('qcount').value),
        'balanced',
      )
      answers = {}
      quizDone = false
      renderQuiz()
    } catch (err) {
      toast(err.message)
    }
  }
}
function renderQuiz() {
  let qs = window.quizItems
  $('quizbody').innerHTML =
    qs
      .map(
        (q, i) =>
          `<div class="bankrow"><strong>${i + 1}. ${e(q.question)}</strong>${illustration(q)}${q.options.map((o, j) => `<button class="quizopt ${answers[i] === j ? 'selected' : ''}" data-answer="${i},${j}" ${quizDone ? 'disabled' : ''}>${letters[j]}. ${e(o)}</button>`).join('')}${quizDone ? `<p>Correct answer: ${e(q.correct)}</p>` : ''}</div>`,
      )
      .join('') +
    (quizDone
      ? `<h2>Score: ${qs.filter((q, i) => q.options[answers[i]] === q.correct).length} / ${qs.length}</h2>`
      : '<button class="primary" id="finish">Submit answers</button>')
  if (!quizDone)
    $('finish').onclick = () => {
      quizDone = true
      renderQuiz()
    }
}
function savedView() {
  exams = readExams()
  const saved = exams.items
  if (exams.warning) {
    app.innerHTML =
      '<section class="panel"><p role="alert" data-safety>' + e(exams.warning) + '</p></section>'
    return
  }
  app.innerHTML = `<div class="panel"><h2>Saved on this device</h2>${saved.length ? saved.map((s, i) => `<div class="bankrow"><strong>${e(s.meta.title)}</strong><p>${gradeName(s.meta.grade)} · ${s.items.length} questions</p><button data-open="${i}">Open</button> <button data-delete="${i}">Delete</button></div>`).join('') : '<p>No saved exams yet.</p>'}</div>`
}
function books() {
  app.innerHTML = `<div class="panel"><h2>${gradeName(grade)} resources</h2><p>Official book editions and direct download links have not yet been verified. Use the official education portal to locate the current student book and workbook.</p><a href="https://ien.edu.sa/" target="_blank" rel="noopener">Open iEN education portal ↗</a></div>`
}
function about() {
  app.innerHTML = `<div class="panel"><h2>About this release</h2><p>English Teacher Hub is a browser-based, open-source assessment workspace. No account is required.</p><p>${bank.length} practice items include the V6 bank and new illustrated activities. These are not verified against Saudi curriculum editions. Repeated patterns are retained and labelled.</p><p>Exams are stored locally. Optional Classroom Live sends nicknames and answers over the teacher’s private network.</p><p>${e(credit)}</p><a href="https://github.com/m13sh131-glitch/English-Exam-Generator">Source repository</a></div>`
}
// Uncompressed ZIP (OOXML package) with CRC32, no external dependencies.
function zip(files) {
  let enc = new TextEncoder(),
    parts = [],
    central = [],
    offset = 0
  const u = (n, b) => Array.from({ length: b }, (_, i) => (n >>> (8 * i)) & 255)
  for (let [name, text] of Object.entries(files)) {
    let n = enc.encode(name),
      d = text instanceof Uint8Array ? text : enc.encode(text),
      crc = ~0
    for (let x of d) {
      crc ^= x
      for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    crc = ~crc >>> 0
    let local = new Uint8Array([
      80,
      75,
      3,
      4,
      ...u(20, 2),
      ...u(0, 2),
      ...u(0, 2),
      ...u(0, 4),
      ...u(crc, 4),
      ...u(d.length, 4),
      ...u(d.length, 4),
      ...u(n.length, 2),
      0,
      0,
      ...n,
    ])
    parts.push(local, d)
    central.push(
      new Uint8Array([
        80,
        75,
        1,
        2,
        ...u(20, 2),
        ...u(20, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 4),
        ...u(crc, 4),
        ...u(d.length, 4),
        ...u(d.length, 4),
        ...u(n.length, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 4),
        ...u(offset, 4),
        ...n,
      ]),
    )
    offset += local.length + d.length
  }
  let size = central.reduce((s, x) => s + x.length, 0)
  return new Blob(
    [
      ...parts,
      ...central,
      new Uint8Array([
        80,
        75,
        5,
        6,
        0,
        0,
        0,
        0,
        ...u(central.length, 2),
        ...u(central.length, 2),
        ...u(size, 4),
        ...u(offset, 4),
        0,
        0,
      ]),
    ],
    { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  )
}
document.addEventListener('click', async (ev) => {
  let b = ev.target.closest('button')
  if (!b) return
  let d = b.dataset

  if (d.image !== undefined) {
    const idx = +d.image
    choosePicture(items[idx].image, (p) => {
      items[idx] = { ...items[idx], image: p }
      renderPaper()
    })
  }

  if (d.answer) {
    let [i, j] = d.answer.split(',').map(Number)
    answers[i] = j
    renderQuiz()
  }
  if (d.replace !== undefined) {
    let i = Number(d.replace),
      q = shuffle(pool().filter((q) => !items.some((x) => signature(x) === signature(q))))[0]
    if (q) {
      let pos = items[i].options.indexOf(items[i].correct),
        o = shuffle(q.options.filter((x) => x !== q.correct))
      o.splice(pos, 0, q.correct)
      items[i] = { ...q, options: o }
      renderPaper()
    }
  }
  if (d.remove !== undefined) {
    if (items.length <= 1) return toast('Keep at least one question.')
    items.splice(Number(d.remove), 1)
    renderPaper()
  }
  if (d.open !== undefined) {
    const s = exams.items[Number(d.open)]
    if (!s) return savedView()
    variants = []
    items = structuredClone(s.items)
    meta = structuredClone(s.meta)
    grade = meta.grade
    show('Exam Studio')
  }
  if (d.delete !== undefined) {
    try {
      await exams.replace(exams.items.filter((_, i) => i !== Number(d.delete)))
      savedView()
    } catch (err) {
      toast(err.message)
    }
  }
})
document.addEventListener('change', (ev) => {
  if (ev.target.id === 'gradeSelect') {
    grade = Number(ev.target.value)
    if (['Source Lab', 'Listening'].includes(view)) return
    show(view)
  }
  const { edit, key, choice, index, field, row } = ev.target.dataset
  if (
    [
      'skill',
      'difficulty',
      'type',
      'objective',
      'unit',
      'lesson',
      'semester',
      'topic',
      'explanation',
      'status',
    ].includes(field) &&
    items[+row]
  ) {
    items[+row][field] = ev.target.value
    qualityReport()
  }
  const changed = edit ?? key ?? choice
  if (changed !== undefined && items[+changed]?.status === 'Approved') {
    items[+changed].status = 'Pending'
    const control = document.querySelector('[data-field="status"][data-row="' + changed + '"]')
    if (control) control.value = 'Pending'
  }
  if (edit !== undefined) {
    items[+edit].question = ev.target.value
    renderPaper(false)
  }
  if (key !== undefined) {
    const q = items[+key]
    q.answerIndex = +ev.target.value
    q.correct = q.options[q.answerIndex]
    renderPaper(false)
  }
  if (choice !== undefined) {
    const q = items[+choice],
      pos = q.options.indexOf(q.correct)
    q.options[+index] = ev.target.value.trim()
    q.correct = q.options[pos]
    renderPaper(false)
  }
})
if (!Uint8Array.prototype.toHex)
  Object.defineProperty(Uint8Array.prototype, 'toHex', {
    value: function () {
      return Array.from(this, (b) => b.toString(16).padStart(2, '0')).join('')
    },
  })
// Classroom activities keep the answer key on the teacher device.
let lastClasses,
  classes = []
try {
  const raw = localStorage.getItem('eth.classes')
  const list = JSON.parse(raw ?? '[]')
  if (Array.isArray(list)) {
    classes = list
    lastClasses = raw
  }
} catch {}
let active = classes[0]
const uid = () => crypto.randomUUID()
const changed = 'Gradebook changed in another tab. Keep your draft and reload before replacing data.'
function commitGradebook(raw) {
  requireStableWorkspace()
  localStorage.setItem('eth.classes', raw)
  lastClasses = raw
}
function writeClasses(list) {
  const expected = lastClasses,
    raw = JSON.stringify(list)
  return workspaceLock(() => {
    if (expected === undefined || localStorage.getItem('eth.classes') !== expected) throw Error(changed)
    commitGradebook(raw)
  })
}
// Rebase only append-only submissions. Activity changes, roster changes,
// edited grades and deletions all require a fresh teacher review.
function appendResult(activity, row) {
  return workspaceLock(async () => {
    requireStableWorkspace()
    const raw = localStorage.getItem('eth.classes')
    let latest = classes,
      target = activity
    if (lastClasses === undefined || !classes.includes(activity)) throw Error(changed)
    if (raw !== lastClasses) {
      if (!raw || !lastClasses) throw Error(changed)
      const old = JSON.parse(lastClasses)
      latest = JSON.parse(raw)
      const i = old.findIndex((a) => a.id === activity.id)
      target = latest?.[i]
      if (!Array.isArray(latest) || !Array.isArray(target?.rows) || target.rows.length < activity.rows.length)
        throw Error(changed)
      const copy = latest.slice()
      copy[i] = { ...target, rows: target.rows.slice(0, activity.rows.length) }
      if (JSON.stringify(copy) !== lastClasses) throw Error(changed)
      const [{ gradebook }, { seal }] = await Promise.all([
        import('./teacher/backup.js'),
        import('./shared/vault.js'),
      ])
      await gradebook(await seal({ format: 'eth-classes/8', classes: latest }))
    }
    if (target.rows.some((r) => r.code.toLowerCase() === row.code.toLowerCase()))
      throw Error('Duplicate student code')
    const rows = [...target.rows, row]
    const next = JSON.stringify(latest.map((a) => (a === target ? { ...a, rows } : a)))
    if (localStorage.getItem('eth.classes') !== raw) throw Error(changed)
    commitGradebook(next)
    activity.rows = rows
  })
}
function file(name, data, type = 'application/json') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
const button = (id, t) => '<button class="primary" id="' + id + '">' + t + '</button>'
function panel(title, html) {
  app.innerHTML = '<section class="panel"><h2>' + e(title) + '</h2>' + html + '</section>'
}
function run(id, fn) {
  $(id).onclick = async (ev) => {
    const b = ev.currentTarget
    b.disabled = true
    try {
      await fn()
    } catch (err) {
      toast(err.message)
    } finally {
      b.disabled = false
    }
  }
}
function choose() {
  if (!active) {
    panel('No class activity yet', '<button data-view="Classroom">Create a class activity</button>')
    return false
  }
  app.innerHTML =
    '<section class="panel"><label>Class activity<select id="activity">' +
    classes
      .map(
        (c, i) =>
          '<option value="' +
          i +
          '" ' +
          (active === c ? 'selected' : '') +
          '>' +
          e(c.title) +
          ' · ' +
          c.id.slice(0, 8) +
          '</option>',
      )
      .join('') +
    '</select></label></section><section class="panel" id="work"></section>'
  $('activity').onchange = () => {
    active = classes[+$('activity').value]
    show(view)
  }
  return true
}
function classroom() {
  choose()
  if (!active) app.innerHTML = ''
  app.insertAdjacentHTML(
    'afterbegin',
    '<section class="panel"><h2>Start a class activity</h2>' +
      (items.length
        ? '<label>Activity title<input id="ct" maxlength="80" value="' +
          e(meta.title) +
          '"></label>' +
          button('publishClass', 'Use current exam · ' + items.length + ' questions')
        : '<button data-view="Exam Studio">Build an exam</button>') +
      ' <button data-view="Listening">Listening lesson</button> <button data-view="Source Lab">From a document</button></section>',
  )
  app.insertAdjacentHTML(
    'beforeend',
    '<section class="panel"><details><summary>Private gradebook backup</summary><p>Includes answer keys, codes and scores. Keep the file private. Restoration replaces the activities on this device.</p>' +
      (classes.length ? '<button id="backupClass">Download gradebook</button>' : '') +
      '<label>Restore from backup<input id="restoreClass" type="file" accept=".json"></label></details></section>',
  )
  app.insertAdjacentHTML(
    'beforeend',
    '<section class="panel"><details id="writtenEditor"></details></section>',
  )
  const writing = $('writtenEditor')
  if (writing?.isConnected)
    import('./teacher/written.js')
      .then(({ writtenEditor }) => {
        if (writing.isConnected)
          writtenEditor(
            writing,
            async (data) => {
              const next = {
                ...data,
                id: uid(),
                created: new Date().toISOString(),
                audio: data.audio || '',
                model: 'A',
                rows: [],
              }
              const list = [next, ...classes]
              await writeClasses(list)
              classes = list
              active = next
              classroom()
            },
            items,
            meta.audio,
          )
      })
      .catch((error) => toast(error.message))
  if (classes.length)
    run('backupClass', async () => {
      const { backup } = await import('./teacher/backup.js')
      await backup(classes)
    })
  $('restoreClass').onchange = async (ev) => {
    try {
      const { restore } = await import('./teacher/backup.js')
      const list = await restore(ev.target.files[0])
      if (
        !ev.target.isConnected ||
        !confirm(
          'Replace ' +
            classes.length +
            ' activities with ' +
            list.length +
            ' from the backup? This also replaces scores.',
        )
      )
        return
      await writeClasses(list)
      classes = list
      active = list[0]
      classroom()
    } catch (err) {
      toast(err.message)
    }
  }
  if (items.length)
    run('publishClass', async () => {
      review(items)
      if (
        items.some((q) => q.status === 'Rejected') ||
        !confirm('I checked the questions and key for distribution.')
      )
        return
      const c = {
        model: meta.model,
        created: new Date().toISOString(),
        id: uid(),
        title: $('ct').value.trim() || 'English assessment',
        items: structuredClone(items),
        audio: meta.audio || '',
        rows: [],
      }
      if (new Blob([JSON.stringify(makeTask(c))]).size > 6000000)
        throw Error('Task exceeds 6 MB. Reduce the number of uploads.')
      await writeClasses([c, ...classes])
      classes.unshift(c)
      active = c
      classroom()
    })
  app.insertAdjacentHTML(
    'beforeend',
    '<section class="panel"><details><summary>Grade an external paper</summary><p>Use a separate printed exam and a matching answer sheet. The key is private. Reprint V7 sheets.</p><label>Paper title<input id="externalTitle" maxlength="80"></label><label>Choices per question<select id="paperChoices"><option>2</option><option>3</option><option selected>4</option><option>5</option></select></label><label>Answer key · up to 100 letters<input id="externalKey" maxlength="220" placeholder="ABCD ABCD"></label><label>Exam form<select id="externalModel"><option>A</option><option>B</option><option>C</option><option>D</option></select></label><label>Optional marks in question order<input id="externalWeights" maxlength="450" placeholder="1, 2, 1"></label><button id="externalPaper">Create paper activity</button></details></section>',
  )
  run('externalPaper', async () => {
    const paperChoices = +$('paperChoices').value
    const key = $('externalKey')
      .value.toUpperCase()
      .replace(/[ ,\s]/g, '')
    const qs = paperItems(paperChoices, key, true)
    const weights = $('externalWeights').value.trim()
    if (weights) {
      const values = weights.split(/[,\s]+/).map(Number)
      if (values.length !== qs.length || values.some((v) => !Number.isInteger(v) || v < 1 || v > 100))
        throw Error('Give every question a whole number of marks from 1 to 100.')
      qs.forEach((q, i) => (q.marks = values[i]))
    }
    if (!confirm('Confirm ' + qs.length + ' answers: ' + key + '?')) return
    const c = {
      paperChoices,
      items: qs,
      title: $('externalTitle').value.trim() || 'External paper',
      id: uid(),
      created: new Date().toISOString(),
      audio: '',
      rows: [],
      model: $('externalModel').value,
    }
    await writeClasses([c, ...classes])
    classes.unshift(c)
    active = c
    classroom()
  })
  if (!active) return
  const c = active
  $('work').innerHTML =
    '<h2>' +
    e(c.title) +
    '</h2><p>' +
    c.items.length +
    ' questions · ' +
    c.rows.length +
    ' results · ' +
    c.id.slice(0, 8) +
    '</p><div class="toolbar">' +
    (c.written
      ? '<button data-view="Analytics">Results</button></div><div id="writtenPanel"></div>'
      : c.paperChoices
        ? '<button data-view="Scanner">Paper scanner</button><button data-view="Analytics">Results</button></div><p>' +
          (c.items.length > 40 ? 'Grid 3' : 'Grid 2') +
          ' · ' +
          c.paperChoices +
          ' choices · Key ' +
          c.items.map((q) => e(q.correct)).join('') +
          '</p>'
        : button('send', 'Download student task') +
          '<button data-view="Scanner">Paper scanner</button><button data-view="Analytics">Results</button></div><p data-safety>Send the task file and student link to your class. Students return a response file for grading. Keep the teacher browser data until all responses are graded.</p><label>Student link<input readonly id="link"></label><label>Import student responses<input type="file" multiple id="receive" accept=".json"></label><div role="status" id="report"></div>') +
    '<details><summary>Activity roster</summary><label>Private class code<input id="groupCode" maxlength="32" value="' +
    e(c.group || '') +
    '"></label><label>Reuse a class roster<select id="knownClasses"></select></label><button id="copyClass" disabled>Copy roster</button>' +
    '<p data-safety>Use the same class code on related activities. Leave it empty for legacy history. Save after copying.</p><p data-safety>Use private student codes only. Separate with spaces, commas or new lines. Students outside this list can still submit.</p><label>Expected codes<textarea id="roster" rows="5">' +
    e((c.roster || []).join('\n')) +
    '</textarea></label><button id="saveRoster">Save roster</button><div role="status" id="attendance"></div><section id="groupProgress"></section></details>' +
    '<details><summary>Manage activity</summary><button id="deleteClass">Delete activity and results</button></details>'
  const report = $('attendance')
  async function directory() {
    if (!report.isConnected) return
    const { groups } = await import('./teacher/groups.js')
    if (!report.isConnected) return
    groups($('work'), classes, c, async (list) => {
      await writeClasses(list)
      classes = list
      active = classes.find((a) => a.id === c.id)
      classroom()
    })
  }
  directory().catch((error) => {
    if (report.isConnected) report.textContent = error.message
  })
  if (report.isConnected)
    import('./teacher/insights.js').then(({ rosterReport }) => (report.innerHTML = rosterReport(c)))
  run('saveRoster', async () => {
    const { rosterCodes } = await import('./teacher/backup.js')
    const { rosterReport } = await import('./teacher/insights.js')
    if (!report.isConnected) return
    const roster = rosterCodes(
      $('roster')
        .value.split(/[\s,]+/)
        .filter(Boolean),
    )
    const group = groupCode($('groupCode').value.trim())
    await writeClasses(classes.map((a) => (a === c ? { ...a, roster, group } : a)))
    c.group = group
    $('groupCode').value = group
    c.roster = roster
    report.innerHTML = rosterReport(c) || 'Roster cleared.'
    await directory()
  })
  if (c.written) {
    const writtenRoot = $('writtenPanel')
    import('./teacher/written.js')
      .then(({ writtenPanel }) => {
        if (!writtenRoot.isConnected) return
        writtenPanel(writtenRoot, c, zip, async (row) => {
          if (!validCode(row.code)) throw Error('Enter a valid student code.')
          await appendResult(c, row)
          directory().catch((err) => toast(err.message))
          import('./teacher/insights.js').then(({ rosterReport }) => {
            if (report.isConnected) report.innerHTML = rosterReport(c)
          })
        })
      })
      .catch((err) => toast(err.message))
  } else if (!c.paperChoices) {
    $('link').value =
      location.protocol === 'file:' || location.hostname === '127.0.0.1'
        ? 'https://m13sh131-glitch.github.io/English-Exam-Generator/?student'
        : location.href.split(/[?#]/)[0] + '?student'
    run('send', () => file('Task-' + c.id.slice(0, 8) + '.json', JSON.stringify(makeTask(c))))
    $('receive').onchange = async (ev) => {
      const reports = []
      for (const f of ev.target.files) {
        try {
          const r = await jsonFile(f)
          if (r.type !== 'response6' || r.id !== c.id) throw Error('Wrong activity')
          await record(c, r.code, r.answers, 'Mobile')
          reports.push(f.name + ' accepted')
        } catch (err) {
          reports.push(f.name + ' — ' + err.message)
        }
      }
      if (!report.isConnected) return
      $('report').textContent = reports.join(' · ')
      const { rosterReport } = await import('./teacher/insights.js')
      report.innerHTML = rosterReport(c)
      await directory()
    }
  }
  run('deleteClass', async () => {
    if (
      confirm(
        document.documentElement.lang === 'ar'
          ? 'هل تريد حذف هذا النشاط وجميع نتائجه نهائيًا؟'
          : 'Permanently delete this activity and all its results?',
      )
    ) {
      const list = classes.filter((x) => x !== c)
      await writeClasses(list)
      classes = list
      active = classes[0]
      classroom()
    }
  })
}
async function jsonFile(f) {
  if (!f || f.size > 6000000) throw Error('Choose a JSON file under 6 MB.')
  return JSON.parse(await f.text())
}
const validCode = (s) => typeof s === 'string' && /^[a-z0-9_-]{1,32}$/i.test(s)
function record(c, code, answers, source) {
  if (
    !validCode(code) ||
    !Array.isArray(answers) ||
    answers.length !== c.items.length ||
    (c.paperChoices && source !== 'Paper') ||
    !answers.every((x) => Number.isInteger(x) && x >= -1 && x < (c.paperChoices ?? 4))
  )
    throw Error('Check student code and responses.')
  return appendResult(c, { code, answers, source })
}
function voiceBox() {
  return '<div class="toolbar"><button id="speak">▶ Play</button><button id="stopVoice">Stop</button><label>Device voice<select id="speaker"><option value="">Local English</option></select></label><label>Repeat<select id="repeats"><option>1</option><option>2</option><option>3</option></select></label><label>Speed<select id="rate"><option>0.75</option><option selected>1</option><option>1.25</option></select></label></div><p id="voiceState" role="status"></p>'
}
function voices(get) {
  const speaker = $('speaker')
  const available = () =>
    window.speechSynthesis?.getVoices().filter((v) => v.localService && /^(en|ar)/i.test(v.lang)) || []
  function refresh() {
    const selected = speaker.value
    speaker.replaceChildren(
      new Option('Local English', ''),
      ...available().map((v) => new Option(v.name + ' · ' + v.lang, v.voiceURI)),
    )
    speaker.value = selected
  }
  if (window.speechSynthesis) {
    refresh()
    speechSynthesis.addEventListener('voiceschanged', refresh, { signal: controller.signal })
  }
  run('speak', () => {
    if (!window.speechSynthesis) throw Error('Speech is unavailable on this device.')
    const text = get().trim()
    if (!text) throw Error('Enter a listening script.')
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = +$('rate').value
    const local = available().find((v) =>
      speaker.value ? v.voiceURI === speaker.value : v.lang.startsWith('en'),
    )
    if (!local) throw Error('Install a local English device voice for offline playback.')
    u.voice = local
    u.lang = local.lang
    const state = $('voiceState')
    state.textContent = 'Starting audio…'
    u.onstart = () => (state.textContent = 'Playing')
    u.onend = () => (state.textContent = 'Finished')
    u.onerror = () => (state.textContent = 'Playback stopped or voice unavailable.')
    for (let i = 1; i < +$('repeats').value; i++) {
      const repeat = new SpeechSynthesisUtterance(text)
      repeat.voice = local
      repeat.lang = local.lang
      repeat.rate = u.rate
      speechSynthesis.speak(repeat)
    }
    speechSynthesis.speak(u)
  })
  run('stopVoice', () => window.speechSynthesis?.cancel())
}
function student() {
  panel(
    'Open your assignment',
    '<label>Task file<input type="file" id="task" accept=".json"></label><p id="taskHelp">Use the file your teacher sent you. Your answers stay on this device until you send your response file.</p><div id="take"></div>',
  )
  $('task').onchange = async (ev) => {
    try {
      const t = await checkTask(await jsonFile(ev.target.files[0]))
      $('take').innerHTML =
        '<h2 dir="auto">' +
        e(t.title) +
        '</h2><label>Student code (letters, numbers, - or _)<input id="code" dir="ltr" maxlength="32"></label>' +
        (t.audio ? voiceBox() : '') +
        '<progress id="progress" aria-label="Questions answered" value="0" max="' +
        t.questions.length +
        '"></progress>' +
        t.questions
          .map(
            (q, i) =>
              '<fieldset dir="ltr"><legend dir="auto">' +
              (i + 1) +
              '. ' +
              e(q.question) +
              '</legend>' +
              illustration(q) +
              (q.options.length
                ? ''
                : '<label>Written response<textarea name="w' +
                  i +
                  '" maxlength="4000" dir="auto"></textarea></label>') +
              q.options
                .map(
                  (o, j) =>
                    '<label class="choice"><input type="radio" name="a' +
                    i +
                    '" value="' +
                    j +
                    '">' +
                    letters[j] +
                    '. ' +
                    e(o) +
                    '</label>',
                )
                .join('') +
              '</fieldset>',
          )
          .join('') +
        button('submitFile', 'Download responses') +
        '<p id="taskReturn">Send the downloaded response file back to your teacher.</p><small>' +
        e(credit) +
        '</small>'
      if (t.audio) voices(() => t.audio)
      $('take').onchange = $('take').oninput = () =>
        ($('progress').value =
          document.querySelectorAll('#take :checked').length +
          [...document.querySelectorAll('#take textarea')].filter((x) => x.value.trim()).length)
      run('submitFile', () => {
        const code = $('code').value.trim()
        if (!validCode(code)) throw Error('Enter a valid student code.')
        const answers = t.questions.map((q, i) =>
          !q.options.length
            ? document.querySelector('[name=w' + i + ']').value
            : Number(document.querySelector('[name=a' + i + ']:checked')?.value ?? -1),
        )
        if (
          answers.some((x) => x === -1 || (typeof x === 'string' && !x.trim())) &&
          !confirm(
            document.documentElement.lang === 'ar'
              ? 'هل تريد تسليم الإجابات مع ترك بعض الأسئلة فارغة؟'
              : 'Submit with unanswered questions?',
          )
        )
          return
        file(
          'Response-' + code + '.json',
          JSON.stringify({ type: t.type === 'task8' ? 'response8' : 'response6', id: t.id, answers, code }),
        )
      })
    } catch (err) {
      $('take').textContent = err.message
    }
  }
}
function analytics() {
  if (!choose()) return
  const c = active,
    n = c.items.length,
    rows = c.rows,
    key = c.items.map((q) => q.options.indexOf(q.correct))
  const hits = rows.map((r) =>
      scoreRow(c.items, r).points.map((points, i) => +(points === weight(c.items[i]))),
    ),
    scores = rows.map((r) => scoreRow(c.items, r).score),
    maximum = totalMarks(c.items)
  if (!rows.length) {
    $('work').innerHTML =
      (c.roster?.length ? '<p>Missing · ' + e(c.roster.join(', ')) + '</p>' : '') +
      (c.written
        ? '<h2>No responses yet</h2><button data-view="Classroom">Enter written marks</button>'
        : '<h2>No responses yet</h2><button data-view="Classroom">Import responses</button> <button data-view="Scanner">Scan paper</button>')
    return
  }
  const percent = (x) => Math.round(x * 100) + '%'
  const stats = c.items
    .map((q, i) => ({
      i,
      q,
      right: hits.filter((h) => h[i]).length,
      blank: c.written ? null : rows.filter((r) => r.answers[i] === -1).length,
    }))
    .sort((a, b) => a.right - b.right)
  $('work').innerHTML =
    '<div class="grid">' +
    [
      ['Submissions', rows.length],
      ['Class average', percent(scores.reduce((a, b) => a + b, 0) / rows.length / maximum)],
      ['Highest score', Math.max(...scores) + ' / ' + maximum],
    ]
      .map(([l, v]) => '<div class="card">' + l + '<strong class="stat">' + v + '</strong></div>')
      .join('') +
    '<div class="toolbar">' +
    button('excel', 'Excel workbook') +
    '<button data-view="Classroom">Add responses</button></div><details><summary>Student scores</summary>' +
    rows
      .map(
        (r, i) =>
          '<p>' +
          e(r.code) +
          ' · ' +
          e(r.source) +
          ' · ' +
          scores[i] +
          ' / ' +
          maximum +
          ' <button data-drop="' +
          i +
          '">Remove</button></p>',
      )
      .join('') +
    '</details><h2 class="section">Questions by difficulty</h2>' +
    stats
      .map(
        ({ i, q, right, blank }) =>
          '<div class="bankrow"><b>Q' +
          (i + 1) +
          ' · ' +
          e(q.category) +
          '</b><p>' +
          e(q.question) +
          '</p><progress value="' +
          right +
          '" max="' +
          rows.length +
          '"></progress>' +
          percent(right / rows.length) +
          (c.written ? ' full credit</div>' : ' correct · ' + blank + ' blank</div>'),
      )
      .join('')
  const work = $('work')
  work.insertAdjacentHTML(
    'beforeend',
    '<details class="no-print"><summary>Teacher credit</summary><p>Leave blank for automatic scoring. Use half marks up to the maximum. The original response is kept.</p><label>Response<select id="creditRow">' +
      rows.map((r, i) => '<option value="' + i + '">' + e(r.code) + '</option>').join('') +
      '</select></label><label>Question<select id="creditItem">' +
      c.items
        .map((q, i) => '<option value="' + i + '">Q' + (i + 1) + ' · ' + weight(q) + ' marks</option>')
        .join('') +
      '</select></label><label>Credit<input id="creditPoints" type="number" step="0.5" min="0"></label><button id="saveCredit">Apply credit</button></details>',
  )
  if (c.written)
    $('creditRow').closest('details').querySelector('p').textContent =
      'Use half marks up to the maximum. All written marks are required.'
  const creditField = () => {
    const i = +$('creditItem').value
    $('creditPoints').required = !!c.written
    $('creditPoints').max = weight(c.items[i])
    $('creditPoints').value = rows[+$('creditRow').value].credit?.[i] ?? ''
  }
  $('creditRow').onchange = $('creditItem').onchange = creditField
  creditField()
  run('saveCredit', async () => {
    const i = +$('creditItem').value,
      row = rows[+$('creditRow').value],
      old = row.credit
    const next = old?.slice() ?? Array(n).fill(null)
    if (!$('creditPoints').checkValidity()) throw Error('Check the credit amount.')
    next[i] = $('creditPoints').value === '' ? null : +$('creditPoints').value
    scoreRow(c.items, { ...row, credit: next })
    await writeClasses(
      classes.map((a) =>
        a === c ? { ...a, rows: rows.map((r) => (r === row ? { ...r, credit: next } : r)) } : a,
      ),
    )
    row.credit = next
    analytics()
  })
  if (work.prepend)
    import('./teacher/insights.js')
      .then(({ insights }) => {
        if (!work.isConnected) return
        insights(work, related(classes, c), c, (qs, fresh = false) => {
          if (!confirm('Replace the current paper with these revision questions?')) return
          grade = qs[0].grade ?? grade
          items = qs
          variants = []
          meta = {
            title: 'Revision · ' + c.title,
            grade,
            model: 'A',
            term: 'First Term',
            per: '15',
            audio: fresh ? '' : c.audio,
          }
          show('Exam Studio')
        })
      })
      .catch((err) => toast(err.message))
  $('work').onclick = async (ev) => {
    const i = ev.target.dataset.drop
    if (
      i !== undefined &&
      confirm(
        document.documentElement.lang === 'ar'
          ? 'هل تريد حذف إجابات هذا الطالب؟'
          : 'Remove this student response?',
      )
    ) {
      try {
        await writeClasses(
          classes.map((a) => (a === c ? { ...a, rows: rows.filter((_, j) => j !== +i) } : a)),
        )
      } catch (error) {
        return toast(error.message)
      }
      rows.splice(+i, 1)
      analytics()
    }
  }
  run('excel', () =>
    workbook([
      [
        ['Code', 'Method', 'Score', 'Out of', ...key.map((_, i) => 'Q' + (i + 1))],
        ...rows.map((r, i) => [
          r.code,
          r.source,
          scores[i],
          maximum,
          ...(c.written ? r.credit : r.answers.map((a) => letters[a] || '-')),
        ]),
      ],
      [
        ['Question', 'Skill', 'Prompt', 'Key', 'Correct', 'Blank', 'Attempts'],
        ...stats.map(({ i, q, right, blank }) => [
          i + 1,
          q.category,
          q.question,
          c.written ? q.correct : letters[key[i]],
          right,
          blank ?? '—',
          rows.length,
        ]),
      ],
    ]),
  )
}
function workbook(tables) {
  const ns = 'http://schemas.openxmlformats.org/',
    rel = ns + 'officeDocument/2006/relationships',
    main = ns + 'spreadsheetml/2006/main'
  const relations = (rs) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships">' +
    rs
      .map(
        ([type, path], i) =>
          '<Relationship Id="rId' + (i + 1) + '" Type="' + rel + '/' + type + '" Target="' + path + '"/>',
      )
      .join('') +
    '</Relationships>'
  const files = {
    '[Content_Types].xml':
      '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      ['workbook', 'worksheets/sheet1', 'worksheets/sheet2']
        .map(
          (p, i) =>
            '<Override PartName="/xl/' +
            p +
            '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.' +
            (i ? 'worksheet' : 'sheet.main') +
            '+xml"/>',
        )
        .join('') +
      '</Types>',
    '_rels/.rels': relations([['officeDocument', 'xl/workbook.xml']]),
    'xl/_rels/workbook.xml.rels': relations([
      ['worksheet', 'worksheets/sheet1.xml'],
      ['worksheet', 'worksheets/sheet2.xml'],
    ]),
    'xl/workbook.xml':
      '<workbook xmlns="' +
      main +
      '" xmlns:r="' +
      rel +
      '"><sheets><sheet name="Scores" sheetId="1" r:id="rId1"/><sheet name="Questions" sheetId="2" r:id="rId2"/></sheets></workbook>',
  }
  tables.forEach(
    (t, i) =>
      (files['xl/worksheets/sheet' + (i + 1) + '.xml'] =
        '<worksheet xmlns="' +
        main +
        '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="2" width="19" customWidth="1"/><col min="3" max="3" width="' +
        (i ? 72 : 12) +
        '" customWidth="1"/></cols><sheetData>' +
        t
          .map(
            (r) =>
              '<row>' +
              r
                .map((x) =>
                  typeof x === 'number'
                    ? '<c><v>' + x + '</v></c>'
                    : '<c t="inlineStr"><is><t>' + e(x) + '</t></is></c>',
                )
                .join('') +
              '</row>',
          )
          .join('') +
        '</sheetData></worksheet>'),
  )
  file('Class-results.xlsx', zip(files), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}
const sample =
  'On Monday, a group of students measured the temperature in two parts of the school garden. The shaded area was five degrees cooler than the sunny path. They repeated the experiment on Friday and found the same difference. The students suggested planting trees beside the path to give visitors more shade.'
function listening() {
  draft(true)
  microphone(app)
}
function sourceLab() {
  draft(false)
}
let importedScript = ''
function draft(audio) {
  panel(
    audio ? 'Listening studio' : 'Create from a lesson',
    '<div class="formgrid"><label>Grade' +
      gradeSelect() +
      '</label><label>Title<input id="lesson" value="' +
      (audio ? 'Listening comprehension' : 'Reading practice') +
      '"></label></div>' +
      (audio
        ? ''
        : '<div class="formgrid"><label>PDF pages · up to 100<input id="pages" placeholder="1-4, 8"></label><label>PDF OCR<select id="ocrMode"><option value="off">Selectable text only</option><option value="auto">Scan pages without text</option><option value="force">Scan every selected page</option></select></label><label>Local OCR language<select id="ocrLang"><option value="eng">English</option><option value="ara">Arabic</option><option value="eng+ara">English + Arabic</option></select></label><label>PDF, DOCX, TXT, Markdown or image<input id="doc" type="file" accept=".pdf,.txt,.md,.markdown,.docx,.png,.jpg,.jpeg"></label><label>Chapter or page<select id="chapter"><option>All sections</option></select></label></div><button id="cancelDoc" hidden>Cancel import</button><div id="sourcePreviews" class="toolbar" aria-live="polite"></div>') +
      '<label>' +
      (audio ? 'Listening script' : 'Source text') +
      '<textarea id="source" rows="7" maxlength="' +
      (audio ? 4000 : 60000) +
      '">' +
      e(importedScript || sample) +
      '</textarea></label>' +
      (audio ? voiceBox() : '<button id="toListening">Open text in Listening</button>') +
      '<div class="toolbar">' +
      '<label>Rule-based draft<select id="kindDraft"><option>Gap fill</option><option>Vocabulary</option></select></label>' +
      button('offline', 'Draft questions') +
      '<button id="manual">Add question</button></div><p class="muted" role="status" id="statusLab">Rule-based drafts are generated from your source. Review every answer first.' +
      (audio ? ' Speech uses device voices.' : ' Local rules only.') +
      '</p><div id="drafts"></div>' +
      button('use', 'Use reviewed questions'),
  )
  const box = $('drafts')
  $('source').oninput = () => {
    $('statusLab').textContent = 'Script changed. Review or remove any questions based on earlier text.'
  }
  function add(q = { question: '', options: ['', '', '', ''], correct: null }) {
    const el = document.createElement('fieldset')
    el.className = 'card'
    el.citation = {
      source: q.source || 'Teacher',
      type: q.type || 'Choice',
      explanation: q.explanation || '',
    }
    el.innerHTML =
      '<legend>' +
      e(el.citation.source) +
      '</legend><p dir="auto">' +
      e(q.explanation) +
      '</p><label>Question<input maxlength="400"  value="' +
      e(q.question) +
      '"></label>' +
      q.options
        .map(
          (o, i) =>
            '<label class="choice"><input aria-label="Correct ' +
            letters[i] +
            '" type="radio" name="' +
            (el.id || 'x') +
            '" ' +
            (o === q.correct ? 'checked' : '') +
            '>' +
            letters[i] +
            '<input type="text" maxlength="120" value="' +
            e(o) +
            '"></label>',
        )
        .join('') +
      '<button>Remove</button><button class="attach">Add picture</button><div class="draftPic"></div>'
    const group = uid()
    el.querySelectorAll('[type=radio]').forEach((x) => (x.name = group))
    el.querySelector('button').onclick = () => el.remove()
    el.querySelector('.attach').onclick = () =>
      choosePicture(el.image, (p) => {
        el.image = p
        el.querySelector('.draftPic').innerHTML = illustration({ image: p })
      })
    box.append(el)
  }
  if (audio) {
    voices(() => $('source').value)
    if (!importedScript)
      add({
        question: 'Why did the students recommend planting trees?',
        options: ['To measure rainfall', 'To widen the path', 'To provide shade', 'To grow fruit'],
        correct: 'To provide shade',
      })
  } else {
    if (box.insertAdjacentHTML) {
      $('toListening').insertAdjacentHTML(
        'afterend',
        ' <button id="planLesson">Plan this lesson</button> <button id="localAI">Open in Local AI</button><label>Learning objective<input id="objective" maxlength=400></label>',
      )
      $('planLesson').onclick = () => {
        planSeed = { title: $('lesson').value, text: $('source').value, objective: $('objective').value }
        show('Planner')
      }
      $('localAI').onclick = () => {
        aiSource = $('source').value
        show('Local AI')
      }
      for (const q of aiQuestions) add(q)
    }
    $('toListening').onclick = () => {
      if (!$('source').value.trim() || $('source').value.length > 4000)
        return toast('Choose a passage of 1 to 4,000 characters first.')
      importedScript = $('source').value
      show('Listening')
      importedScript = ''
    }
    let job
    const cancel = $('cancelDoc')
    cancel.onclick = () => {
      job?.abort()
      cancel.hidden = true
      $('statusLab').textContent = 'Import cancelled.'
    }
    controller.signal.addEventListener('abort', () => job?.abort())
    $('doc').onchange = async (ev) => {
      job?.abort()
      const current = (job = new AbortController())
      cancel.hidden = false
      try {
        const { ingest } = await import('./teacher/source.js')
        if (!current.signal.aborted) await ingest(ev.target.files[0], current.signal)
      } catch (err) {
        toast(err.message)
      } finally {
        if (current === job) {
          cancel.hidden = true
          ev.target.value = ''
        }
      }
    }
  }
  run('manual', () => add())
  run('offline', async () => {
    const { drafts } = await import('./teacher/quality.js')
    if (box.isConnected === false) return
    const qs = drafts($('source').value, $('source').dataset?.source, $('kindDraft').value || 'Gap fill')
    for (const q of qs) add(q)
  })
  run('use', () => {
    const qs = [...box.children].map((el) => {
      const options = [...el.querySelectorAll('[type=text]')].map((x) => x.value.trim())
      const idx = [...el.querySelectorAll('[type=radio]')].findIndex((r) => r.checked)
      return {
        id: uid(),
        grade,
        question: el.querySelector('input').value.trim(),
        options,
        correct: options[idx],
        image: el.image,
        ...el.citation,
        objective: audio ? 'Listening' : $('objective').value,
        status: 'Approved',
        subject: 'English',
        category: audio ? 'Listening' : 'Reading',
      }
    })
    if (!qs.length || qs.length > 100 || qs.some((q) => !validate(q) || q.options.some((x) => !x)))
      throw Error('Check each question, four unique choices and correct answer.')
    review(qs)
    if (!confirm('I reviewed the generated questions, choices and key for accuracy.')) return
    variants = []
    items = qs
    meta = {
      title: $('lesson').value,
      grade,
      term: 'First Term',
      per: '15',
      model: 'A',
      audio: audio ? $('source').value : '',
    }
    show('Exam Studio')
  })
}
function scanner() {
  if (!choose()) return
  const c = active,
    w = $('work')
  if (c.written) {
    w.innerHTML =
      '<p data-safety>Written responses need teacher marking.</p><button data-view="Classroom">Classroom</button>'
    return
  }
  const pages = pagesFor(c.items.length)
  let pending = [],
    student = ''
  w.innerHTML =
    '<h2>Scan a paper response</h2><p data-safety>Print the matching sheet at A4 size. Check activity code <b>' +
    c.id.slice(0, 8) +
    '</b> on each photo.</p>' +
    (pages > 1
      ? '<label>Sheet page<select id="sheetPage">' +
        Array.from(
          { length: pages },
          (_, i) => '<option value="' + i + '">' + (i + 1) + ' / ' + pages + '</option>',
        ).join('') +
        '</select></label><p data-safety>Reviewed pages can resume in this tab. Discard before changing students.</p><p id="pageProgress" role="status"></p><button hidden id="resumeSet">Resume reviewed pages</button><button id="clearSet">Discard partial set</button>'
      : '') +
    button('blank', 'Download blank sheet') +
    '<label>Take or choose a photo<input type="file" accept="image/png,image/jpeg" multiple id="photo"></label><label>Phone camera<input type="file" accept="image/*" capture="environment" id="camera"></label><button hidden id="skipPhoto">Skip photo</button><p id="guide" role="status"></p><canvas hidden id="scan"></canvas><button hidden id="reset">Reset corners</button><div id="marks"></div>'
  const batch = 'eth.scan.' + c.id
  const identity = [c.items.length, c.model || 'A', c.paperChoices ?? 4].join(':')
  let waiting = false
  function clearBatch() {
    try {
      sessionStorage.removeItem(batch)
    } catch {
      toast('Tab storage unavailable.')
    }
    waiting = false
    $('resumeSet').hidden = true
    pending = []
    student = ''
    $('pageProgress').textContent = ''
  }
  function progress() {
    $('pageProgress').textContent =
      student +
      ' · Confirmed pages ' +
      pending
        .map((x, i) => (x ? i + 1 : null))
        .filter(Boolean)
        .join(', ')
  }
  if (pages > 1) {
    try {
      const raw = sessionStorage.getItem(batch)
      if (raw) {
        waiting = true
        $('resumeSet').hidden = false
        run('resumeSet', () => {
          const saved = JSON.parse(raw)
          if (
            saved.identity !== identity ||
            !validCode(saved.code) ||
            !Array.isArray(saved.rows) ||
            saved.rows.length > pages ||
            !saved.rows.some(Boolean) ||
            saved.rows.filter(Boolean).length >= pages ||
            c.rows.some((r) => r.code.toLowerCase() === saved.code.toLowerCase()) ||
            saved.rows.some(
              (row, i) =>
                row !== null &&
                (!Array.isArray(row) ||
                  row.length !== Math.min(40, c.items.length - 40 * i) ||
                  row.some((a) => !Number.isInteger(a) || a < -1 || a >= (c.paperChoices ?? 4))),
            )
          )
            throw Error('Invalid batch. Discard and rescan.')
          pending = saved.rows
          student = saved.code
          waiting = false
          $('resumeSet').hidden = true
          progress()
        })
      }
    } catch {
      toast('Tab storage unavailable.')
    }
    $('clearSet').onclick = () => {
      if ((student || waiting) && !confirm('Discard the reviewed pages for this code?')) return
      clearBatch()
    }
  }
  run('blank', () => {
    const page = pages > 1 ? +$('sheetPage').value : 0
    sheet(c, page).toBlob((b) =>
      file('Sheet-' + c.id.slice(0, 8) + '-' + (page + 1) + '.png', b, 'image/png'),
    )
  })
  const cv = $('scan'),
    ctx = cv.getContext('2d', { willReadFrequently: true }),
    guide = $('guide'),
    marks = $('marks')
  let points = [],
    img
  function reset() {
    points = []
    ctx.drawImage(img, 0, 0, cv.width, cv.height)
    marks.innerHTML = ''
    guide.textContent = 'Tap the center of the top left black square.'
  }
  const signal = controller.signal
  let queue = [],
    worker,
    serial = 0
  signal.addEventListener('abort', () => {
    worker?.terminate()
    img?.close?.()
  })
  const stopCamera = w.prepend
    ? cameraPreview(w, signal, (file) => {
        queue = [file]
        next()
      })
    : () => {}
  async function next() {
    stopCamera()
    const ticket = ++serial
    worker?.terminate()
    marks.innerHTML = ''
    cv.hidden = true
    img?.close?.()
    img = null
    $('skipPhoto').hidden = queue.length < 2
    $('reset').hidden = true
    const f = queue.shift()
    if (!f) {
      guide.textContent = 'Batch complete.'
      return
    }
    try {
      if (f.size > 16000000 || (f.type && !['image/jpeg', 'image/png'].includes(f.type)))
        throw Error('Choose JPEG or PNG under 16 MB.')
      const bitmap = await createImageBitmap(f, { imageOrientation: 'from-image' })
      if (ticket !== serial || signal.aborted || w.isConnected === false) {
        bitmap.close?.()
        return
      }
      img = bitmap
      const scale = Math.min(1, 2200 / Math.max(img.width, img.height))
      cv.width = img.width * scale
      cv.height = img.height * scale
      cv.hidden = $('reset').hidden = false
      reset()
      if (typeof Worker !== 'undefined') {
        guide.textContent = 'Locating markers…'
        const pixels = ctx.getImageData(0, 0, cv.width, cv.height)
        worker = new Worker(new URL('./teacher/scan-worker.js', import.meta.url), { type: 'module' })
        worker.onmessage = ({ data }) => {
          if (ticket !== serial || signal.aborted || !w.isConnected) return
          worker.terminate()
          if (data.error) {
            guide.textContent = data.error
            return
          }
          points = data.corners
          display(data)
        }
        worker.onerror = () => {
          guide.textContent = 'Automatic alignment unavailable. Tap the four squares.'
        }
        worker.postMessage(
          [pixels, c.id, c.items.length, undefined, c.paperChoices, c.model],
          [pixels.data.buffer],
        )
      }
    } catch (err) {
      guide.textContent = err.message
    }
  }
  $('photo').onchange = $('camera').onchange = async (ev) => {
    queue = Array.from(ev.target.files)
    ev.target.value = ''
    await next()
  }
  $('skipPhoto').onclick = next
  $('reset').onclick = () => {
    worker?.terminate()
    if (img) reset()
  }
  cv.onclick = (ev) => {
    if (points.length >= 4 || !img) return
    worker?.terminate()
    const r = cv.getBoundingClientRect(),
      x = ((ev.clientX - r.left) * cv.width) / r.width,
      y = ((ev.clientY - r.top) * cv.height) / r.height
    points.push({ x, y })
    ctx.fillStyle = '#00b8ac'
    ctx.fillRect(x - 5, y - 5, 10, 10)
    if (points.length < 4) {
      guide.textContent =
        'Tap the ' + ['', 'top right', 'bottom right', 'bottom left'][points.length] + ' square.'
      return
    }
    try {
      if (
        points.some((a, i) => {
          const b = points[(i + 1) % 4],
            d = points[(i + 2) % 4]
          return (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) < 1000
        })
      )
        throw Error('Corner order is incorrect. Reset and tap clockwise.')
      display(
        analyze(
          ctx.getImageData(0, 0, cv.width, cv.height),
          c.id,
          c.items.length,
          points,
          c.paperChoices,
          c.model,
        ),
      )
    } catch (err) {
      guide.textContent = err.message
    }
  }
  function display({ corners, rows, page = 0 }) {
    const map = projection(corners)
    const answers = rows.map(({ answer }, i) => {
      for (const j of answer < 0 ? rows[i].fill.keys() : [answer]) {
        const [x, y] = map(...bubble(i, j))
        ctx.strokeStyle = answer < 0 ? '#ef6735' : '#0bbe82'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(x, y, Math.min(cv.width, cv.height) * 0.017, 0, 7)
        ctx.stroke()
      }
      return answer
    })
    guide.textContent =
      'Sheet ID matched. Check orange rows. Percentages show the fill gap between the top two choices. ' +
      queue.length +
      ' more photos.'
    marks.innerHTML =
      (pages > 1 ? '<h3>Page ' + (page + 1) + ' / ' + pages + ' · Form ' + e(c.model || 'A') + '</h3>' : '') +
      '<label>Student code<input id="paperCode" maxlength="32"></label><div class="review">' +
      answers
        .map(
          (a, i) =>
            '<label class="' +
            (a === -2 ? 'warn' : '') +
            '">Q' +
            (page * 40 + i + 1) +
            ' · ' +
            rows[i].status +
            ' ' +
            rows[i].confidence +
            '%<select>' +
            ['Check', 'Blank', ...letters.slice(0, c.paperChoices ?? 4)]
              .map(
                (v, j) =>
                  '<option value="' +
                  (j - 2) +
                  '" ' +
                  (a === j - 2 ? 'selected' : '') +
                  '>' +
                  v +
                  '</option>',
              )
              .join('') +
            '</select></label>',
        )
        .join('') +
      '</div><label class="choice"><input type="checkbox" id="reviewed">I checked the activity code and all answers.</label>' +
      button('gradePaper', 'Save reviewed result')
    run('gradePaper', async () => {
      const result = [...marks.querySelectorAll('select')].map((x) => +x.value)
      if (result.includes(-2) || !$('reviewed').checked) throw Error('Review all rows and confirm first.')
      const code = $('paperCode').value.trim()
      if (!validCode(code)) throw Error('Enter a valid student code.')
      if (c.rows.some((r) => r.code.toLowerCase() === code.toLowerCase()))
        throw Error('Duplicate student code')
      if (student && code.toLowerCase() !== student.toLowerCase())
        throw Error('Finish the current student first.')
      if (waiting) throw Error('Resume or discard the saved pages first.')
      if (pending[page]) throw Error('This page is already confirmed.')
      const candidate = pending.slice()
      candidate[page] = result
      if (candidate.filter(Boolean).length < pages) {
        pending = candidate
        student = student || code
        progress()
        try {
          sessionStorage.setItem(batch, JSON.stringify({ identity, code: student, rows: pending }))
        } catch {
          toast('Tab storage unavailable.')
        }
        next()
        return
      }
      const combined = candidate.flat()
      await record(c, student || code, combined, 'Paper')
      pending = []
      student = ''
      if (pages > 1) clearBatch()
      const score = scoreRow(c.items, { answers: combined }).score
      next()
      toast('Saved · ' + score + ' / ' + totalMarks(c.items))
    })
  }
}
let gameSeed
export function navigate(v, g) {
  if (g != null) grade = g
  show(v)
}
