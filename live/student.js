const $ = (id) => document.getElementById(id)
$('code').value = location.hash.slice(1)
let token = sessionStorage.getItem('seat'),
  request,
  timer,
  known,
  deadline,
  last = ''
const node = (tag, text) => {
  const el = document.createElement(tag)
  el.textContent = text
  $('game').append(el)
  return el
}
async function send(action = 'state', args = {}) {
  if (request && (action !== 'answer' || request.submitting)) return
  request?.abort()
  clearTimeout(timer)
  const current = (request = new AbortController())
  current.submitting = action === 'answer'
  let delay = 1500
  try {
    const res = await fetch('/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, token, known, ...args }),
      signal: AbortSignal.any([AbortSignal.timeout(6000), current.signal]),
    })
    const s = await res.json()
    if (current !== request) return
    if (s.unchanged) {
      delay = 80
      if (deadline) deadline = performance.now() + 1000 * s.remaining
      return
    }
    if (s.error) {
      if (token && res.status === 400 && action !== 'answer') {
        token = known = deadline = null
        sessionStorage.removeItem('seat')
        $('join').hidden = false
        $('game').replaceChildren()
        $('game').hidden = $('leave').hidden = true
        last = ''
      }
      $('status').textContent = s.error
      return
    }
    delay = 80
    known = s.revision
    deadline = s.phase === 'Question' ? performance.now() + s.remaining * 1000 : null
    token = s.token
    sessionStorage.setItem('seat', token)
    $('game').hidden = $('leave').hidden = false
    $('join').hidden = true
    $('status').textContent =
      'Connected · ' + s.phase + (s.phase === 'Question' ? ' · ' + s.remaining + ' s' : '')
    const signature = JSON.stringify([s.phase, s.round, s.selected])
    if (signature === last) return
    last = signature
    $('game').replaceChildren()
    node('h2', s.question || (s.phase === 'Lobby' ? 'Wait for your teacher' : 'Final scores'))
    if (s.image) {
      const im = node('img', '')
      im.src = s.image
      im.alt = s.alt
      im.width = 180
    }
    if (s.phase === 'Question' && s.selected == null) {
      s.options.forEach((o, choice) => {
        node('button', o).onclick = () => send('answer', { choice, round: s.round })
      })
    } else if (s.phase === 'Question') node('p', 'Submitted · ' + s.options[s.selected])
    if (s.phase === 'Review') node('p', 'Answer · ' + s.correct + ' ' + s.explanation)
    s.teamScores?.forEach((t) => node('h3', t))
    s.scores?.forEach((r) => node('p', r.nickname + ' · ' + r.score))
  } catch {
    if (current !== request) return
    deadline = null
    known = null
    $('status').textContent = 'Disconnected. ' + (token ? 'Trying again…' : 'Check your network.')
  } finally {
    if (current === request) {
      request = null
      if (token) timer = setTimeout(() => send(known ? 'watch' : 'state'), delay)
    }
  }
}
$('connect').onclick = () =>
  send('join', { code: $('code').value, nickname: $('nickname').value.trim(), team: $('team').value })
$('leave').hidden = !token
$('leave').onclick = () => {
  sessionStorage.removeItem('seat')
  location.reload()
}
if (token) send()
setInterval(() => {
  if (deadline)
    $('status').textContent =
      'Connected · Question · ' + Math.max(0, Math.ceil((deadline - performance.now()) / 1000)) + ' s'
}, 250)
