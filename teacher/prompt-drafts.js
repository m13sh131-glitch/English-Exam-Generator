import { editor, digest, writtenScopes } from '../shared/vault.js'
import { download } from '../shared/storage.js'
import { writtenTypes } from '../shared/written.js'

const fields = ['responseKind', 'writtenSkill', 'writtenPrompt', 'writtenKey', 'writtenPoints']
function valid(d) {
  const text = (v, n) => typeof v === 'string' && v.length <= n
  return (
    d?.version === 1 &&
    text(d.title, 100) &&
    text(d.script, 4000) &&
    (d.exam === null || (typeof d.exam === 'string' && /^[a-f0-9]{64}$/.test(d.exam))) &&
    Array.isArray(d.rows) &&
    d.rows.length <= 40 &&
    d.rows.every(
      (r) =>
        Array.isArray(r) &&
        r.length === 5 &&
        writtenTypes.includes(r[0]) &&
        text(r[1], 80) &&
        text(r[2], 400) &&
        text(r[3], 600) &&
        text(r[4], 100),
    )
  )
}

// Each class has a private *new paper* slot. Never restore marks, a previous
// answer key or a different choice paper into the editor implicitly.
export function promptDrafts(root, add, scope, current, audio) {
  const ar = document.documentElement.lang === 'ar'
  const t = (en, arabic) => (ar ? arabic : en)
  const $ = (id) => root.querySelector('#' + id)
  const panel = $('draftTools')
  panel.innerHTML = `<p>${t('Drafts include private answers. They stay on this device, outside backups.', 'تُحفظ المسودات مع الإجابات الخاصة على هذا الجهاز فقط خارج النسخ الاحتياطية.')}</p>
    <label hidden>${t('Draft slot', 'مسودة النشاط')}<select id="draftSlot"></select></label>
    <div id="draftReview" hidden><p id="draftInfo" dir="auto"></p>
    <button id="recoverDraft">${t('Review and restore', 'مراجعة واستعادة')}</button>
    <button id="olderDraft" hidden>${t('Review earlier version', 'مراجعة إصدار سابق')}</button></div>
    <div class="toolbar">
    <button id="undoDraft" disabled>${t('Undo edit', 'تراجع عن التعديل')}</button>
    <button id="redoDraft" disabled>${t('Redo edit', 'إعادة التعديل')}</button>
    <button id="discardDraft" disabled>${t('Discard draft', 'حذف المسودة')}</button>
    <button id="retryDraft" hidden>${t('Retry save', 'إعادة محاولة الحفظ')}</button>
    <button id="copyDraft" hidden>${t('Download private draft', 'تنزيل المسودة الخاصة')}</button>
    </div><p id="draftStatus" role="status"></p>`
  const form = $('draftFields'),
    slot = $('draftSlot')
  const message = (text) => {
    $('draftStatus').textContent = text
  }
  const read = () => ({
    version: 1,
    title: $('writingTitle').value,
    script: $('mixedScript').value,
    exam: $('mixCurrent')?.checked ? fingerprint : null,
    rows: [...$('writingList').children].map((row) =>
      fields.map((name) => row.querySelector('.' + name).value),
    ),
  })
  let fingerprint = null
  const empty = read()
  const undo = [],
    redo = []
  let db,
    saved,
    previous,
    latest = empty,
    tail = Promise.resolve(),
    serial = 0,
    failed = false
  function controls() {
    $('undoDraft').disabled = !undo.length
    $('redoDraft').disabled = !redo.length
    $('discardDraft').disabled = !saved && latest === empty
    $('retryDraft').hidden = !failed || form.disabled
    $('copyDraft').hidden = !failed || form.disabled
  }
  function paint(d) {
    $('writingTitle').value = d.title
    $('mixedScript').value = d.script
    if ($('mixCurrent')) $('mixCurrent').checked = !!d.exam && d.exam === fingerprint
    $('writingList').replaceChildren()
    $('addWritten').disabled = false
    for (const values of d.rows) {
      const row = add()
      fields.forEach((name, i) => (row.querySelector('.' + name).value = values[i]))
    }
    latest = read()
    controls()
  }
  function error(err) {
    failed = true
    message(
      t('Draft not saved. Keep this page open. ', 'لم تُحفظ المسودة. أبقِ الصفحة مفتوحة. ') + err.message,
    )
    controls()
  }
  function persist() {
    const attempt = ++serial,
      snapshot = latest
    message(t('Saving draft…', 'جارٍ حفظ المسودة…'))
    slot.disabled = true
    tail = tail
      .then(async () => {
        if (attempt !== serial) return
        if (!valid(snapshot)) throw Error(t('Check the draft fields.', 'راجع حقول المسودة.'))
        await db.save(snapshot)
        saved = snapshot
        if (attempt !== serial) return
        failed = false
        message(t('Draft saved on this device.', 'حُفظت المسودة على هذا الجهاز.'))
        if (!form.disabled) slot.disabled = false
        controls()
      })
      .catch(error)
  }
  function changed() {
    const value = read()
    if (JSON.stringify(value) === JSON.stringify(latest)) return
    undo.push(latest)
    if (undo.length > 30) undo.shift()
    redo.length = 0
    latest = value
    controls()
    persist()
  }
  function move(from, to) {
    if (!from.length) return
    to.push(latest)
    paint(from.pop())
    persist()
  }
  form.oninput = changed
  form.onchange = changed
  $('undoDraft').onclick = () => move(undo, redo)
  $('redoDraft').onclick = () => move(redo, undo)
  $('copyDraft').onclick = () => download('private-prompt.json', JSON.stringify(latest))
  $('retryDraft').onclick = persist
  function lock(busy) {
    form.disabled = busy
    for (const button of panel.querySelectorAll('button, select')) button.disabled = busy
    if (!busy) controls()
  }
  async function open() {
    lock(true)
    try {
      db = editor('writtenDraft:' + slot.value)
      saved = await db.current()
      previous = null
      if (saved && !valid(saved)) throw Error(t('Invalid private draft.', 'مسودة خاصة غير صالحة.'))
      if (saved) {
        try {
          previous = await db.current(true)
        } catch {
          previous = null
        }
        $('olderDraft').hidden = !valid(previous)
        $('draftInfo').textContent = [
          saved.title || t('Untitled', 'بلا عنوان'),
          saved.rows.length + ' ' + t('questions', 'أسئلة'),
        ].join(' · ')
      }
      failed = false
      undo.length = redo.length = 0
      paint(empty)
      latest = empty
      lock(false)
      form.disabled = !!saved
      $('draftReview').hidden = !saved
      message(saved ? t('Review the saved draft before editing.', 'راجع المسودة المحفوظة قبل التعديل.') : '')
    } catch (err) {
      error(err)
    }
  }
  async function initialize() {
    slot.add(new Option(t('Current activity', 'النشاط الحالي'), scope))
    if (current.length) fingerprint = await digest([current, audio])
    const others = await writtenScopes()
    for (const id of others)
      if (id !== scope) slot.add(new Option(id || t('Before first activity', 'قبل أول نشاط'), id))
    slot.closest('label').hidden = slot.options.length === 1
    await open()
  }
  slot.onchange = open
  function restore(d) {
    const different = d.exam && d.exam !== fingerprint
    const notice = different
      ? t(
          'The choice exam changed. Restore written questions only and review the exam separately.',
          'تغيّر الاختبار. ستُستعاد الأسئلة الكتابية فقط. راجع الاختبار بشكل منفصل.',
        )
      : ''
    if (
      !confirm(
        [t('Restore this private draft?', 'استعادة المسودة الخاصة؟'), d.title, d.rows[0]?.[2], notice].join(
          '\n',
        ),
      )
    )
      return
    form.disabled = false
    $('draftReview').hidden = true
    paint(d)
    message(notice || t('Draft restored.', 'تمت استعادة المسودة.'))
    if (d === previous && !different) persist()
    $('writingTitle').focus()
  }
  $('recoverDraft').onclick = () => restore(saved)
  $('olderDraft').onclick = () => restore(previous)
  $('discardDraft').onclick = async () => {
    if (!confirm(t('Discard this draft and its earlier versions?', 'حذف المسودة وإصداراتها السابقة؟'))) return
    const blocked = form.disabled
    lock(true)
    await tail
    try {
      await db.remove()
      await open()
      message(t('Draft discarded.', 'حُذفت المسودة.'))
    } catch (err) {
      lock(false)
      form.disabled = blocked
      error(err)
    }
  }
  initialize().catch(error)
  return {
    changed,
    async submit(action) {
      lock(true)
      try {
        await tail
        // Retry transient failures (e.g. an interrupted workspace restore)
        // with the same revision. Stale tabs still fail the atomic comparison.
        if (!valid(latest)) throw Error(t('Check the draft fields.', 'راجع حقول المسودة.'))
        try {
          await db.save(latest)
          failed = false
          message(t('Draft saved on this device.', 'حُفظت المسودة على هذا الجهاز.'))
        } catch (err) {
          error(err)
          throw err
        }
        await action(() => db.remove())
      } finally {
        lock(false)
      }
    },
  }
}
