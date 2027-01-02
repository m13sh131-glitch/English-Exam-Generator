import { navigation, toolbar, libraryScreen, gradeName } from './shell.js'
import { counts } from '../assets/shelves.js'
const $ = (id) => document.getElementById(id)
// Resolve incomplete legacy writes before any controller reads a profile.
let pendingRecovery = false
try {
  pendingRecovery = !!localStorage.getItem('eth.restore.pending')
} catch {}
if (pendingRecovery) {
  try {
    await (await import('../shared/vault.js')).recoverInterrupted()
    $('toast').textContent = 'Interrupted restore checked. Verify your saved work.'
    $('toast').style.display = 'block'
    setTimeout(() => ($('toast').style.display = 'none'), 8000)
  } catch (error) {
    $('app').textContent = 'Recovery paused. Keep your browser data. ' + error.message
    throw error
  }
}
const route = new URLSearchParams(location.search)
const pupil = route.has('student')
document.body.classList.toggle('pupil', pupil)
if (pupil) document.querySelector('link[rel=manifest]').href = 'student.webmanifest'
$('tools').innerHTML = toolbar() + '<button id="teacherLanguage" lang="ar">العربية</button>'
// The student view hides the teacher header. Keep its language preference separate.
if (pupil) $('app').before($('teacherLanguage'))
const languageKey = pupil ? 'eth.studentLanguage' : 'eth.language'
let arabicUI = false
let labels
async function setLanguage(enabled) {
  const toggle = $('teacherLanguage')
  toggle.disabled = true
  try {
    labels ??= await import('./arabic.js')
    arabicUI = enabled
    labels.language(enabled)
    toggle.lang = enabled ? 'en' : 'ar'
    toggle.textContent = enabled ? 'English' : 'العربية'
    try {
      localStorage.setItem(languageKey, enabled ? 'ar' : 'en')
    } catch {}
  } catch {
    $('toast').textContent = 'Reconnect to load Arabic. أعد الاتصال لتحميل العربية.'
    $('toast').style.display = 'block'
  } finally {
    toggle.disabled = false
  }
}
$('teacherLanguage').onclick = () => setLanguage(!arabicUI)
try {
  if (!route.has('kids') && localStorage.getItem(languageKey) === 'ar') setLanguage(true)
} catch {}
$('theme').onclick = () => {
  const dark = document.body.classList.toggle('dark')
  try {
    localStorage.setItem('eth.theme', dark ? 'dark' : 'light')
  } catch {}
}
try {
  document.body.classList.toggle('dark', localStorage.getItem('eth.theme') === 'dark')
} catch {}
let hub,
  ticket = 0,
  pendingGrade
