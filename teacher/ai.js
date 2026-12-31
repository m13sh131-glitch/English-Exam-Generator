import { safeJSON } from '../shared/vault.js'
import { review, validText } from '../shared/packages.js'
export function parseDraft(body, questions) {
  const result = safeJSON(body)
  if (!questions) {
    if (!validText(result?.text, 10000)) throw Error('Invalid text response.')
    return result.text
  }
  if (!Array.isArray(result?.items) || result.items.length > 4) throw Error('Expected up to four questions.')
  return review(
    result.items.map(({ question, options, correct, explanation }) => {
      if (!validText(explanation, 400)) throw Error('Missing or long explanation.')
      return { question, options, correct, explanation, source: 'Local model draft', type: 'Choice' }
    }),
  )
}
export function vocabularyDraft(body) {
  const { pairs } = safeJSON(body)
  if (
    !Array.isArray(pairs) ||
    pairs.length < 4 ||
    pairs.length > 12 ||
    pairs.some((p) => !validText(p?.clue, 400) || !validText(p?.word, 140))
  )
    throw Error('Expected 4–12 short vocabulary pairs.')
  const words = pairs.map((p) => p.word.trim())
  if (new Set(words.map((w) => w.toLowerCase())).size !== words.length) throw Error('Repeated vocabulary.')
  const items = pairs.map(({ clue }, i) => {
    const options = Array.from({ length: 4 }, (_, j) => words[(i + j) % words.length])
    const first = options.shift()
    options.splice(i % 4, 0, first)
    return { question: clue.trim(), correct: first, options }
  })
  return review(items)
}
export function assistant(root, context, signal, reviewDrafts, reviewGame) {
  root.innerHTML = `<section class="panel"><h2>Local AI settings</h2><p>Optional · Install Ollama with cloud features disabled and a licensed local completion model. Start <code>npm run ai</code> and use <code>http://127.0.0.1:8137</code>. Model discovery contacts only this computer. No automatic downloads.</p>
 <div class="toolbar"><button id="detect">Test connection</button><button data-view="Source Lab">Use local rules</button></div>
 <div class="formgrid"><label>Installed model<select id="models"></select></label><label>Task<select id="intent"></select></label></div>
 <label>Selected passage · up to 4,000 characters<textarea id="context" rows=8 maxlength=4000 dir="auto"></textarea></label>
 <p class="warn">Keep names and private records out of prompts. Check every draft for errors and bias.</p>
 <button class="primary" id="generateAI" disabled>Send to local model</button> <button id="cancelAI" disabled>Cancel</button>
 <p role="status" id="response"></p><label>Unverified draft<textarea id="output" readonly rows=9 dir="auto"></textarea></label>
 <button id="inspect" hidden>Review in Source Lab</button></section>`
  const $ = (id) => root.querySelector('#' + id)
  $('context').value = context.slice(0, 4000)
  let job
  $('cancelAI').onclick = () => job?.abort()
  async function run(discover) {
    const status = $('response')
    job = new AbortController()
    $('cancelAI').disabled = false
    $('detect').disabled = $('generateAI').disabled = true
    $('inspect').hidden = true
    $('output').value = ''
    status.textContent = discover ? 'Checking local engine…' : 'Waiting for local model…'
    try {
      if (location.origin !== 'http://127.0.0.1:8137')
        throw Error('Use the loopback teacher server to connect.')
      const task = $('intent').value,
        passage = $('context').value
      const res = await fetch('/inference', {
        method: 'POST',
        signal: AbortSignal.any([job.signal, signal, AbortSignal.timeout(discover ? 7000 : 92000)]),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discover ? { action: 'models' } : { task, model: $('models').value, passage }),
      })
      if (!res.ok)
        throw Error(
          res.status === 422
            ? 'Select a local completion model.'
            : 'Engine unavailable. Check npm run ai and Ollama, or use Source Lab.',
        )
      if (discover) {
        const { models, tasks } = await res.json()
        for (const [k, list] of [
          ['models', models],
          ['intent', tasks],
        ])
          $(k).replaceChildren(...list.map((v) => new Option(v, v)))
        status.textContent = models.length ? 'Local engine connected.' : 'No installed local models found.'
        return
      }
      let pending = '',
        answer = '',
        done = false
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      for (;;) {
        const part = await reader.read()
        pending += (part.value || '') + (part.done ? '\n' : '')
        if (pending.length > 128000) throw Error('Output too large.')
        const lines = pending.split('\n')
        pending = lines.pop()
        for (const line of lines.filter(Boolean)) {
          const row = safeJSON(line)
          if (typeof row.response !== 'string' || done || row.done_reason === 'length')
            throw Error('Unexpected model stream.')
          answer += row.response
          done = row.done === true
          if (answer.length > 20000) throw Error('Output too large.')
        }
        status.textContent = 'Received ' + answer.length + ' characters…'
        if (part.done) break
      }
      if (!done) throw Error('Incomplete model response.')
      const draft = task === 'Vocabulary' ? vocabularyDraft(answer) : parseDraft(answer, task === 'Questions')
      $('output').value = Array.isArray(draft) ? JSON.stringify(draft, null, 2) : draft
      $('inspect').hidden = !Array.isArray(draft)
      $('inspect').textContent = task === 'Vocabulary' ? 'Review in Game Creator' : 'Review in Source Lab'
      $('inspect').onclick = () => (task === 'Vocabulary' ? reviewGame(draft) : reviewDrafts(passage, draft))
      status.textContent = 'Draft ready for teacher review.'
    } catch (err) {
      job.abort()
      status.textContent = err.name === 'AbortError' ? 'Cancelled.' : err.message
    } finally {
      if (!signal.aborted) {
        $('cancelAI').disabled = true
        $('detect').disabled = false
        $('generateAI').disabled = !$('models').value
      }
    }
  }
  $('detect').onclick = () => run(true)
  $('generateAI').onclick = () => run(false)
}
