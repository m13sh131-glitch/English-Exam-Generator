import { weight, totalMarks } from '../shared/assessment.js'
import { imageURL } from '../shared/media.js'
import { escape as e } from '../engine.js'
import { credit } from '../shared/packages.js'
import { download } from '../shared/storage.js'

export async function raster(items, mono = false) {
  const output = []
  for (const { image: p } of items) {
    if (!p) {
      output.push(null)
      continue
    }
    const img = new Image()
    img.src = imageURL(p)
    await img.decode()
    const ratio = img.naturalWidth / img.naturalHeight
    const width = Math.min(300, ratio * p.size),
      height = width / ratio
    const cv = document.createElement('canvas')
    cv.width = Math.max(1, Math.round(width * 2.5))
    cv.height = Math.max(1, Math.round(height * 2.5))
    const ctx = cv.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, cv.width, cv.height)
    if (mono) ctx.filter = 'grayscale(1)'
    ctx.drawImage(img, 0, 0, cv.width, cv.height)
    const bytes = Uint8Array.from(atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]), (x) =>
      x.charCodeAt(0),
    )
    output.push({ width, height, bytes, w: cv.width, h: cv.height, alt: p.alt })
  }
  return output
}
const schema = 'http://schemas.openxmlformats.org/'
const rel = schema + 'officeDocument/2006/relationships'
const drawing = schema + 'drawingml/2006/'
const links = (rows) =>
  `<Relationships xmlns="${schema}package/2006/relationships">${rows.map(([id, kind, target]) => `<Relationship Id="r${id}" Type="${rel}/${kind}" Target="${target}"/>`).join('')}</Relationships>`
function inline(img, i) {
  const cx = Math.round(img.width * 9525),
    cy = Math.round(img.height * 9525)
  return `<w:p><w:pPr><w:keepNext/></w:pPr><w:r><w:drawing><wp:inline><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="Picture ${i}" descr="${e(img.alt)}"/><a:graphic><a:graphicData uri="${drawing}picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${i}" name="picture${i}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="r${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
}
export async function word(items, meta, zip, key = false) {
  const images = await raster(items),
    files = {},
    rels = []
  const para = (text, bold = false) =>
    `<w:p><w:pPr>${bold ? '<w:keepNext/>' : ''}<w:keepLines/></w:pPr><w:r>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${e(text)}</w:t></w:r></w:p>`
  let content =
    para(meta.school || 'School Name', true) +
    para(meta.title, true) +
    para(`Grade ${meta.grade || 'KG'} | Model ${meta.model} | ${totalMarks(items)} marks`) +
    para(key ? 'Answer Key' : 'Student Name: ____________________   Class: __________')
  items.forEach((q, j) => {
    const i = j + 1,
      img = images[j]
    content += para(i + '. ' + q.question + ' [' + weight(q) + ']', true)
    if (img) {
      const path = 'media/picture' + i + '.jpg'
      files['word/' + path] = img.bytes
      rels.push([i, 'image', path])
      content += inline(img, i)
    }
    content += para(
      key
        ? 'ABCD'[q.options.indexOf(q.correct)] + '. ' + q.correct
        : q.options.map((o, k) => 'ABCD'[k] + '. ' + o).join('     '),
    )
  })
  if (rels.length) content += para(credit)
  finish(
    files,
    rels,
    content,
    '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/>',
    zip,
    key,
  )
}

function finish(files, rels, content, page, zip, key, filename) {
  files['[Content_Types].xml'] =
    `<Types xmlns="${schema}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`
  files['_rels/.rels'] = links([[1, 'officeDocument', 'word/document.xml']])
  files['word/_rels/document.xml.rels'] = links(rels)
  files['word/document.xml'] =
    `<w:document xmlns:w="${schema}wordprocessingml/2006/main" xmlns:r="${rel}" xmlns:wp="${drawing}wordprocessingDrawing" xmlns:a="${drawing}main" xmlns:pic="${drawing}picture"><w:body>${content}<w:sectPr>${page}</w:sectPr></w:body></w:document>`
  download(filename || (key ? 'Answer-Key.docx' : 'English-Exam.docx'), zip(files))
}

