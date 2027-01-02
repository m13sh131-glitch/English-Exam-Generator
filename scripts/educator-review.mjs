// Local review packets have no answer key. Decisions are evidence for the
// owner to verify independently. This tool never changes bank or approval data.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { bank } from '../shared/content.js'
import { signature, escape as e } from '../engine.js'
import { imageURL } from '../shared/media.js'
import { classify } from '../shared/assessment.js'
import { safeJSON } from '../shared/vault.js'

const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const flags = new Set(
  JSON.parse(readFileSync(new URL('../docs/evidence/beta.4/original-flags.json', import.meta.url))).map(
    (v) => v.id,
  ),
)
const byToken = new Map()
const seen = new Set()
for (const q of [...bank].sort((a, b) => a.grade - b.grade)) {
  const sig = signature(q)
  const candidate = !q.image && !/template/i.test(q.source) && !seen.has(sig)
  if (candidate) seen.add(sig)
  const reading = q.category === 'Reading' && q.source === 'Legacy template practice'
  if (!candidate && !flags.has(q.id) && q.category !== 'Spelling' && !reading) continue
  const picture = q.image ? imageURL(q.image) : ''
  const skill = classify(q).skill
  const token = hash([q, picture, skill])
  const options = [...q.options].sort((a, b) => hash([token, a]).localeCompare(hash([token, b])))
  if (byToken.has(token)) throw Error('Duplicate review record')
  byToken.set(token, { q, candidate, picture, options, skill })
}
export function packet(grade) {
  return [...byToken]
    .filter(([, row]) => row.q.grade === grade)
    .map(([token, { q, options, picture, skill }]) => ({
      token,
      grade,
      question: q.question,
      options: [...options],
      picture,
      skill,
    }))
}
const bounded = (s, n = 600) =>
  typeof s === 'string' && s.trim().length > 0 && s.length <= n && !/[\u0000-\u001f]/u.test(s)
const format = 'eth-educator-review/1'
export function reconcile(files) {
  const votes = new Map()
  for (const file of files) {
    if (
      file?.format !== format ||
      !/^[A-Z0-9_-]{2,32}$/i.test(String(file.reviewer)) ||
      !bounded(file.reviewer, 32) ||
      !Array.isArray(file.decisions) ||
      !file.decisions.length ||
      file.decisions.length > byToken.size
    )
      throw Error('Check format, reviewer code and decisions.')
    const reviewer = file.reviewer.toUpperCase()
    for (const decision of file.decisions) {
      const { token, verdict, answer, reason, evidence, curriculum } = decision ?? {}
      const row = byToken.get(token)
      if (!row) throw Error('Outdated or unknown question. Generate a fresh packet.')
      if (
        !['support', 'revise', 'reject'].includes(verdict) ||
        !bounded(reason) ||
        !bounded(evidence) ||
        !(row.options.includes(answer) || (answer === null && verdict !== 'support'))
      )
        throw Error('Missing or invalid decision, answer, reason or evidence.')
      if (
        curriculum != null &&
        !(
          bounded(curriculum.edition, 160) &&
          bounded(curriculum.page, 32) &&
          bounded(curriculum.objective, 240)
        )
      )
        throw Error('Provide the edition, page and objective together.')
      const list = votes.get(token) ?? []
      if (list.some((v) => v.reviewer === reviewer)) throw Error('Duplicate reviewer for this question.')
      list.push({
        reviewer,
        verdict,
        answer,
        reason,
        evidence,
        citation:
          curriculum == null
            ? null
            : {
                edition: curriculum.edition,
                page: curriculum.page,
                objective: curriculum.objective,
              },
      })
      votes.set(token, list)
    }
  }
  const decisions = [...votes].map(([token, list]) => {
    const { q, candidate } = byToken.get(token)
    const disputed = list.some((v) => v.verdict !== list[0].verdict || v.answer !== list[0].answer)
    const outcome = disputed
      ? 'Disputed'
      : list.length < 2
        ? 'Second review required'
        : list[0].verdict !== 'support'
          ? 'Editorial action required'
          : list[0].answer !== q.correct
            ? 'Check key'
            : 'Owner verification required'
    return {
      token,
      id: q.id,
      grade: q.grade,
      candidate,
      corrected: flags.has(q.id),
      spelling: q.category === 'Spelling',
      readingDrill: q.category === 'Reading' && q.source === 'Legacy template practice',
      proposedKey: q.correct,
      source: q.source,
      outcome,
      curriculum: 'Unverified',
      responses: list,
    }
  })
  return { eligible: byToken.size, unseen: byToken.size - decisions.length, decisions }
}

