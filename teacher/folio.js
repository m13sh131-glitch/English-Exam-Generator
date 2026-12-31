// Snapshot only the public, already paginated view. No project data or answer fields.
export function snapshot(root, css, size) {
  const sheets = [...root.querySelectorAll('.folio')]
  if (!sheets.length) throw Error('Wait for the layout to finish.')
  return {
    css,
    size,
    pages: sheets.map((sheet) => {
      const node = sheet.cloneNode(true)
      const columns = [...node.querySelectorAll('.blocks')].map((column) =>
        [...column.children].map((block) => {
          const i = Number(block.dataset.block)
          for (const attr of [...block.attributes]) block.removeAttribute(attr.name)
          block.className = 'block'
          return i
        }),
      )
      return { node, columns }
    }),
  }
}

export function html({ css, pages }) {
  return (
    '<!doctype html><meta charset="utf-8"><title>Teacher Hub</title><style>body{margin:0}' +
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
  for (const { node } of pages) {
    const image = await jpeg(node, css, canvas)
    const id = offsets.length
    const commands = `q ${w} 0 0 ${h} 0 0 cm /Sheet Do Q`
    object(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Sheet ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
    )
    object(`<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`)
    object(
      `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>\nstream\n`,
      image,
      '\nendstream',
    )
  }
  chunks.push(
    `xref\n0 ${offsets.length}\n0000000000 65535 f \n`,
    ...offsets.slice(1).map((n) => String(n).padStart(10, '0') + ' 00000 n \n'),
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`,
  )
  return new Blob(chunks, { type: 'application/pdf' })
}
