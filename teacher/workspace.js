import { decodeLayout } from './sheets.js'
import { encodeArchive, decodeArchive } from '../shared/archive.js'
import { keys, revisions } from '../shared/vault.js'
import { workspaceSnapshot, replaceWorkspace, verify, safeJSON, seal } from '../shared/vault.js'
import { download } from '../shared/storage.js'
import { review, decodeImages, parsePack } from '../shared/packages.js'
import { gradebook } from './backup.js'
import { validatePlans } from './planner.js'
import { check, validateLayout } from './design.js'
import { checkSlides, unpack } from './resources.js'

function ensure(ok) {
  if (!ok) throw Error('Invalid workspace backup. No changes applied.')
}
function shape(obj, keys) {
  ensure(
    obj &&
      typeof obj === 'object' &&
      !Array.isArray(obj) &&
      Object.keys(obj).length === keys.length &&
      keys.every((k) => Object.hasOwn(obj, k)),
  )
}

export async function validateWorkspace(data) {
  ensure(data?.format === 'eth-workspace/8')
  shape(data.local, ['eth5', 'eth.classes', 'eth.games', 'eth.v7.progress'])
  shape(data.records, ['planner', 'template', 'design', 'deck', 'resources'])
  for (const [key, raw] of Object.entries(data.local)) {
    if (raw === null) continue
    const list = safeJSON(raw)
    if (key === 'eth.v7.progress') {
      ensure(list && typeof list === 'object' && !Array.isArray(list))
      for (const row of Object.values(list)) {
        ensure(
          ['plays', 'total', 'right', 'stars', 'unlocked', 'next'].every(
            (k) => Number.isSafeInteger(row?.[k]) && row[k] >= 0,
          ),
        )
        ensure(
          row.right <= row.total &&
            row.stars <= 3 &&
            [1, 2, 3].includes(row.next) &&
            [1, 2, 3].includes(row.unlocked),
        )
      }
      continue
    }
    ensure(Array.isArray(list))
    if (key === 'eth.classes') {
      if (list.length) await gradebook(await seal({ format: 'eth-classes/8', classes: list }))
    } else if (key === 'eth.games') {
      for (const game of list) {
        ensure(game.kind === 'game')
        await decodeImages(parsePack(game).items)
      }
    } else
      for (const { items, meta } of list) {
        ensure(
          Number.isInteger(meta.grade) &&
            meta.grade >= 0 &&
            meta.grade <= 12 &&
            typeof meta.title === 'string',
        )
        ensure(meta.per == null || [10, 15, 20].includes(Number(meta.per)))
        ensure(['A', 'B', 'C', 'D'].includes(meta.model))
        review(items)
        if (meta.layout) await check({ ...meta, items })
        else await decodeImages(items)
      }
  }
  for (const [key, record] of Object.entries(data.records)) {
    if (record === null) continue
    const value = await verify(record)
    if (key === 'planner') validatePlans(value)
    if (key === 'template') await decodeLayout(validateLayout(value))
    if (key === 'design') await check(value)
    if (key === 'deck') await decodeImages(checkSlides(value))
    if (key === 'resources') {
      ensure(Array.isArray(value) && value.length <= 50)
      for (const resource of value) await unpack(resource)
    }
  }
  return data
}

