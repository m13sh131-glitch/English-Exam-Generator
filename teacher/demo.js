// Synthetic activities live only inside this modal. No school records or storage.
import { collection } from '../assets/collection.js'
import { versions, validationReport } from './quality.js'
import { result } from '../shared/assessment.js'
import { insights } from './insights.js'
import { escape as e } from '../engine.js'

export function demoClass() {
  const roster = Array.from({ length: 14 }, (_, i) => 'Demo-' + String(i + 1).padStart(2, '0'))
  const items = collection
    .filter((r) => r.grade === 5 && r.kind === 'flashcards')
    .flatMap((r) =>
      r.content.items.map((q) => ({
        ...q,
        skill: r.title,
        objective: r.objective,
        source: 'Demo',
        grade: 5,
        marks: q.question.includes('___') ? 2 : 1,
      })),
    )
  return [0, 1].map((week) => {
    const form = versions(items, 'synthetic class')[week]
    const rows = roster
      .slice(0, 12 + week)
      .map((code, student) => ({
        code,
        answers: form.items.map((q, i) =>
          (student + i * 3 + week) % 5 <= (week ? 1 : 0) || (student + i) % 7 === 0
            ? (q.answerIndex + 1) % 4
            : q.answerIndex,
        ),
      }))
    return { title: 'Demo · Week ' + (2 - week), model: form.model, items: form.items, rows, roster }
  })
}
export function demonstrate() {
  if (document.querySelector('dialog[open]')) return
  const ar = document.documentElement.lang === 'ar'
  const t = (en, arabic) => (ar ? arabic : en)
  const history = demoClass()
  const dialog = document.createElement('dialog')
  dialog.className = 'panel demo'
  dialog.setAttribute('aria-labelledby', 'demoTitle')
  dialog.innerHTML = `<div class="toolbar"><h2 id="demoTitle">${t('Practice with a sample class', 'جرّب فصلًا توضيحيًا')}</h2><button id="exitDemo">${t('Close', 'إغلاق')}</button></div>
 <p data-safety>${t('Synthetic data only. Try a paper, then compare two weeks of responses. Closing this window discards the demo.', 'بيانات تجريبية فقط. جرّب الاختبار وقارن نتائج أسبوعين. تُحذف التجربة عند الإغلاق.')}</p>
 <div class="toolbar"><button id="demoPaper">${t('Try the quiz', 'جرّب الاختبار')}</button><button id="demoResults" class="primary">${t('Explore the gradebook', 'استكشف سجل الدرجات')}</button></div><div id="sample"></div>`
  document.body.append(dialog)
  const $ = (id) => dialog.querySelector('#' + id),
    area = $('sample')
  function quiz(items) {
    const report = validationReport(items)
    area.innerHTML = `<h3>${t('Grade 5 · Verb forms and irregular plurals', 'الصف الخامس · صيغ الأفعال والجموع الشاذة')}</h3>
   <p>${t('Review flags', 'ملاحظات للمراجعة')} · ${report.byItem.filter((q) => q.flags.length).length}</p>
   <form>${items.map((q, i) => `<fieldset class="card" dir="ltr" lang="en"><legend>${i + 1}. ${e(q.question)} [${q.marks}]</legend>${q.options.map((option, j) => `<label><input type="radio" name="answer${i}" value="${j}"> ${e(option)}</label>`).join('')}</fieldset>`).join('')}
   <button class="primary">${t('Check answers', 'تحقق من الإجابات')}</button><p role="status"></p></form>`
    const form = area.querySelector('form')
    form.onsubmit = (event) => {
      event.preventDefault()
      const answers = items.map((_, i) => Number(form.elements['answer' + i].value || '-1'))
      const { score, max } = result(items, { answers })
      form.querySelector('[role=status]').textContent =
        score + ' / ' + max + ' · ' + items.map((q, i) => i + 1 + '. ' + q.correct).join(' · ')
    }
    form.querySelector('input').focus()
  }
  $('demoPaper').onclick = () => quiz(history[0].items)
  $('demoResults').onclick = () => {
    area.replaceChildren()
    insights(area, history, history[0], quiz)
    $('learner').focus()
  }
  $('exitDemo').onclick = () => dialog.close()
  dialog.onclose = () => dialog.remove()
  dialog.showModal()
  $('demoResults').click()
}
