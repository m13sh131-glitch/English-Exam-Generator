import { imageURL } from '../shared/media.js'
import { escape as e } from '../engine.js'
import { credit } from '../shared/packages.js'
import { download } from '../shared/storage.js'

export async function raster(items) {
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
    para(`Grade ${meta.grade || 'KG'} | Model ${meta.model} | ${items.length} marks`) +
    para(key ? 'Answer Key' : 'Student Name: ____________________   Class: __________')
  items.forEach((q, j) => {
    const i = j + 1,
      img = images[j]
    content += para(i + '. ' + q.question, true)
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
  files['[Content_Types].xml'] =
    `<Types xmlns="${schema}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`
  files['_rels/.rels'] = links([[1, 'officeDocument', 'word/document.xml']])
  files['word/_rels/document.xml.rels'] = links(rels)
  files['word/document.xml'] =
    `<w:document xmlns:w="${schema}wordprocessingml/2006/main" xmlns:r="${rel}" xmlns:wp="${drawing}wordprocessingDrawing" xmlns:a="${drawing}main" xmlns:pic="${drawing}picture"><w:body>${content}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>`
  download(key ? 'Answer-Key.docx' : 'English-Exam.docx', zip(files))
}
