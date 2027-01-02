import { result, weight } from '../shared/assessment.js'
import { escape as e, normalize, validate } from '../engine.js'
import { download } from '../shared/storage.js'
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
const pct = (v) => Math.round(100 * v) + '%'
function correlation(x, y) {
  if (x.length < 10) return null
  const mx = mean(x),
    my = mean(y)
  let xx = 0,
    yy = 0,
    xy = 0
  for (let i = 0; i < x.length; i++) {
    const a = x[i] - mx,
      b = y[i] - my
    xx += a * a
    yy += b * b
    xy += a * b
  }
  return xx && yy ? xy / Math.sqrt(xx * yy) : null
}
export function summary(c) {
  const n = c.items.length
  if (!n || !c.rows.length) return null
  const totals = c.rows.map((r) => result(c.items, r))
  const hits = totals.map((t) => t.points.map((v, i) => v / weight(c.items[i])))
  const scores = totals.map((t) => t.fraction),
    sorted = [...scores].sort((a, b) => a - b)
  const average = mean(scores),
    mid = Math.floor(scores.length / 2)
  const skills = new Map()
  const questions = c.items.map((q, i) => {
    const skill = q.skill || q.category || 'Other',
      xs = hits.map((r) => r[i])
    if (!skills.has(skill)) skills.set(skill, [])
    skills.get(skill).push(i)
    const counts = Array(q.options.length + 1).fill(0)
    for (const r of c.rows) counts[r.answers[i] < 0 ? q.options.length : r.answers[i]]++
    return {
      skill,
      counts,
      correct: mean(xs),
      r: correlation(
        xs,
        totals.map((t) => t.score - t.points[i]),
      ),
    }
  })
  return {
    average,
    scores,
    median: (sorted[mid] + sorted[sorted.length - 1 - mid]) / 2,
    deviation: Math.sqrt(mean(scores.map((x) => (x - average) ** 2))),
    skills,
    hits,
    questions,
  }
}
export function csv(rows) {
  return rows
    .map((r) =>
      r
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^\s*[=+@-]/, (a) => "'" + a)
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n')
}
export function attendance(c) {
  const enrolled = new Set((c.roster || []).map((code) => code.toLowerCase()))
  const received = new Set(c.rows.map((r) => r.code.toLowerCase()))
  const missing = (c.roster || []).filter((code) => !received.has(code.toLowerCase()))
  const extra = c.rows.filter((r) => !enrolled.has(r.code.toLowerCase())).map((r) => r.code)
  return { missing, extra, present: enrolled.size - missing.length }
}

export function rosterReport(c) {
  if (!c.roster?.length) return ''
  const { missing, extra, present } = attendance(c)
  return (
    '<section class="card"><h3>Roster · ' +
    present +
    ' / ' +
    c.roster.length +
    ' submitted</h3><p>Missing · ' +
    e(missing.join(', ') || 'None') +
    '</p><p>Other codes · ' +
    e(extra.join(', ') || 'None') +
    '</p></section>'
  )
}

