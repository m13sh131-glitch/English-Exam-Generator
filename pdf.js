import { weight, totalMarks } from './shared/assessment.js'
// Dependency-free PDF 1.4 export using standard Helvetica fonts.
export function makePDF(items, meta, key = false, images = []) {
  const ascii = (s) =>
    String(s ?? '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[’‘]/g, "'")
      .replace(/[–—]/g, '-')
      .replace(/[^\x20-\x7e]/g, '?')
  const esc = (s) => ascii(s).replace(/[\\()]/g, '\\$&')
  const wrap = (s, n) => {
    let out = [],
      line = ''
    for (let w of ascii(s).split(/\s+/)) {
      while (w.length > n) {
        if (line) {
          out.push(line)
          line = ''
        }
        out.push(w.slice(0, n))
        w = w.slice(n)
      }
      if (line && line.length + w.length + 1 > n) {
        out.push(line)
        line = ''
      }
      line += (line ? ' ' : '') + w
    }
    if (line) out.push(line)
    return out
  }
  let resources = [],
    pages = [],
    cmd = [],
    y = 0
  const text = (x, y, s, size = 10, b = false) =>
    cmd.push(
      `BT /${b ? 'F2' : 'F1'} ${Math.min(size, (y === 793 ? 414 : 510) / Math.max(1, ascii(s).length)).toFixed(2)} Tf 1 0 0 1 ${x} ${y} Tm (${esc(s)}) Tj ET`,
    )
  const line = (x, y, x2, y2) => cmd.push(`${x} ${y} m ${x2} ${y2} l S`)
  const rect = (x, y, w, h) => cmd.push(`${x} ${y} ${w} ${h} re S`)
  function start() {
    resources.push([])
    cmd = ['0.15 0.20 0.27 RG 0.7 w']
    rect(25, 25, 545, 792)
    text(40, 793, ascii(meta.school || 'School Name').slice(0, 70), 12, true)
    text(40, 778, `English Department | ${meta.term || 'First Term'}`, 9)
    text(40, 752, key ? 'Answer Key' : ascii(meta.title || 'English Language Exam').slice(0, 65), 17, true)
    text(40, 735, `Grade ${meta.grade || 'KG'} | Model ${meta.model} | ${totalMarks(items)} marks`, 10)
    line(40, 725, 555, 725)
    if (!key && pages.length === 0) {
      text(40, 708, 'Student Name: __________________________  Class: ________  Date: ________', 10)
      text(40, 692, `Teacher: ${ascii(meta.teacher || '________________').slice(0, 75)}`, 10)
      rect(465, 768, 90, 35)
      text(474, 780, `Score: ___ / ${totalMarks(items)}`, 10, true)
      y = 669
    } else y = 705
    text(40, y, key ? 'Correct answers' : 'Choose the correct answer.', 10, true)
    y -= 20
  }
  function finish() {
    line(40, 46, 555, 46)
    text(
      40,
      33,
      images.some(Boolean)
        ? 'Twemoji (c) Twitter & contributors, resized | github.com/jdecked/twemoji | creativecommons.org/licenses/by/4.0/'
        : 'English Teacher Hub',
      7,
    )
    text(490, 33, `Page ${pages.length + 1}`, 8)
    pages.push(cmd.join('\n'))
  }
  start()
  let per = Math.max(1, Number(meta.per) || 20),
    onPage = 0
  items.forEach((q, i) => {
    const img = images[i],
      ih = img ? Math.round(img.height * 0.75) + 18 : 0
    let question = wrap(
      key
        ? i + 1 + '. ' + 'ABCD'[q.options.indexOf(q.correct)] + ' - ' + q.correct
        : i + 1 + '. ' + q.question + ' [' + weight(q) + ']',
      50,
    )
    const opts = q.options.map((o, j) => 'ABCD'[j] + '. ' + o)
    const short = opts.every((o) => ascii(o).length <= 13)
    const rows = key ? [] : short ? [opts] : [opts.slice(0, 2), opts.slice(2)]
    const height =
      ih +
      question.length * 12 +
      rows.reduce((n, r) => n + Math.max(...r.map((o) => wrap(o, short ? 13 : 26).length)) * 11, 0) +
      9
    if (onPage && (y - height < 58 || onPage >= per)) {
      finish()
      start()
      onPage = 0
    }
    if (img) {
      resources.at(-1).push(i)
      y -= ih - 14
      cmd.push(
        '/Figure << /Alt (' +
          esc(img.alt) +
          ') >> BDC q ' +
          (img.width * 0.75).toFixed(2) +
          ' 0 0 ' +
          (img.height * 0.75).toFixed(2) +
          ' 44 ' +
          y +
          ' cm /I' +
          i +
          ' Do Q EMC',
      )
      y -= 14
    }
    for (let t of question) {
      text(40, y, t, 10, true)
      y -= 12
    }
    for (let r of rows) {
      let lines = r.map((o) => wrap(o, short ? 13 : 26))
      for (let j = 0; j < lines.length; j++)
        lines[j].forEach((t, k) => text(48 + j * (short ? 127 : 254), y - k * 11, t, 9))
      y -= Math.max(...lines.map((a) => a.length)) * 11
    }
    y -= 9
    onPage++
  })
  finish()
  let objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ]
  let ids = []
  const refs = images.map((img) => {
    if (!img) return 0
    const hex = Array.from(img.bytes, (b) => b.toString(16).padStart(2, '0')).join('') + '>'
    return objects.push(
      `<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length ${hex.length} >>\nstream\n${hex}\nendstream`,
    )
  })
  for (let stream of pages) {
    const ref = resources[ids.length].map((i) => '/I' + i + ' ' + refs[i] + ' 0 R').join(' ')
    let id = objects.length + 1
    ids.push(id)
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << ${ref} >> /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${id + 1} 0 R >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    )
  }
  objects[1] = `<< /Type /Pages /Count ${ids.length} /Kids [${ids.map((i) => i + ' 0 R').join(' ')}] >>`
  let pdf = '%PDF-1.4\n',
    offsets = [0]
  objects.forEach((o, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  let x = pdf.length
  pdf +=
    `xref\n0 ${offsets.length}\n0000000000 65535 f \n` +
    offsets
      .slice(1)
      .map((o) => String(o).padStart(10, '0') + ' 00000 n \n')
      .join('') +
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`
  return pdf
}
export function downloadPDF(items, meta, key, images) {
  let url = URL.createObjectURL(new Blob([makePDF(items, meta, key, images)], { type: 'application/pdf' }))
  let a = document.createElement('a')
  a.href = url
  a.download = key ? 'Answer-Key.pdf' : 'English-Exam.pdf'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