export function workspace(root, signal) {
  root.innerHTML = `<section id="workspaceBackup" class="panel"><h2>Private workspace backup</h2>
  <p>Save exams, class results and rosters, games, family progress, plans, page design, template, slides and installed resources. Includes answers and teacher notes. Store the file privately.</p>
  <p>Only current saved records are included. Save pending edits and close other tabs first. Settings and previous revisions are excluded.</p><label>Backup limit in MB<input id="capacity" type="number" min="16" max="128" value="96"></label>
  <button id="saveWorkspace">Download private backup</button>
  <label>Inspect backup<input id="workspaceFile" type="file" accept=".json,.ethbackup"></label>
  <p role="status" id="backupStatus"></p><button id="restoreWorkspace" hidden>Replace saved workspace</button></section>
  <section class="panel"><h2>Document history</h2>
  <p data-safety>Choose a saved tool to inspect up to five versions, newest first. Export before restoring.</p>
  <label>Saved tool<select id="historyKey">${keys.map((k) => '<option value="' + k + '">' + k + '</option>').join('')}</select></label>
  <button id="historyLoad">Inspect versions</button><div id="historyItems" role="status"></div></section>`
  const $ = (id) => root.querySelector('#' + id)
  const save = $('saveWorkspace'),
    restore = $('restoreWorkspace'),
    file = $('workspaceFile'),
    status = $('backupStatus')
  const rtl = () => document.documentElement.lang === 'ar'
  let before, after
  async function run(action) {
    save.disabled = file.disabled = restore.disabled = true
    status.textContent = 'Verifying records…'
    try {
      await action()
    } catch (err) {
      status.textContent = err.message
    } finally {
      save.disabled = file.disabled = restore.disabled = false
    }
  }
  const backup = async (data) => {
    const body = await encodeArchive(await validateWorkspace(data), +$('capacity').value)
    if (!signal.aborted)
      download(
        body.type === 'application/json' ? 'private-workspace.json' : 'private-workspace.ethbackup',
        body,
        body.type,
      )
  }
  save.onclick = () =>
    run(async () => {
      await backup(await workspaceSnapshot())
      status.textContent = 'Backup prepared. Check that the download completed.'
    })
  file.onchange = () =>
    run(async () => {
      restore.hidden = true
      const f = file.files[0]
      file.value = ''
      const data = await validateWorkspace(await decodeArchive(f, +$('capacity').value))
      before = await workspaceSnapshot()
      after = data
      status.textContent =
        ['eth5', 'eth.classes', 'eth.games', 'eth.v7.progress']
          .map(
            (k, i) =>
              ['Exams', 'Activities', 'Games', 'Practice records'][i] +
              ' · ' +
              Object.keys(JSON.parse(data.local[k] || '[]')).length,
          )
          .join(' / ') +
        ' · ' +
        Object.keys(data.records)
          .filter((k) => data.records[k])
          .join(', ')
      restore.hidden = false
    })
  restore.onclick = () =>
    run(async () => {
      if (
        !confirm(
          rtl()
            ? 'هل تريد استبدال جميع البيانات المحفوظة المذكورة بما فيها الدرجات ونسخ الاسترداد وإعادة تحميل الصفحة؟ ستُنزّل أولًا نسخة احتياطية من البيانات الحالية.'
            : 'Replace all listed saved data, including scores and recovery copies, and reload? A backup of current data will download first.',
        )
      )
        return
      await backup(before)
      if (
        signal.aborted ||
        !confirm(
          rtl()
            ? 'تأكد من حفظ النسخة الاحتياطية الحالية. هل تريد متابعة الاستبدال؟'
            : 'Verify the current backup was saved. Proceed with replacement?',
        )
      )
        return
      await replaceWorkspace(before, after)
      location.reload()
    })
  const versionsBox = $('historyItems')
  let generation = 0
  $('historyKey').onchange = () => {
    generation++
    versionsBox.replaceChildren()
  }
  $('historyLoad').onclick = () =>
    run(async () => {
      const key = $('historyKey').value,
        id = ++generation
      const list = await revisions(key)
      if (id !== generation || signal.aborted) return
      versionsBox.textContent = list.entries.length ? '' : 'No saved versions.'
      for (const [i, { healthy, record }] of list.entries.entries()) {
        const line = document.createElement('div'),
          exporter = document.createElement('button')
        line.className = 'toolbar'
        line.append(i + 1 + ' · ' + (healthy ? record.sha256.slice(0, 12) : 'Damaged'))
        exporter.textContent = 'Download copy'
        exporter.onclick = () => download(key + '-' + (i + 1) + '.json', JSON.stringify(record))
        line.append(exporter)
        if (healthy && i > 0) {
          const button = document.createElement('button')
          button.textContent = 'Restore version'
          button.onclick = () =>
            run(async () => {
              if (id !== generation || !confirm(rtl() ? 'استعادة هذا الإصدار؟' : 'Restore this version?'))
                return
              await list.restore(i)
              location.reload()
            })
          line.append(button)
        }
        versionsBox.append(line)
      }
    })
}