// Follow the measured page and column membership. Native paragraphs stay editable in Word.
export async function designedWord(p, { pages, size }, zip, key) {
  const { items, layout } = p
  const extras = key ? [] : (layout.sheets || []).flat().filter((o) => o.image)
  const images = await raster([{ image: layout.logo }, ...items, ...extras], layout.mono)
  const files = {},
    rels = []
  const twips = (mm) => Math.round((mm * 1440) / 25.4)
  const [width, height] = size.map(twips)
  const margin = twips(layout.margin),
    available = width - margin * 2
  const font = layout.compact ? 20 : 22
  function para(text, bold = false, sz = font, props = '') {
    return `<w:p><w:pPr>${props}<w:spacing w:before="0" w:after="0" w:line="${sz * 12}" w:lineRule="atLeast"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:cs="Arial"/>${bold ? '<w:b/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${e(text).replace(/\r?\n/g, '</w:t><w:br/><w:t xml:space="preserve">')}</w:t></w:r></w:p>`
  }
  function picture(i, max, id = i) {
    const img = images[i]
    if (!img) return ''
    const path = 'media/picture' + i + '.jpg'
    files['word/' + path] = img.bytes
    rels.push([id, 'image', path])
    const factor = Math.min(1, max / (img.width * 15))
    return inline({ ...img, width: img.width * factor, height: img.height * factor }, id)
  }
  function table(rows, widths, border = false) {
    const lines = border
      ? '<w:tblBorders>' +
        ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
          .map((side) => `<w:${side} w:val="single" w:sz="4"/>`)
          .join('') +
        '</w:tblBorders>'
      : ''
    return `<w:tbl><w:tblPr><w:tblW w:w="${available}" w:type="dxa"/>${lines}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.map((row) => '<w:tr>' + widths.map((w, i) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${row[i] || '<w:p/>'}</w:tc>`).join('') + '</w:tr>').join('')}</w:tbl>`
  }
  const gap = twips(7)
  const col = layout.columns === 2 ? Math.floor((available - gap) / 2) : available
  function block(i) {
    const q = items[i]
    if (p.written)
      return (
        para(i + 1 + '. ' + q.category + '  [' + q.marks + ']', true) +
        para(q.question) +
        picture(i + 1, col - 240) +
        (!key ? q.options.map((v, k) => para('ABCDE'[k] + '. ' + v)).join('') : '') +
        (key
          ? para(q.correct, true)
          : para('', false, 32, '<w:pBdr><w:bottom w:val="dotted" w:sz="4"/></w:pBdr>').repeat(
              q.writingLines,
            ))
      )
    return (
      (q.section ? para(q.section, true) : '') +
      para(`${i + 1}. ${q.question}  [${q.marks}]`, true) +
      picture(i + 1, col - 240) +
      (key
        ? para('ABCD'[q.options.indexOf(q.correct)] + ' · ' + q.correct, true)
        : q.options
            .map((o, k) => '○ ' + 'ABCD'[k] + '. ' + o)
            .reduce(
              (out, choice, k, all) =>
                out +
                (layout.columns === 2 ? para(choice) : k % 2 ? '' : para(choice + '      ' + all[k + 1])),
              '',
            ) + para('', false, 32, '<w:pBdr><w:bottom w:val="dotted" w:sz="4"/></w:pBdr>').repeat(q.lines)) +
      para('', false, layout.compact ? 4 : 8)
    )
  }
  const content = pages
    .map(({ node, columns }, index) => {
      const head = node.querySelector('.mast')
      const logo = layout.logo ? twips(28) : 0
      const score = twips(35)
      let result =
        (index ? para('', false, 2, '<w:pageBreakBefore/>') : '') +
        table(
          [
            [
              ...(logo ? [picture(0, logo - 240, items.length + 1 + index)] : []),
              para(p.school) + para(head.querySelector('h2').textContent, true, 32) + para(p.teacher),
              para(head.querySelector('b').textContent, true),
            ],
          ],
          [...(logo ? [logo] : []), available - logo - score, score],
        )
      if (!index && !key) {
        result += para(head.nextElementSibling.textContent) + para(layout.instructions, true)
        const rows = [...node.querySelectorAll('tr')].map((row) =>
          [...row.cells].map((cell) => para(cell.textContent)),
        )
        if (rows.length) {
          const count = Math.max(...rows.map((row) => row.length))
          result += table(rows, Array(count).fill(Math.floor(available / count)), true)
        }
      }
      const parts = columns.map((indices) => indices.map(block).join(''))
      result += columns.length === 2 ? table([[parts[0], '', parts[1]]], [col, gap, col]) : parts[0] || ''
      const board = node.querySelector('.drawing')
      if (board) {
        // Keep writing prompts editable in Word. Coordinates apply only to fixed-layout formats.
        const objects = layout.sheets[Number(board.dataset.sheet)]
        for (const obj of [...objects].sort((a, b) => a.y - b.y || a.x - b.x)) {
          if (obj.kind === 'Text') result += para(obj.text)
          else if (obj.kind === 'Picture') {
            const n = items.length + 1 + extras.indexOf(obj)
            result += picture(n, (available * obj.w) / 100, items.length + pages.length + n + 1)
          } else if (obj.kind === 'Table') {
            const rows = obj.text.split('\n').map((r) => r.split('|').map((c) => para(c)))
            const count = Math.max(...rows.map((row) => row.length))
            result += table(rows, Array(count).fill(Math.floor(available / count)), true)
          } else if (obj.kind === 'Writing lines')
            result += para('', false, 32, '<w:pBdr><w:bottom w:val="dotted" w:sz="4"/></w:pBdr>').repeat(
              Math.max(1, Math.round(obj.h / 6)),
            )
          else result += para(obj.kind === 'Ellipse' ? '◯' : '□', false, 40)
        }
      }
      return (
        result +
        para([...node.querySelectorAll('.foot span')].map((s) => s.textContent).join('   '), false, 16)
      )
    })
    .join('')
  finish(
    files,
    rels,
    content,
    `<w:pgSz w:w="${width}" w:h="${height}" w:orient="${layout.landscape ? 'landscape' : 'portrait'}"/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="0" w:footer="0" w:gutter="0"/>`,
    zip,
    key,
  )
}

// Arabic materials use the same image packing and relationships as the exam writer.
export async function arabicWord(title, rows, mono, zip) {
  const files = {},
    rels = []
  const paragraph = (text, size = 34) =>
    '<w:p><w:pPr><w:bidi/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:cs="Arial"/><w:rtl/><w:szCs w:val="' +
    size +
    '"/><w:sz w:val="' +
    size +
    '"/></w:rPr><w:t xml:space="preserve">' +
    e(text) +
    '</w:t></w:r></w:p>'
  let content = paragraph(title, 46)
  for (const row of rows) {
    if (row.image) {
      const i = rels.length + 1,
        path = 'media/picture' + i + '.jpg'
      const [img] = await raster([{ image: { data: row.image, alt: row.alt, size: 68 } }], mono)
      files['word/' + path] = img.bytes
      rels.push([i, 'image', path])
      content += inline(img, i)
    }
    content += paragraph(row.text)
  }
  finish(
    files,
    rels,
    content,
    '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="750" w:right="750" w:bottom="750" w:left="750"/>',
    zip,
    false,
    'Arabic-Phonics.docx',
  )
}
