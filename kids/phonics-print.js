import { lessons, labels, closed } from './phonics-data.js'
import { art } from './phonics-art.js'
import { html, printPages } from '../teacher/folio.js'
import { arabicWord } from '../teacher/exports.js'
import { zip } from '../shared/office.js'
import { download } from '../shared/storage.js'
export const materials = [
  'لوحة الحروف',
  'جدول الأصوات السبعة',
  'ورقة حرف',
  'الحركات القصيرة',
  'المدود',
  'السكون',
  'ورقة الكتابة',
  'مفردات مصوّرة',
  'صِل الكلمة بالصورة',
  'بناء الكلمات',
  'بطاقات التعلّم',
  'مراجعة الأسبوع',
  'مفتاح الإجابات',
  'شهادة المثابرة',
]
const image = (w) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art(w.pic))
export function sheet(kind, index, code, assigned = []) {
  const l = lessons[index],
    words = l.words,
    core = l.sounds
  const group = assigned.length
    ? assigned.slice(0, 7)
    : lessons.map((_, i) => i).slice(Math.floor(index / 4) * 4, Math.floor(index / 4) * 4 + 4)
  const write = '  ــــــــــــ    ــــــــــــ'
  const text = (str) => ({ text: str })
  const illustrated = (w, str = w.text) => ({ text: str, image: image(w), alt: w.text })
  const patterns = core.map((s, j) => text(labels[j] + '     ' + s.text + write))
  const alphabet = Array.from({ length: 7 }, (_, i) =>
    text(
      lessons
        .slice(i * 4, i * 4 + 4)
        .map((o) => o.letter)
        .join('     •     '),
    ),
  )
  return {
    title: materials[kind],
    rows: [
      alphabet,
      patterns,
      [
        text(l.letter + '   ·   ' + l.name.text),
        text(l.shapes.join('    ')),
        ...words.map((w) => illustrated(w, w.text + write)),
      ],
      patterns.slice(0, 3),
      patterns.slice(3, 6),
      [
        text('ضَع دائرة حول الحرف الساكن ثم اكتب المقطع ' + core[6].text),
        ...closed.map((w) => illustrated(w, w.text + '  ______')),
      ],
      [
        ...l.shapes.map((x) => text(x + '     ' + x + write)),
        text(core[6].text + write),
        text(words[0].text + write),
      ],
      words.map((w) => illustrated(w, 'اكتب اسم الصورة    __________')),
      words.map((w, k) =>
        illustrated(w, k + 1 + '          •               •          ' + words[(k + 2) % 5].text),
      ),
      words.map((w) =>
        illustrated(
          w,
          w.text
            .replace(/[\u064b-\u0652]/g, '')
            .split('')
            .join(' + ') + ' = ______',
        ),
      ),
      words.map((w) => illustrated(w, l.letter + '      ' + w.text)),
      group.map((i) => text(lessons[i].letter + '   اكتب الأصوات الثلاثة القصيرة  ________')),
      [
        text('المفردات والمطابقة وبناء الكلمات'),
        ...words.map((w, k) => text(k + 1 + '   ' + w.text + '    ←    ' + (((k + 3) % 5) + 1))),
        text('السكون   ' + closed.map((w) => w.text.match(/.ْ/u)[0]).join('    ')),
        text('الحركات    ' + core.map((s) => s.text).join('   ')),
        ...group.map((i) =>
          text(
            lessons[i].sounds
              .slice(0, 3)
              .map((a) => a.text)
              .join('    '),
          ),
        ),
      ],
      [
        illustrated({ pic: 'medal', text: 'وسام' }),
        text('نحتفي بمثابرة المتعلّم'),
        text(code),
        text('في رحلة الحروف العربية'),
        text('حرف ' + l.letter),
        text('التاريخ ________      توقيع المعلّم ________'),
      ],
    ][kind],
  }
}
export function printPlan({ title, rows }, mono = false) {
  const node = document.createElement('article')
  node.className = 'folio'
  node.dir = 'rtl'
  node.lang = 'ar'
  const heading = document.createElement('h1')
  heading.textContent = title
  node.append(heading)
  for (const row of rows) {
    const line = document.createElement('section')
    if (row.image) {
      const img = document.createElement('img')
      img.src = row.image
      img.alt = row.alt
      line.append(img)
    }
    const span = document.createElement('span')
    span.textContent = row.text
    line.append(span)
    node.append(line)
  }
  const css =
    '@page{size:A4;margin:0}.folio{box-sizing:border-box;width:210mm;min-height:295mm;padding:14mm;color:' +
    (mono ? 'black' : '#322264') +
    ';text-align:center;font:700 ' +
    (rows.length > 9 ? '16' : '23') +
    'pt/1.55 Arial,sans-serif}.folio h1{font-size:28pt;margin:0 0 8mm}.folio section{white-space:pre-wrap;display:flex;gap:8mm;align-items:center;justify-content:center;break-inside:avoid;border:1px dashed ' +
    (mono ? 'black' : '#9381bf') +
    ';border-radius:4mm;margin:2mm;padding:1mm;min-height:' +
    (rows.length > 9 ? '8' : '24') +
    'mm}.folio img{width:27mm;filter:' +
    (mono ? 'grayscale(1)' : 'none') +
    '}'
  return { pages: [{ node }], css, size: [210, 297] }
}
export function paperTools(ctx) {
  const { $, data, profile, index, report } = ctx
  const paper = () => sheet(+$('kindPh').value, +$('printLetter').value, profile.code, data.assigned)
  const plan = () => printPlan(paper(), $('monoPh').checked)
  $('printPh').onclick = () => printPages(plan())
  $('htmlPh').onclick = () => download('Arabic-Phonics.html', html(plan()), 'text/html')
  $('docxPh').onclick = async () => {
    try {
      const { title, rows } = paper()
      await arabicWord(title, rows, $('monoPh').checked, zip)
    } catch (error) {
      report(error.message)
    }
  }
  $('printLetter').value = index
}
