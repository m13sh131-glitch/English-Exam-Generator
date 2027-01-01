// Snapshot only the public, already paginated view. No project data or answer fields.
export function snapshot(root, css, size) {
  const sheets = [...root.querySelectorAll('.folio')]
  if (!sheets.length) throw Error('Wait for the layout to finish.')
  return {
    css,
    size,
    pages: sheets.map((sheet) => {
      const node = sheet.cloneNode(true)
      node.lang = 'en'
      for (const el of node.querySelectorAll('.object, .block, h2, strong, td, .mast span')) {
        if (/^[^a-zA-Z\u0600-\u06ff]*[\u0600-\u06ff]/.test(el.textContent)) el.lang = 'ar'
        el.style.unicodeBidi = 'plaintext'
      }
      node.querySelector('.drawing')?.classList.remove('guides')
      const columns = [...node.querySelectorAll('.blocks')].map((column) =>
        [...column.children].map((block) => {
          const i = Number(block.dataset.block)
          for (const attr of [...block.attributes]) block.removeAttribute(attr.name)
          block.className = 'block'
          return i
        }),
      )
      return { node, columns, sheet }
    }),
  }
}

export function html({ css, pages }) {
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Teacher Hub</title><style>body{margin:0}' +
    css +
    '</style>' +
    pages.map(({ node }) => node.outerHTML).join('')
  )
}

export function printPages(plan) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;left:-200vw;width:1200px;height:900px'
  frame.onload = async () => {
    try {
      await Promise.all([...frame.contentDocument.images].map((img) => img.decode()))
      await frame.contentDocument.fonts.ready
      frame.contentWindow.focus()
      frame.contentWindow.print()
    } finally {
      setTimeout(() => frame.remove(), 60000)
    }
  }
  frame.srcdoc = html(plan)
  document.body.append(frame)
}

// Render the exact page markup in an isolated SVG. Every image is a validated data URL.
// A single reusable canvas bounds pixel memory even for a 100-page exam.
async function jpeg(node, css, canvas) {
  const body = new XMLSerializer().serializeToString(node)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width / 2} ${canvas.height / 2}"><style>${css}</style><foreignObject width="100%" height="100%">${body}</foreignObject></svg>`
  const image = new Image()
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  await image.decode()
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.94))
  if (!blob || blob.type !== 'image/jpeg') throw Error('Use Print / PDF in this browser.')
  return blob
}

// Collect only the rendered page, never the underlying editable project or its keys.
// Normalize to the page rectangle so both preview zoom and off-screen export work.
function wordsOn(sheet) {
  const page = sheet.getBoundingClientRect()
  const words = [],
    range = document.createRange()
  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const { index, 0: word } of node.data.matchAll(/\S+/gu)) {
      range.setStart(node, index)
      range.setEnd(node, index + word.length)
      const rect = range.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      words.push({
        word,
        x: (rect.left - page.left) / page.width,
        y: (rect.top - page.top + rect.height * 0.8) / page.height,
        width: rect.width / page.width,
        height: (rect.height * 0.85) / page.height,
      })
    }
  }
  return words
}

const hex = (n) => n.toString(16).padStart(4, '0')
function searchLayer(words, chars, w, h) {
  const lines = ['BT /Search 1 Tf 3 Tr']
  for (const { word, x, y, width, height } of words) {
    const points = [...word]
    const ids = points
      .map((c) => {
        if (!chars.has(c)) {
          if (chars.size >= 65534) throw Error('Too many distinct characters. Use browser print.')
          chars.set(c, hex(chars.size + 1))
        }
        return chars.get(c)
      })
      .join('')
    const coords = [(width * w) / points.length, 0, 0, height * h, x * w, (1 - y) * h].map((n) =>
      n.toFixed(3),
    )
    lines.push(coords.join(' ') + ' Tm <' + ids + '> Tj')
  }
  return lines.join('\n') + '\nET'
}

function fontObjects(object, id, chars) {
  // Invisible monospaced search cells with a UTF-16BE ToUnicode map. Visible
  // shaping and all artwork stay in the same browser-rendered page image.
  const system = '/CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >>'
  const map = [
    '/CIDInit /ProcSet findresource begin 12 dict begin begincmap',
    system + ' def',
    '/CMapName /TeacherHub def /CMapType 2 def',
    '1 begincodespacerange <0000> <ffff> endcodespacerange',
  ]
  const entries = [...chars].map(
    ([c, code]) =>
      '<' +
      code +
      '> <' +
      c
        .split('')
        .map((unit) => hex(unit.charCodeAt(0)))
        .join('') +
      '>',
  )
  for (let i = 0; i < entries.length; i += 100) {
    const batch = entries.slice(i, i + 100)
    map.push(batch.length + ' beginbfchar', ...batch, 'endbfchar')
  }
  map.push('endcmap CMapName currentdict /CMap defineresource pop end end')
  const cmap = map.join('\n')
  object(
    `<< /Type /Font /Subtype /Type0 /BaseFont /Arial /Encoding /Identity-H /DescendantFonts [${id + 1} 0 R] /ToUnicode ${id + 3} 0 R >>`,
  )
  object(
    `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Arial ${system} /FontDescriptor ${id + 2} 0 R /DW 1000 /CIDToGIDMap /Identity >>`,
  )
  object(
    '<< /Type /FontDescriptor /FontName /Arial /Flags 32 /FontBBox [0 -200 1000 850] /ItalicAngle 0 /Ascent 850 /Descent -200 /CapHeight 700 /StemV 80 >>',
  )
  object(`<< /Length ${cmap.length} >>\nstream\n${cmap}\nendstream`)
}

export async function visualPDF({ css, size, pages }) {
  const canvas = document.createElement('canvas')
  const [w, h] = size.map((mm) => ((mm * 72) / 25.4).toFixed(3))
  ;[canvas.width, canvas.height] = size.map((mm) => Math.ceil((mm * 192) / 25.4))
  // Binary JPEG streams avoid hex expansion. All structural strings are ASCII.
  const chunks = ['%PDF-1.4\n'],
    offsets = [0]
  let length = chunks[0].length
  function object(...parts) {
    offsets.push(length)
    for (const part of [offsets.length - 1 + ' 0 obj\n', ...parts, '\nendobj\n']) {
      length += typeof part === 'string' ? part.length : part.size
      chunks.push(part)
    }
  }
  object('<< /Type /Catalog /Pages 2 0 R >>')
  object(
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}] >>`,
  )
  const font = 3 + pages.length * 3,
    chars = new Map()
  const layers = pages.map(({ sheet }) => searchLayer(wordsOn(sheet), chars, w, h))
  for (const [i, { node }] of pages.entries()) {
    const image = await jpeg(node, css, canvas)
    const id = offsets.length
    const commands = `q ${w} 0 0 ${h} 0 0 cm /Sheet Do Q\n${layers[i]}`
    object(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /Font << /Search ${font} 0 R >> /XObject << /Sheet ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
    )
    object(`<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`)
    object(
      `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>\nstream\n`,
      image,
      '\nendstream',
    )
  }
  fontObjects(object, font, chars)
  chunks.push(
    `xref\n0 ${offsets.length}\n0000000000 65535 f \n`,
    ...offsets.slice(1).map((n) => String(n).padStart(10, '0') + ' 00000 n \n'),
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`,
  )
  return new Blob(chunks, { type: 'application/pdf' })
}
