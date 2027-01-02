const $ = (id) => document.getElementById(id)
$('code').value = location.hash.slice(1)
let token = sessionStorage.getItem('seat'),
  request,
  timer,
  known,
  deadline,
  last = ''
// Keep this page independent of teacher modules on the private student port.
// Only explicit labels are translated. Student names and answer strings stay intact.
const translations = new Map(
  Object.entries({
    'Classroom Live': 'الفصل المباشر',
    'Join code': 'رمز الانضمام',
    'Nickname · no real names': 'اسم مستعار · لا تستخدم اسمك الحقيقي',
    'Team if enabled': 'الفريق عند تفعيل الفرق',
    Sun: 'الشمس',
    Moon: 'القمر',
    'Join class': 'الانضمام إلى الفصل',
    'Forget session': 'نسيان الجلسة',
    Connected: 'متصل',
    Lobby: 'غرفة الانتظار',
    Question: 'السؤال',
    Review: 'المراجعة',
    Complete: 'النتائج',
    'Wait for your teacher': 'انتظر معلمك',
    'Final scores': 'النتائج النهائية',
    Submitted: 'تم التسليم',
    Answer: 'الإجابة',
    'No active session.': 'لا توجد جلسة نشطة.',
    'Check the code or ask the teacher to open a lobby.':
      'تحقق من الرمز أو اطلب من المعلم فتح غرفة الانتظار.',
    'Choose another nickname.': 'اختر اسمًا مستعارًا آخر.',
    'Pick a team.': 'اختر فريقًا.',
    'Rejoin the lobby.': 'انضم إلى غرفة الانتظار مجددًا.',
    'Answer already recorded, invalid or closed.': 'سبق تسجيل الإجابة أو أنها غير صالحة أو انتهى وقت السؤال.',
    'Local requests only.': 'الطلبات المحلية فقط.',
    'Busy.': 'الخادم مشغول.',
    'Wait a few seconds.': 'انتظر بضع ثوانٍ.',
    'Request too large.': 'الطلب كبير جدًا.',
    'Invalid request.': 'الطلب غير صالح.',
    'Disconnected. Trying again…': 'انقطع الاتصال. جارٍ إعادة المحاولة…',
    'Disconnected. Check your network.': 'انقطع الاتصال. تحقق من الشبكة.',
  }),
)
let ar = sessionStorage.getItem('language') === 'ar'
const label = (key) => (ar ? (translations.get(key) ?? key) : key)
let statusKey = ''
function status(key) {
  statusKey = key
  const seconds =
    deadline == null
      ? ''
      : ' · ' + Math.max(0, Math.ceil((deadline - performance.now()) / 1000)) + (ar ? ' ث' : ' s')
  $('status').textContent = ['Lobby', 'Question', 'Review', 'Complete'].includes(key)
    ? label('Connected') + ' · ' + label(key) + seconds
    : label(key)
}
function localize() {
  document.documentElement.lang = ar ? 'ar' : 'en'
  document.documentElement.dir = ar ? 'rtl' : 'ltr'
  document.title = label('Classroom Live')
  $('language').textContent = ar ? 'English' : 'العربية'
  $('language').lang = ar ? 'en' : 'ar'
  for (const el of document.querySelectorAll('[data-label]')) el.textContent = label(el.dataset.label)
  status(statusKey)
}
$('language').onclick = () => {
  ar = !ar
  sessionStorage.setItem('language', ar ? 'ar' : 'en')
  localize()
}
localize()
const node = (tag, text, key) => {
  const el = document.createElement(tag)
  el.dir = 'auto'
  if (key) {
    const prefix = document.createElement('span')
    prefix.dataset.label = key
    prefix.textContent = label(key)
    el.append(prefix)
  }
  if (text) el.append(text)
  $('game').append(el)
  return el
}
// A failed read is safe to retry. Never replay an answer or join over another transport.
let socket,
  retryAfter = 0
