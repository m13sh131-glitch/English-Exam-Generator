import { lessons, sounds } from './phonics-data.js'
import { materials, paperTools } from './phonics-print.js'
import { select } from './phonics.js'
import { encode, unpack } from './phonics-player.js'
import { reports, validateSchool, schedule } from './phonics-school.js'
import { escape as e } from '../engine.js'
import { download } from '../shared/storage.js'
import { editor, seal, safeJSON, verify } from '../shared/vault.js'
import { directory } from '../shared/progress.js'
import { workbook } from '../shared/office.js'
import { printPages } from '../teacher/folio.js'
import { imageBounds } from '../teacher/source.js'
import { validatePlans } from '../teacher/planner.js'

const letterNames = lessons.map((l) => l.letter)
const field = (id, label, value = '', type = 'text') =>
  '<label>' +
  label +
  '<input id="' +
  id +
  '" type="' +
  type +
  '" maxlength="120" value="' +
  e(value) +
  '"></label>'
const button = (id, title) => '<button id="' + id + '">' + title + '</button>'
const list = (id, label, values, n = 0) =>
  '<label>' + label + '<select id="' + id + '">' + select(values, n) + '</select></label>'
const table = (rows) =>
  '<div class="tablePh"><table>' +
  rows
    .map(
      (r, i) =>
        '<tr>' + r.map((x) => (i ? '<td>' + e(x) + '</td>' : '<th>' + e(x) + '</th>')).join('') + '</tr>',
    )
    .join('') +
  '</table></div>'
const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const csv = (rows) =>
  rows
    .map((r) =>
      r.map((x) => '"' + (/^\s*[=+@-]/.test(x) ? "'" : '') + String(x).replaceAll('"', '""') + '"').join(','),
    )
    .join('\r\n')