export function revision(missed, used, pool) {
  const seen = new Set(used.map((q) => normalize(q.question)))
  const selected = []
  for (const q of missed) {
    const chosen = pool.find(
      (x) =>
        x.grade === q.grade &&
        (x.skill || x.category) === (q.skill || q.category) &&
        (x.skill || x.category) &&
        !seen.has(normalize(x.question)) &&
        validate(x),
    )
    if (chosen) {
      seen.add(normalize(chosen.question))
      selected.push({
        ...structuredClone(chosen),
        status: chosen.status === 'Approved' ? 'Approved' : 'Pending',
      })
    }
  }
  return selected
}
export function insights(root, classes, c, practice) {
  const s = summary(c),
    n = c.rows.length
  const el = document.createElement('section')
  root.prepend(el)
  el.innerHTML = `<div class="grid"><div class="card">Median<strong class="stat">${pct(s.median)}</strong></div><div class="card">Population SD<strong class="stat">${(s.deviation * 100).toFixed(1)} pp</strong></div><div class="card">Submissions<strong class="stat">${n}</strong></div></div>
 <h2 class="section">Score distribution</h2><div class="grid">${[0, 1, 2, 3]
   .map((i) => {
     const k = s.scores.filter((x) => Math.min(3, Math.floor(x * 4)) === i).length
     return (
       '<div>' +
       ['Below 25%', '25 to <50%', '50 to <75%', '75–100%'][i] +
       ' · ' +
       k +
       '<progress aria-label="Band ' +
       (i + 1) +
       '" value="' +
       k +
       '" max="' +
       n +
       '"></progress></div>'
     )
   })
   .join('')}</div>
 <div class="toolbar no-print"><label>Report for<select id="learner"><option value="">Whole class</option>${c.rows.map((r, i) => '<option value="' + i + '">' + e(r.code) + '</option>').join('')}</select></label><button id="csv">Scores CSV</button><button id="printReport">Print report / PDF</button></div><div id="reportBody"></div>
 <details class="no-print"><summary>Distractors and item discrimination</summary><p>Counts show each choice and blanks. The correlation compares each item with the remaining score. It is hidden for fewer than 10 responses or zero variance. Interpret small samples cautiously.</p>${s.questions.map(({ counts, r }, i) => '<p>Q' + (i + 1) + ' · ' + counts.map((v, j) => (j === counts.length - 1 ? 'Blank' : 'ABCDE'[j]) + ' ' + v).join(' · ') + ' · r ' + (r == null ? '—' : r.toFixed(2)) + '</p>').join('')}</details>`
  const $ = (id) => el.querySelector('#' + id)
  if (c.written) el.querySelector('details.no-print').remove()
  // History only needs scores. Skip per-item correlation and distractor
  // analysis for every other activity.
  const history = classes.map((a) => {
    const scores = a.rows.map((r) => result(a.items, r).fraction)
    return [a, scores.length ? { scores, average: mean(scores) } : null]
  })
  function report() {
    const v = $('learner').value,
      learner = v === '' ? null : c.rows[+v],
      hits = learner ? [s.hits[+v]] : s.hits
    const weak = []
    const tiles = [...s.skills].map(([name, indices]) => {
      const value = mean(hits.map((row) => mean(indices.map((i) => row[i]))))
      if (value < 0.8) weak.push(name)
      return (
        '<div class="card" style="border-top:5px solid ' +
        (value < 0.8 ? '#de922c' : '#178369') +
        '">' +
        e(name) +
        '<strong class="stat">' +
        pct(value) +
        '</strong>' +
        indices.length +
        ' items</div>'
      )
    })
    const missed =
      c.paperChoices || c.written ? [] : c.items.filter((_, i) => mean(hits.map((h) => h[i])) < 0.8)
    $('reportBody').innerHTML =
      `<div id="reportPrint">${learner ? '' : rosterReport(c)}<h2>${e(c.title)} · ${learner ? e(learner.code) + ' · ' + pct(s.scores[+v]) : 'Class · ' + pct(s.average)}</h2><div class="grid">${tiles.join('')}</div><p>${weak.length ? 'Review ' + weak.map(e).join(', ') + '. Model one example, retry missed items and explain the answers.' : 'All recorded skills reached 80%.'} The 80% practice threshold is a teaching aid. Check item counts and context.</p>
 <h3>Activity history · newest first</h3><p>Compare only related activities. Matching uses the same student code.</p>${history
   .map(([a, t]) => {
     const j = learner ? a.rows.findIndex((r) => r.code.toLowerCase() === learner.code.toLowerCase()) : 0
     return (
       '<p>' +
       e(a.title) +
       ' · ' +
       e(a.model || '—') +
       ' · ' +
       (a.created ? e(a.created.slice(0, 10)) + ' · ' : '') +
       (!t || j < 0 ? 'No response' : pct(learner ? t.scores[j] : t.average)) +
       '</p>'
     )
   })
   .join(
     '',
   )}</div>${missed.length ? '<button id="practice" class="primary no-print">Build revision paper · ' + missed.length + ' items</button><button id="freshPractice" class="no-print">New questions for these skills</button><p id="practiceState" role="status"></p>' : ''}`
    if (missed.length)
      $('freshPractice').onclick = async () => {
        const state = $('practiceState')
        const { bank } = await import('../shared/content.js')
        if (!state.isConnected) return
        const approved = classes
          .filter((a) => !a.audio && !a.written && !a.paperChoices)
          .flatMap((a) => a.items.filter((q) => q.status === 'Approved'))
        const draft = revision(missed, c.items, [...approved, ...bank])
        state.textContent = draft.length
          ? 'Review all pending drafts before use.'
          : 'No fresh matches for this grade and skill.'
        if (draft.length && confirm(state.textContent + ' (' + draft.length + '/' + missed.length + ')'))
          practice(draft, true)
      }
    if (missed.length) $('practice').onclick = () => practice(structuredClone(missed))
  }
  $('learner').onchange = report
  report()
  $('printReport').onclick = () => {
    document.body.classList.add('printingReport')
    try {
      window.print()
    } finally {
      document.body.classList.remove('printingReport')
    }
  }
  $('csv').onclick = () =>
    download(
      'Class-results.csv',
      csv([
        ['Code', 'Percent', 'Score', 'Maximum', ...c.items.map((_, i) => 'Q' + (i + 1))],
        ...c.rows.map((r, i) => [
          r.code,
          pct(s.scores[i]),
          result(c.items, r).score,
          result(c.items, r).max,
          ...(c.written ? r.credit : r.answers.map((a) => 'ABCDE'[a] || 'Blank')),
        ]),
      ]),
      'text/csv',
    )
}