async function go(view, grade) {
  if (grade != null) pendingGrade = grade
  const id = ++ticket
  try {
    if (!hub) {
      $('app').innerHTML = '<p role="status">Opening workspace…</p>'
      hub = await import('../app.js')
    }
    if (id === ticket) {
      hub.navigate(view, pendingGrade)
      pendingGrade = undefined
    }
  } catch (err) {
    $('app').textContent = 'Unable to open this tool. Reconnect and refresh. ' + err.message
  }
}
if (pupil || route.has('kids')) go(pupil ? 'Student' : 'Kids Zone')
else {
  $('nav').innerHTML = navigation('Library')
  libraryScreen($('app'), counts)
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button')
  if (!b) return
  if (b.id === 'tryDemo') {
    b.disabled = true
    import('./demo.js')
      .then(({ demonstrate }) => {
        if (b.isConnected) demonstrate()
      })
      .catch(() => {
        b.textContent = 'Reconnect to open demo'
      })
      .finally(() => {
        b.disabled = false
      })
    return
  }
  if (b.dataset.view) go(b.dataset.view)
  if (b.dataset.grade != null) go('Grade', +b.dataset.grade)
})
function palette() {
  if (pupil || document.body.classList.contains('child') || document.querySelector('dialog[open]')) return
  const d = document.createElement('dialog')
  d.className = 'panel command'
  d.setAttribute('aria-label', 'Search workspace')
  d.innerHTML =
    '<div class="toolbar"><h2>Go to</h2><button>Close</button></div><label>Find a tool, grade or saved exam<input type="search" autocomplete="off"></label><div class="results"></div>'
  const search = d.querySelector('input'),
    list = d.querySelector('.results')
  d.querySelector('button').onclick = () => d.close()
  const label = (text) => (arabicUI ? labels.arabic(text) : text)
  const entries = Array.from(document.querySelectorAll('aside [data-view]'), (b) => [
    b.dataset.view,
    () => go(b.dataset.view),
  ])
  const active = document.querySelector('aside [aria-current="page"]')?.dataset.view
  let pinned = []
  try {
    const ids = JSON.parse(localStorage.getItem('eth.favorites') || '[]')
    if (Array.isArray(ids)) pinned = entries.map(([id]) => id).filter((id) => ids.includes(id))
  } catch {}
  if (active && entries.some(([view]) => view === active)) {
    const pin = document.createElement('button')
    pin.id = 'pinTool'
    const updatePin = () => {
      const checked = pinned.includes(active)
      pin.textContent = label(
        checked ? 'Remove current tool from favorites' : 'Add current tool to favorites',
      )
      pin.setAttribute('aria-pressed', String(checked))
    }
    pin.onclick = () => {
      const next = pinned.includes(active) ? pinned.filter((x) => x !== active) : [...pinned, active]
      try {
        localStorage.setItem('eth.favorites', JSON.stringify(next))
      } catch {
        pin.textContent = arabicUI ? 'تعذر الحفظ' : 'Unable to save'
        return
      }
      pinned = next
      updatePin()
      search.oninput()
    }
    updatePin()
    list.before(pin)
  }
  counts.forEach((_, i) => entries.push([gradeName(i), () => go('Grade', i)]))
  try {
    const raw = localStorage.getItem('eth5')
    JSON.parse(raw ?? '[]').forEach((s, i) =>
      entries.push([
        'Exam · ' + s.meta.title,
        async () => {
          await go('Saved Exams')
          // Never use an old search index to open a different paper.
          if (localStorage.getItem('eth5') !== raw) return
          $('app')
            .querySelector('[data-open="' + i + '"]')
            ?.click()
        },
      ]),
    )
  } catch {}
  search.oninput = () => {
    list.replaceChildren()
    const term = search.value.toLowerCase().trim()
    for (const [title, action] of [...entries]
      .sort(([a], [b]) => Number(pinned.includes(b)) - Number(pinned.includes(a)))
      .filter(([title]) => title.toLowerCase().includes(term) || label(title).toLowerCase().includes(term))
      .slice(0, 30)) {
      const button = document.createElement('button')
      button.textContent = (pinned.includes(title) ? '★ ' : '') + label(title)
      button.onclick = () => {
        d.close()
        action()
      }
      list.append(button)
    }
    if (!list.firstElementChild) list.textContent = 'No matches. Try a grade number.'
  }
  d.onkeydown = (ev) => {
    if (ev.key === 'Enter' && ev.target === search) list.querySelector('button')?.click()
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault()
      const controls = [search, ...list.children],
        i = controls.indexOf(document.activeElement)
      controls[(i + controls.length + (ev.key === 'ArrowDown' ? 1 : -1)) % controls.length].focus()
    }
  }
  document.body.append(d)
  d.onclose = () => d.remove()
  search.oninput()
  d.showModal()
  search.focus()
}
$('commands').onclick = palette
document.addEventListener('keydown', (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k' && !pupil) {
    ev.preventDefault()
    palette()
  }
})
const badge = document.querySelector('.local')
let ready = false
function updateStatus() {
  badge.innerHTML = '<i></i>' + (ready ? (navigator.onLine ? 'Offline ready' : 'Offline') : 'Local workspace')
}
window.addEventListener('offline', updateStatus)
window.addEventListener('online', updateStatus)
if (window.isSecureContext && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./student-sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      const prompt = () => {
        if (!reg.active || !navigator.serviceWorker.controller || !reg.waiting || $('updateHub')) return
        const b = document.createElement('button')
        b.id = 'updateHub'
        b.textContent = 'Update ready'
        b.onclick = () => {
          if (!confirm('Save changes in all tabs first. Update and reload?')) return
          navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
            once: true,
          })
          reg.waiting?.postMessage('activate')
        }
        $('tools').prepend(b)
      }
      prompt()
      reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', prompt))
      // Registration may become ready before this particular tab is controlled.
      // Do not promise offline availability while lazy modules still need HTTP.
      return navigator.serviceWorker.ready.then(() => {
        if (navigator.serviceWorker.controller) return
        return new Promise((resolve) =>
          navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }),
        )
      })
    })
    .then(() => {
      ready = true
      updateStatus()
    })
    .catch(() => {
      badge.textContent = 'Offline setup unavailable'
    })
}

async function launchPhonics() {
  try {
    const { openPhonics } = await import('../kids/phonics.js')
    await openPhonics()
  } catch (err) {
    $('toast').textContent = err.message
    $('toast').style.display = 'block'
  }
}
document.addEventListener('click', (event) => {
  if (event.target.closest('#launchPhonics')) launchPhonics()
})
if (route.has('phonics')) launchPhonics()