function html(rows) {
  // Only static trusted markup and escaped content. No network, external script,
  // official alignment, personal data or locally stored answer drafts.
  const sheet = rows
    .map(
      ({ token, question, picture, skill, options }, i) => `
  <fieldset data-token="${token}"><legend>Item ${i + 1} · ${e(skill)}</legend>
  <h2>${e(question)}</h2>
  ${picture ? '<img width="108" src="' + e(picture) + '" alt="Refer to the supplied illustration">' : ''}
  ${options.map((option, j) => '<label><input type="radio" name="choice' + i + '" value="' + j + '"> ' + e(option) + '</label>').join('')}
  <label><input type="radio" name="choice${i}" value="-1"> No single answer</label>
  <label>Decision <select><option value="">Skip for now</option><option value="support">Support</option><option value="revise">Revise</option><option value="reject">Reject</option></select></label>
  <label>Explain the key or concern <input name="reason" maxlength="600"></label>
  <label>Evidence or source <input name="evidence" maxlength="600"></label>
  <details><summary>Optional curriculum reference</summary>
  <label>Edition <input name="edition" maxlength="160"></label>
  <label>Page <input name="page" maxlength="32"></label>
  <label>Objective <input name="objective" maxlength="240"></label></details></fieldset>`,
    )
    .join('')
  const page = `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-REVIEW_HASH'; form-action 'none'; base-uri 'none'">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Grade ${rows[0].grade} · Independent review</title>
  <style>body{font:18px/1.5 system-ui;margin:auto;max-width:44rem;color:#163147;background:#f3f6f8;padding:1rem}fieldset{min-width:0;margin:2rem 0;background:white;border:1px solid #87a6b9;border-radius:.6rem;padding:1.2rem}legend{font-weight:bold}label{display:block;margin:.7rem 0}input,select,button{font:inherit;padding:.3rem}input:not([type]){display:block;width:95%}button{background:#005551;color:white;border:0;border-radius:.4rem;padding:.7rem 1.2rem}h2{font-size:1.24rem}footer{position:sticky;bottom:0;background:#f3f6f8;padding:.7rem 0}output{display:block}</style>
  <h1>Grade ${rows[0].grade} · Independent review</h1>
  <p>Choose the best answer before looking at any key. Check grammar, other possible answers, distractors, age, skill, difficulty, rights and source. Use a private reviewer code. Leave uncertain decisions on Skip. Export before closing. This file does not save your work automatically.</p>
  <label>Reviewer code <input id="reviewer" maxlength="32" required pattern="[A-Za-z0-9_\\-]{2,32}"></label>
  ${sheet}<footer><button id="save">Save review file</button><output role="status"></output></footer>
  <script>
  document.getElementById('save').onclick=()=>{
    const code=document.getElementById('reviewer'), status=document.querySelector('output')
    if(!code.reportValidity())return
    const decisions=[]
    for(const field of document.querySelectorAll('fieldset')){
      const verdict=field.querySelector('select').value
      if(!verdict)continue
      const selected=field.querySelector(':checked[type=radio]')
      const value=k=>field.querySelector('[name='+k+']').value.trim()
      const reason=value('reason'),evidence=value('evidence')
      const edition=value('edition'),page=value('page'),objective=value('objective')
      const citation=edition||page||objective
      if(!selected||(!reason||!evidence)||(selected.value==='-1'&&verdict==='support')||(citation&&!(edition&&page&&objective))){
        field.scrollIntoView({block:'center'})
        status.textContent='Complete the answer, decision, explanation, evidence and any optional citation for '+field.querySelector('legend').textContent
        return
      }
      const answer=selected.value==='-1'?null:selected.parentElement.textContent.slice(1)
      decisions.push({token:field.dataset.token,answer,verdict,reason,evidence,curriculum:citation?{edition,page,objective}:null})
    }
    if(!decisions.length){status.textContent='Choose at least one decision.';return}
    const data=JSON.stringify({format:'${format}',reviewer:code.value,decisions})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
    link.download='grade-${rows[0].grade}-review.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    status.textContent=decisions.length+' decisions prepared. Verify the downloaded file.'
  }
  </script></html>`
  const code = page.slice(page.indexOf('<script>') + 8, page.indexOf('</script>'))
  return page.replace('REVIEW_HASH', createHash('sha256').update(code).digest('base64'))
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2)
  if (!args.length) {
    mkdirSync('artifacts/reviews', { recursive: true })
    for (let grade = 1; grade <= 12; grade++) {
      const rows = packet(grade)
      for (let i = 0; i < rows.length; i += 30) {
        writeFileSync(
          'artifacts/reviews/grade-' + grade + '-part-' + (i / 30 + 1) + '.html',
          html(rows.slice(i, i + 30)),
        )
      }
    }
    console.log(byToken.size, 'blind items prepared in artifacts/reviews')
  } else {
    if (args.length > 400) throw Error('Use at most 400 files per run.')
    let size = 0
    const files = args.map((path) => {
      size += statSync(path).size
      if (size > 12000000) throw Error('Review input exceeds 12 MB.')
      return safeJSON(readFileSync(path, 'utf8'))
    })
    console.log(JSON.stringify(reconcile(files), null, 2))
  }
}