async function socketWatch(signal) {
  const ws = (socket ??= new WebSocket(
    (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/watch',
  ))
  return new Promise((resolve, reject) => {
    const clear = () => {
      signal.removeEventListener('abort', cancel)
      ws.onmessage = ws.onerror = ws.onclose = ws.onopen = null
    }
    const cancel = () => {
      clear()
      if (socket === ws) socket = null
      ws.close()
      reject(Error('Watch closed'))
    }
    signal.addEventListener('abort', cancel, { once: true })
    const send = () => ws.send(JSON.stringify({ action: 'watch', token, known }))
    ws.onerror = ws.onclose = cancel
    ws.onmessage = (event) => {
      try {
        const value = JSON.parse(event.data)
        if (!value?.unchanged && value?.token !== token) throw Error()
        clear()
        resolve(value)
      } catch {
        cancel()
      }
    }
    if (signal.aborted || ws.readyState >= 2) cancel()
    else if (ws.readyState === 1) send()
    else ws.onopen = send
  })
}
async function read(action, args, current) {
  if (action === 'watch' && Date.now() > retryAfter && typeof WebSocket === 'function') {
    try {
      return {
        status: 200,
        value: await socketWatch(AbortSignal.any([current.signal, AbortSignal.timeout(4700)])),
      }
    } catch {
      current.signal.throwIfAborted()
      retryAfter = Date.now() + 30000
    }
  }
  const response = await fetch('/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, token, known, ...args }),
    signal: AbortSignal.any([AbortSignal.timeout(6000), current.signal]),
  })
  return { status: response.status, value: await response.json() }
}

async function send(action = 'state', args = {}) {
  if (request && (action !== 'answer' || request.submitting)) return
  request?.abort()
  clearTimeout(timer)
  const current = (request = new AbortController())
  current.submitting = action === 'answer'
  let delay = 1500
  try {
    const res = await read(action, args, current)
    const s = res.value
    if (current !== request) return
    if (s.unchanged) {
      delay = 80
      if (deadline) deadline = performance.now() + 1000 * s.remaining
      return
    }
    if (s.error) {
      if (s.error !== 'Waiting for teacher recovery.' && token && res.status === 400 && action !== 'answer') {
        token = known = deadline = null
        sessionStorage.removeItem('seat')
        $('join').hidden = false
        $('game').replaceChildren()
        $('game').hidden = $('leave').hidden = true
        last = ''
      }
      status(s.error)
      return
    }
    delay = 80
    known = s.revision
    deadline = s.phase === 'Question' ? performance.now() + s.remaining * 1000 : null
    token = s.token
    sessionStorage.setItem('seat', token)
    $('game').hidden = $('leave').hidden = false
    $('join').hidden = true
    status(s.phase)
    const signature = JSON.stringify([s.phase, s.round, s.selected])
    if (signature === last) return
    last = signature
    $('game').replaceChildren()
    if (s.question) node('h2', s.question)
    else node('h2', '', s.phase === 'Lobby' ? 'Wait for your teacher' : 'Final scores')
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
    } else if (s.phase === 'Question') node('p', ' · ' + s.options[s.selected], 'Submitted')
    if (s.phase === 'Review') node('p', ' · ' + s.correct + ' ' + s.explanation, 'Answer')
    s.teamScores?.forEach((t) => {
      const [team, score] = t.split(' · ')
      node('h3', ' · ' + score, team)
    })
    s.scores?.forEach((r) => node('p', r.nickname + ' · ' + r.score))
  } catch {
    if (current !== request) return
    deadline = null
    known = null
    status('Disconnected. ' + (token ? 'Trying again…' : 'Check your network.'))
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
  if (deadline && statusKey === 'Question') status('Question')
}, 250)
$('handin').onclick = async () => {
  try {
    const file = $('responseFile').files[0]
    if (!file || file.size > 125000) throw Error()
    const result = await fetch('/handin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'handin',
        pin: $('pin').value.trim(),
        response: JSON.parse(await file.text()),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!result.ok || !(await result.json()).received) throw Error()
    $('sent').textContent = 'Received · تم الاستلام'
  } catch {
    $('sent').textContent = 'Check code, file or previous submission · تحقق من الرمز والملف والتسليم السابق'
  }
}