export function teacher(ctx) {
  const { root, $, render, data, profile, save, choose, sound, report, index } = ctx
  let groups = new Map()
  try {
    groups = directory(safeJSON(localStorage.getItem('eth.classes') || '[]'))
  } catch {}
  const classes = [...groups.keys()]
  const all = () => [...sounds, ...data.cards]
  render(
    '<section class="phBox teachPh">' +
      [
        [
          'التقدّم والفصل',
          list('classPh', 'الفصل', ['كل الرموز', ...classes]) +
            list('learnerPh', 'الطالب', []) +
            button('usePh', 'التدرّب بهذا الرمز') +
            button('csvPh', 'CSV') +
            button('xlsxPh', 'XLSX') +
            button('printReportPh', 'طباعة التقرير') +
            '<div id="reportPh"></div>' +
            button('resetPh', 'حذف تقدّم الرمز الحالي'),
        ],
        [
          'الخطة والتكليف',
          field('gradePh', 'الصف', 'الأول') +
            field('groupPh', 'الفصل', classes[0] || 'A') +
            field('datePh', 'البداية', new Date().toISOString().slice(0, 10), 'date') +
            field(
              'orderPh',
              'الحروف بالترتيب',
              (data.assigned.length ? data.assigned.map((i) => letterNames[i]) : letterNames).join(' '),
            ) +
            field('perPh', 'حروف أسبوعيًا', 4, 'number') +
            field('minutesPh', 'دقائق الحصة', 30, 'number') +
            '<div>' +
            days
              .map(
                (d, i) =>
                  '<label><input type="checkbox" class="dayPh" value="' +
                  i +
                  '" ' +
                  (i < 3 ? 'checked' : '') +
                  '>' +
                  d +
                  '</label>',
              )
              .join('') +
            '</div>' +
            list('revPh', 'مراجعة', days, 3) +
            list('examPh', 'تقويم', days, 4) +
            button('schedulePh', 'إنشاء الخطة وتحديد الحروف') +
            button('sendPlan', 'إضافة إلى المخطط') +
            '<div id="agendaPh"></div>',
        ],
        [
          'استوديو الصوت والمفردات',
          '<p>الأصوات الآلية غير مراجعة. سجّل بإذن صاحب الصوت. لا تعتمد التسجيل قبل مراجعته.</p>' +
            list('letterPh', 'الحرف', letterNames, index) +
            list('soundPh', 'المرجع', []) +
            '<p id="clipInfo"></p>' +
            button('hearPh', 'اسمع المرجع') +
            button('reviewClip', 'مراجعة التسجيل') +
            '<div id="studioMic" class="micPh"></div><label>استيراد صوت قصير<input type="file" id="uploadClip" accept="audio/*"></label>' +
            field('sourcePh', 'المصدر') +
            field('licensePh', 'الترخيص') +
            field('reviewerPh', 'رمز المراجع') +
            button('storeClip', 'حفظ مسودة الصوت') +
            button('approveClip', 'اعتماد التسجيل بعد الاستماع') +
            button('eraseClip', 'حذف المرجع المحلي') +
            '<h2>بطاقة مفردات</h2>' +
            field('newWord', 'الكلمة المشكولة') +
            '<label>صورة PNG أو JPEG<input type="file" id="newArt" accept="image/png,image/jpeg"></label><div id="previewCard"></div>' +
            button('addCard', 'حفظ البطاقة للمراجعة') +
            button('acceptCard', 'اعتماد البطاقة ونشاط الاستماع') +
            '<p>اختر البطاقة من المراجع وسجّل صوتها واعتمده قبل نشرها محليًّا.</p>',
        ],
        [
          'مواد قابلة للطباعة',
          list('kindPh', 'نوع المادة', materials) +
            list('printLetter', 'الحرف', letterNames, index) +
            '<label><input id="monoPh" type="checkbox">أبيض وأسود</label>' +
            button('printPh', 'طباعة / PDF نصي') +
            button('htmlPh', 'HTML') +
            button('docxPh', 'DOCX'),
        ],
        [
          'النسخ والاستعادة',
          '<p>تتضمن النسخة الخاصة الرموز والتسجيلات. استخدم حزمة التعليم لمشاركة المحتوى المرخّص فقط.</p>' +
            button('packagePh', 'تصدير حزمة تعليمية') +
            button('backupPh', 'حفظ نسخة خاصة') +
            '<label>استعادة حزمة أو نسخة<input type="file" id="restorePh" accept=".json"></label>',
        ],
      ]
        .map(
          ([title, body], i) =>
            '<details id="panelPh' +
            i +
            '" ' +
            (i === 0 ? 'open' : '') +
            '><summary>' +
            title +
            '</summary>' +
            body +
            '</details>',
        )
        .join('') +
      '</section>',
    'أدوات المعلّم · الرمز الحالي ' + profile.code,
  )
  const act = (id, fn, event = 'onclick') =>
    ($(id)[event] = async (ev) => {
      report('')
      try {
        await fn(ev)
      } catch (error) {
        report(error.message)
      }
    })
  paperTools(ctx)
  const checked = async () => {
    await validateSchool(data)
    await save()
  }
  let eligible = [],
    tables
  function dashboard() {
    const selection = +$('learnerPh').value
    const shown = selection ? [eligible[selection - 1]] : eligible
    tables = reports(shown)
    const errors = new Map()
    for (const row of tables[1].slice(1))
      if (row[6] === 'مراجعة') {
        const pair = row[2] + ' · ' + row[4] + ' ← ' + row[5]
        errors.set(pair, (errors.get(pair) || 0) + 1)
      }
    $('reportPh').innerHTML =
      '<h3>مواضع الالتباس للمراجعة</h3><p>' +
      ([...errors]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([k, v]) => e(k) + ' (' + v + ')')
        .join(' · ') || 'لا توجد محاولات مسجّلة للمراجعة') +
      '</p>' +
      table(tables[0]) +
      '<details><summary>سجل المحاولات</summary>' +
      table([tables[1][0], ...tables[1].slice(1).slice(-100).reverse()]) +
      '</details>'
  }
  function roster() {
    const group = classes[+$('classPh').value - 1]
    eligible = group
      ? groups.get(group).map(
          (k) =>
            data.profiles.find((p) => p.code === k.toUpperCase()) || {
              code: k.toUpperCase(),
              letters: {},
              log: [],
            },
        )
      : data.profiles
    $('learnerPh').innerHTML = select(['الجميع', ...eligible.map((p) => p.code)], 0)
    if (group) $('groupPh').value = group
    dashboard()
  }
  $('classPh').onchange = roster
  $('learnerPh').onchange = dashboard
  roster()
  $('usePh').onclick = () => {
    const p = eligible[+$('learnerPh').value - 1]
    if (p) choose(p.code)
  }
  $('csvPh').onclick = () => download('Arabic-Progress.csv', '\ufeff' + csv(tables[0]), 'text/csv')
  $('xlsxPh').onclick = () => workbook(tables, 'Arabic-Progress.xlsx')
  $('printReportPh').onclick = () => {
    const node = document.createElement('article')
    node.dir = 'rtl'
    node.lang = 'ar'
    node.innerHTML = $('reportPh').innerHTML
    node.querySelector('details').remove()
    printPages({
      pages: [{ node }],
      css: '@page{size:A4 landscape;margin:12mm}td,th{border:1px solid;padding:4px}table{border-collapse:collapse}tr{break-inside:avoid}',
    })
  }
  act('resetPh', async () => {
    if (!confirm('حذف تقدّم ' + profile.code + '؟')) return
    profile.letters = {}
    profile.log = []
    await save()
    dashboard()
  })
  function agenda() {
    $('agendaPh').innerHTML = table([
      ['اليوم', 'الأسبوع', 'الدرس'],
      ...data.plans.map((p) => [p.date, p.unit, p.title]),
    ])
  }
  agenda()
  act('schedulePh', async () => {
    const order = Array.from($('orderPh').value.replace(/[\s،,]/g, '')).map((v) => letterNames.indexOf(v))
    const plans = schedule({
      start: $('datePh').value,
      grade: $('gradePh').value,
      group: $('groupPh').value,
      order,
      per: +$('perPh').value,
      minutes: +$('minutesPh').value,
      days: [...root.querySelectorAll('.dayPh:checked')].map((el) => +el.value),
      review: +$('revPh').value,
      exam: +$('examPh').value,
    })
    if (data.plans.length && !confirm('استبدال خطة الحروف؟')) return
    data.plans = plans
    data.assigned = order
    await checked()
    agenda()
  })
  act('sendPlan', async () => {
    const plan = editor('planner'),
      old = (await plan.current()) || []
    const fresh = data.plans.filter(
      (v) => !old.some((o) => o.date === v.date && o.group === v.group && o.title === v.title),
    )
    if (!fresh.length) return report('لا توجد دروس جديدة')
    await plan.save(validatePlans([...old, ...fresh]))
    report('تمت الإضافة إلى المخطط · ' + fresh.length)
  })
  let entry,
    blob,
    reviewed = false
  function describe() {
    const item = data.clips[entry.id]
    $('clipInfo').textContent =
      entry.text +
      ' · ' +
      (item
        ? (item.approved ? 'اعتماد محلي · ' + item.reviewer : 'تسجيل غير مُعتمَد') +
          ' · ' +
          item.source +
          ' · ' +
          item.license
        : entry.image
          ? 'سجّل صوت الكلمة'
          : 'صوت آلي غير مُراجَع')
    $('previewCard').innerHTML = entry.image
      ? '<img width="100" alt="" src="' +
        entry.image +
        '">' +
        e(entry.text + ' · ' + entry.source + ' · ' + entry.license)
      : ''
  }
  function chooseEntry() {
    sound.clear()
    reviewed = false
    blob = null
    entry = all().filter(
      (v) => v.index === +$('letterPh').value || v.id.startsWith($('letterPh').value + '-'),
    )[+$('soundPh').value]
    $('studioMic').replaceChildren()
    sound.mic($('studioMic'), (v) => {
      blob = v
    })
    $('uploadClip').value = ''
    describe()
  }
  function populate() {
    $('soundPh').innerHTML = select(
      all()
        .filter((v) => v.index === +$('letterPh').value || v.id.startsWith($('letterPh').value + '-'))
        .map((v) => v.text),
      0,
    )
    chooseEntry()
  }
  $('letterPh').onchange = populate
  $('soundPh').onchange = chooseEntry
  populate()
  $('hearPh').onclick = () => sound.play([entry])
  act('reviewClip', async () => {
    const target = entry.id,
      clip = data.clips[target]
    if (!clip) throw Error('احفظ التسجيل أولاً')
    reviewed = (await sound.preview(unpack(clip))) && entry.id === target && data.clips[target] === clip
    if (reviewed) report('تم تشغيل التسجيل. تحقّق من دقته قبل الاعتماد.')
  })
  const attribution = () => {
    const source = $('sourcePh').value.trim(),
      license = $('licensePh').value.trim()
    if (!source || !license) throw Error('اذكر المصدر والترخيص')
    return { source, license }
  }
  act('storeClip', async () => {
    const key = entry.id,
      input = $('uploadClip').files[0] || blob
    if (
      !input ||
      input.size > 1500000 ||
      !['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'].includes(input.type.split(';')[0])
    )
      throw Error('اختر تسجيلًا قصيرًا')
    const tags = attribution()
    if (data.clips[key] && !confirm('استبدال التسجيل؟')) return
    const audio = await encode(input)
    if (entry.id !== key) return
    const draft = { ...audio, ...tags, approved: false }
    const cards = data.cards.map((c) => (c.id === key ? { ...c, approved: false } : c))
    await validateSchool({ ...data, cards, clips: { ...data.clips, [key]: draft } })
    if (entry.id !== key) return
    if (entry.image) entry.approved = false
    data.clips[key] = draft
    reviewed = false
    await save()
    describe()
  })
  act('approveClip', async () => {
    const clip = data.clips[entry.id],
      reviewer = $('reviewerPh').value.trim()
    if (!clip || !reviewed || !reviewer) throw Error('استمع إلى التسجيل وأدخل رمز المراجع')
    Object.assign(clip, { approved: true, reviewer, date: new Date().toISOString() })
    await checked()
    describe()
  })
  act('eraseClip', async () => {
    if (!confirm('حذف التسجيل المحلي؟')) return
    sound.clear()
    delete data.clips[entry.id]
    if (entry.image) entry.approved = false
    await save()
    chooseEntry()
  })
  act('addCard', async () => {
    const input = $('newArt').files[0],
      text = $('newWord').value.trim(),
      index = +$('letterPh').value,
      tags = attribution()
    if (
      !input ||
      input.size > 4000000 ||
      !text.startsWith(letterNames[index]) ||
      text.length > 30 ||
      !/^[\u0621-\u0652 ]+$/.test(text)
    )
      throw Error('اختر صورة وكلمة تبدأ بالحرف المحدد')
    const dims = imageBounds(new Uint8Array(await input.arrayBuffer()))
    if (dims[0] * dims[1] > 4000000) throw Error('الصورة كبيرة')
    const bitmap = await createImageBitmap(input)
    const cv = document.createElement('canvas')
    cv.width = cv.height = 240
    const ctx = cv.getContext('2d'),
      scale = Math.min(240 / bitmap.width, 240 / bitmap.height)
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 240, 240)
    ctx.drawImage(
      bitmap,
      (240 - bitmap.width * scale) / 2,
      (240 - bitmap.height * scale) / 2,
      bitmap.width * scale,
      bitmap.height * scale,
    )
    bitmap.close()
    const card = {
      id: 'custom-' + crypto.randomUUID(),
      index,
      text,
      image: cv.toDataURL('image/jpeg', 0.8),
      ...tags,
      approved: false,
    }
    await validateSchool({ ...data, cards: [...data.cards, card] })
    data.cards.push(card)
    await save()
    $('letterPh').value = index
    populate()
    $('soundPh').selectedIndex = $('soundPh').options.length - 1
    chooseEntry()
  })
  act('acceptCard', async () => {
    if (!entry.image || !data.clips[entry.id]?.approved) throw Error('اعتمد صوت البطاقة أولًا')
    entry.approved = true
    await checked()
    report('تمت إضافة النشاط')
  })
  async function pack(privateCopy) {
    const content = privateCopy ? data : { ...data, profiles: [], plans: [] }
    download(
      privateCopy ? 'Arabic-private.json' : 'Arabic-lesson.json',
      JSON.stringify(await seal({ kind: privateCopy ? 'private' : 'lesson', content })),
    )
  }
  act('packagePh', () => pack(false))
  act('backupPh', () => pack(true))
  act(
    'restorePh',
    async () => {
      const file = $('restorePh').files[0]
      if (!file || file.size > 12000000) throw Error('حزمة كبيرة')
      const { kind, content } = await verify(safeJSON(await file.text()))
      if (!['lesson', 'private'].includes(kind)) throw Error('نوع غير صالح')
      await validateSchool(content)
      if (kind === 'lesson') {
        content.profiles = data.profiles
        content.plans = data.plans
        for (const clip of Object.values(content.clips)) clip.approved = false
        for (const card of content.cards) card.approved = false
        const ids = new Set(content.cards.map((c) => c.id))
        if (data.cards.some((c) => !ids.has(c.id)))
          throw Error('احتفظ بنسخة خاصة. تحتوي مساحة العمل على بطاقات أخرى.')
      }
      if (
        !confirm(
          kind === 'lesson'
            ? 'استبدال المحتوى؟ راجع الأصوات المستوردة قبل استخدامها.'
            : 'استبدال بيانات الحروف والتقدّم بهذه النسخة الخاصة؟',
        )
      )
        return
      Object.assign(data, content, { settings: Object.assign(data.settings, content.settings) })
      await save()
      choose('ضيف')
    },
    'onchange',
  )
}
