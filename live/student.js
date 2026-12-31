const $ = (id) => document.getElementById(id)
$('code').value = location.hash.slice(1)
let token = sessionStorage.getItem('seat'),
  busy = false,
  last = ''
const node = (tag, text) => {
  const el = document.createElement(tag)
  el.textContent = text
  $('game').append(el)
  return el
}
async function send(action = 'state', args = {}) {
  if (busy) return
  busy = true
  try {
    const res = await fetch('/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, token, ...args }),
      signal: AbortSignal.timeout(4500),
    })
    const s = await res.json()
    if (s.error) {
      $('status').textContent = s.error
      return
    }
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
    $('status').textContent = 'Disconnected. ' + (token ? 'Trying again…' : 'Check your network.')
  } finally {
    busy = false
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
  if (token) send()
}, 1800)
