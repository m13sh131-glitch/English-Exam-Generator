import { load, download, workspaceLock } from '../shared/storage.js'
import { activities } from './activities.js'
import { escape as e } from '../engine.js'
const key = 'eth.v7.progress'
export const progress = () => load(key, {})
export function result(prev = {}, right, total, level) {
  const stars = right === total ? 3 : right >= total * 0.6 ? 2 : 1
  return {
    plays: (prev.plays || 0) + 1,
    right: (prev.right || 0) + right,
    total: (prev.total || 0) + total,
    stars: Math.max(stars, prev.stars || 0),
    unlocked: Math.min(3, Math.max(prev.unlocked || 1, level + Number(stars >= 2))),
    next: Math.max(1, Math.min(3, level + (stars === 3 ? 1 : stars === 1 ? -1 : 0))),
  }
}
export const mastery = (p) => (p?.total ? Math.round((100 * p.right) / p.total) : 0)
function updateProgress(edit) {
  return workspaceLock(async () => {
    try {
      const { currentLegacy, commitLegacy } = await import('../shared/vault.js')
      const raw = await currentLegacy(key)
      const data = JSON.parse(raw ?? '{}')
      if (!data || typeof data !== 'object' || Array.isArray(data)) return false
      await commitLegacy(key, raw, JSON.stringify(edit(data)))
      return true
    } catch {
      return false
    }
  })
}
export const record = (id, good, n, level) =>
  updateProgress((data) => {
    data[id] = result(data[id], good, n, level)
    return data
  })
export function report() {
  const data = progress()
  return activities
    .filter((a) => data[a.id])
    .map((a) => ({ id: a.id, activity: a.title.split('|')[0], ...data[a.id], mastery: mastery(data[a.id]) }))
    .sort((a, b) => a.mastery - b.mastery)
}
export function parents(app) {
  const list = report(),
    tips = list.filter((r) => r.mastery < 80),
    strong = list.filter((r) => r.mastery >= 80)
  const names = (rows) => rows.map((r) => e(r.activity)).join(', ') || 'No completed rounds in this group.'
  app.innerHTML = `<section class="panel"><h2>Learning on this device</h2>
 <p>${list.length} of ${activities.length} activities completed · ${list.reduce((s, x) => s + x.plays, 0)} sessions · ${list.reduce((s, x) => s + x.stars, 0)} best stars</p>
 <p>All learners on this browser share one record. Mastery here means the percentage of rounds completed without an error, including guided practice. This is a practice guide, not a formal assessment.</p>
 <h3>Strengths · 80% and up</h3><p>${names(strong)}</p><h3>Practice next</h3><p>${tips.length ? 'Try a short guided round of ' + names(tips.slice(0, 3)) + '.' : 'Choose a new activity in Kids Zone.'}</p>
 <div class="toolbar"><button id="reportFile" class="primary">Export progress report</button><button id="resetProgress">Delete learning history</button></div>
 ${list.map((r) => `<div class="bankrow"><b>${e(r.activity)}</b> · ${r.mastery}% · ${r.right} / ${r.total} first tries · suggested level ${r.next}<progress aria-label="${e(r.activity)}" value="${r.mastery}" max="100"></progress><button data-forget="${r.id}">Reset skill</button></div>`).join('')}</section>`
  app.querySelector('#reportFile').onclick = () =>
    download(
      'learning-report.json',
      JSON.stringify(
        { activities: list, strengths: strong.map((x) => x.activity), practice: tips.map((x) => x.activity) },
        null,
        2,
      ),
    )
  const clear = async (id) => {
    if (!confirm(id ? 'Reset this skill?' : 'Delete all Kids Zone progress on this device?')) return
    const ok = await updateProgress((data) => {
      if (!id) return {}
      delete data[id]
      return data
    })
    if (!ok) return alert('Storage unavailable.')
    parents(app)
  }
  app.querySelector('#resetProgress').onclick = () => clear()
  app.querySelectorAll('[data-forget]').forEach((b) => (b.onclick = () => clear(b.dataset.forget)))
}
