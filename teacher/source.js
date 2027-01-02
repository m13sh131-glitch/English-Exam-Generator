// Read only the main part and bounded internal raster media. Never resolve external links.
export async function wordXML(buffer, signal, media) {
  const view = new DataView(buffer),
    bytes = new Uint8Array(buffer),
    u16 = (i) => view.getUint16(i, true),
    u32 = (i) => view.getUint32(i, true)
  let end = bytes.length - 22
  while (end >= 0 && end >= bytes.length - 65557 && u32(end) !== 0x06054b50) end--
  if (end < 0 || end < bytes.length - 65557 || u16(end + 10) > 2048 || u32(end + 16) + u32(end + 12) !== end)
    throw Error('Invalid or oversized Word archive.')
  const pictures = []
  let pos = u32(end + 16),
    part
  for (let i = 0; i < u16(end + 10); i++) {
    if (u32(pos) !== 0x02014b50) throw Error('Invalid ZIP directory.')
    const name = new TextDecoder().decode(bytes.subarray(pos + 46, pos + 46 + u16(pos + 28)))
    if (name === 'word/document.xml') {
      if (part) throw Error('Ambiguous Word file.')
      part = pos
    } else if (media && pictures.length < 8 && /^word\/media\/[\w.-]{1,100}\.(?:jpe?g|png)$/i.test(name)) {
      pictures.push({ name, pos })
    }
    pos += 46 + u16(pos + 28) + u16(pos + 30) + u16(pos + 32)
  }
  if (part == null || pos !== end) throw Error('Missing Word document.')
  async function unpack(part) {
    const p = u32(part + 42),
      packed = u32(part + 20),
      size = u32(part + 24),
      method = u16(part + 10)
    const start = p + 30 + u16(p + 26) + u16(p + 28)
    if (
      u32(p) !== 0x04034b50 ||
      start + packed > u32(end + 16) ||
      size > 4_000_000 ||
      u16(part + 8) & 1 ||
      ![0, 8].includes(method)
    )
      throw Error('Unsupported or oversized Word document.')
    let stream = new Blob([bytes.subarray(start, start + packed)]).stream()
    if (method === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'))
    const reader = stream.getReader(),
      out = new Uint8Array(size)
    let n = 0,
      crc = -1
    try {
      while (true) {
        signal?.throwIfAborted()
        const { value, done } = await reader.read()
        if (done) break
        if (n + value.length > size) throw Error('Invalid expanded size.')
        out.set(value, n)
        n += value.length
        for (const b of value) {
          crc ^= b
          for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
        }
      }
    } finally {
      await reader.cancel()
    }
    if (n !== size || ~crc >>> 0 !== u32(part + 16)) throw Error('Damaged Word content.')
    return out
  }
  const xml = new TextDecoder('utf-8', { fatal: true }).decode(await unpack(part))
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('Unsafe XML.')
  let budget = 8000000
  for (const { name, pos } of pictures) {
    const size = u32(pos + 24)
    if (size > budget || size > 4000000) continue
    budget -= size
    try {
      const bytes = await unpack(pos)
      const [w, h] = imageBounds(bytes)
      if (w * h > 4000000) continue
      const bitmap = await createImageBitmap(new Blob([bytes]))
      try {
        signal?.throwIfAborted()
        media(bitmap, name)
      } finally {
        bitmap.close()
      }
    } catch {
      signal?.throwIfAborted()
    }
  }
  return xml
}
function docxText(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'document')
    throw Error('Invalid document XML.')
  const all = (node, name) => Array.from(node.getElementsByTagNameNS('*', name))
  const text = (node) =>
    all(node, 't')
      .map((el) => el.textContent)
      .join('')
  return all(doc, 'p')
    .map((p) => {
      const row = p.closest('tr')
      if (row) return row.querySelector('p') === p ? all(row, 'tc').map(text).join(' | ') : ''
      const style = all(p, 'pStyle')[0]?.getAttribute('w:val') || ''
      return (/^(Heading|Title)/i.test(style) ? '# ' : '') + text(p)
    })
    .filter(Boolean)
    .join('\n\n')
}
export function chapters(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/(?=^(?:#{1,6}\s+|(?:Chapter|Unit|Lesson|الوحدة|الدرس)\s+\S+))/gimu)
    .map((t) => t.trim())
    .filter(Boolean)
}
export function pageList(input, total) {
  if (!input.trim()) return Array.from({ length: Math.min(total, 100) }, (_, i) => i + 1)
  const out = new Set()
  for (const part of input.split(',')) {
    const m = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part)
    if (!m || +m[1] < 1 || +(m[2] || m[1]) > total || +m[2] < +m[1])
      throw Error('Check page range. This PDF has ' + total + ' pages.')
    for (let n = +m[1]; n <= +(m[2] || m[1]); n++) {
      out.add(n)
      if (out.size > 100) throw Error('Choose at most 100 pages.')
    }
  }
  return [...out]
}
function approveOCR(message) {
  if (location.origin !== 'http://127.0.0.1:8137')
    throw Error('Local OCR needs npm run ocr on this computer. You can also paste a transcript.')
  return confirm(message)
}
// Reject oversized image headers before invoking a native bitmap decoder.
export function imageBounds(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let w = 0,
    h = 0
  if (
    bytes.length >= 24 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(4) === 0x0d0a1a0a &&
    view.getUint32(12) === 0x49484452
  ) {
    w = view.getUint32(16)
    h = view.getUint32(20)
  } else if (bytes.length >= 4 && view.getUint16(0) === 0xffd8) {
    let i = 2
    while (i + 8 < bytes.length && bytes[i] === 255) {
      while (bytes[i] === 255) i++
      const marker = bytes[i++]
      if (marker === 0xda || marker === 0xd9 || i + 7 > bytes.length) break
      const size = view.getUint16(i)
      if (size < 2) break
      if ([0xc0, 0xc1, 0xc2].includes(marker)) {
        h = view.getUint16(i + 3)
        w = view.getUint16(i + 5)
        break
      }
      i += size
    }
  }
  if (!w || !h || w > 12000 || h > 12000 || w * h > 24000000)
    throw Error('Choose a valid PNG or JPEG under 24 megapixels.')
  return [w, h]
}

function preview(panel, canvas, label, limit = 6) {
  const thumb = document.createElement('canvas')
  const ratio = Math.min(1, 320 / Math.max(canvas.width, canvas.height))
  thumb.width = Math.max(1, Math.round(canvas.width * ratio))
  thumb.height = Math.max(1, Math.round(canvas.height * ratio))
  thumb.getContext('2d').drawImage(canvas, 0, 0, thumb.width, thumb.height)
  thumb.setAttribute('role', 'img')
  thumb.setAttribute('aria-label', label)
  const figure = document.createElement('figure'),
    caption = document.createElement('figcaption')
  caption.textContent = label
  figure.append(thumb, caption)
  panel.append(figure)
  // Keep just the latest six previews, never all decoded full-size pages.
  if (panel.childElementCount > limit) panel.firstElementChild.remove()
  return caption
}
async function recognize(canvas, language, signal, caption) {
  const body = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!body || body.size > 16_000_000) throw Error('Image too large for local OCR.')
  const res = await fetch('/ocr/' + language, { method: 'POST', signal, body })
  if (!res.ok)
    throw Error('Start npm run ocr with Tesseract and the chosen language installed, or paste text.')
  const score = res.headers.get('X-OCR-Confidence'),
    low = res.headers.get('X-OCR-Uncertain')
  caption.textContent +=
    ' · OCR ' +
    (score === null ? 'unrated' : score + ' / 100') +
    (Number(low) > 0 ? ' · Check low-confidence words (' + low + ')' : ' · Review before use')
  return (await res.text()).trim()
}
async function scannedPage(page, language, signal, panel) {
  const original = page.getViewport({ scale: 1 })
  const scale = Math.min(3, (language ? 2399 : 320) / Math.max(original.width, original.height))
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const render = page.render({ canvasContext: canvas.getContext('2d'), viewport })
  const cancel = () => render.cancel()
  signal.addEventListener('abort', cancel, { once: true })
  try {
    await render.promise
    signal.throwIfAborted()
    const caption = preview(panel, canvas, 'Page ' + page.pageNumber)
    if (language) return await recognize(canvas, language, signal, caption)
  } finally {
    signal.removeEventListener('abort', cancel)
    canvas.width = canvas.height = 0
  }
}
// Keep original order unless two non-overlapping, full-height text columns are evident.
export function readingOrder(items, width) {
  const runs = items.filter((r) => r.str?.trim())
  if (runs.length < 6 || runs.length > 5000 || runs.some((r) => r.transform[1] || r.transform[2]))
    return items
  const left = runs.filter((r) => r.transform[4] + r.width <= width * 0.48)
  const right = runs.filter((r) => r.transform[4] >= width * 0.52)
  if (Math.min(left.length, right.length) < 3 || left.length + right.length !== runs.length) return items
  const ys = (a) => a.map((r) => r.transform[5])
  if (
    Math.min(Math.max(...ys(left)), Math.max(...ys(right))) <=
    Math.max(Math.min(...ys(left)), Math.min(...ys(right)))
  )
    return items
  const columns = runs.filter((r) => r.dir === 'rtl').length > runs.length / 2 ? [right, left] : [left, right]
  return columns.flatMap((a) =>
    a
      .sort((x, y) => y.transform[5] - x.transform[5])
      .map((r, i) => ({ ...r, hasEOL: i === a.length - 1 || r.hasEOL })),
  )
}
async function extract(file, pages, language, signal, progress, mode, missing, panel, gallery) {
  const media = (bitmap, label) => {
    if (gallery.childElementCount >= 8 || !bitmap?.width || bitmap.width * bitmap.height > 4000000) return
    const caption = preview(
      gallery,
      bitmap,
      file.name.slice(0, 120) + ' · ' + label + ' · Review rights before reuse',
      8,
    )
    const canvas = caption.previousElementSibling
    const link = document.createElement('a')
    link.download = 'Source-' + gallery.childElementCount + '.png'
    link.textContent = ' PNG'
    link.href = canvas.toDataURL()
    caption.append(link)
  }
  if (!file || !file.size || file.size > 16_000_000) throw Error('Choose a file under 16 MB.')
  if (/\.(txt|md|markdown)$/i.test(file.name)) return file.slice(0, 260000).text()
  if (/\.docx$/i.test(file.name)) return docxText(await wordXML(await file.arrayBuffer(), signal, media))
  if (/\.(png|jpe?g)$/i.test(file.name)) {
    if (!approveOCR('Read this image with Tesseract on this computer?')) throw Error('OCR cancelled.')
    imageBounds(new Uint8Array(await file.slice(0, 1048576).arrayBuffer()))
    signal.throwIfAborted()
    const img = await createImageBitmap(file)
    const canvas = document.createElement('canvas'),
      scale = Math.min(1, 2400 / Math.max(img.width, img.height))
    canvas.width = img.width * scale
    canvas.height = img.height * scale
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    img.close()
    return recognize(canvas, language, signal, preview(panel, canvas, 'Image'))
  }
  if (!/\.pdf$/i.test(file.name)) throw Error('Choose PDF, DOCX, Markdown, plain text, PNG or JPEG.')
  const pdf = await import('../reader.js')
  pdf.GlobalWorkerOptions.workerSrc = new URL('../worker.js', import.meta.url).href
  signal.throwIfAborted()
  const data = await file.arrayBuffer()
  signal.throwIfAborted()
  const task = pdf.getDocument({ data, isEvalSupported: false, stopAtErrors: true, maxImageSize: 16000000 })
  const stop = () => task.destroy()
  signal.addEventListener('abort', stop, { once: true })
  try {
    const doc = await task.promise
    let text = ''
    const selected = pageList(pages, doc.numPages)
    let permitted = false
    for (const i of selected) {
      signal.throwIfAborted()
      progress('Reading page ' + i + ' of ' + doc.numPages)
      const page = await doc.getPage(i)
      try {
        signal.throwIfAborted()
        let content =
          mode === 'force'
            ? ''
            : readingOrder((await page.getTextContent()).items, page.getViewport({ scale: 1 }).width)
                .map((item) => (item.str || '') + (item.hasEOL ? '\n' : ' '))
                .join('')
                .trim()
        let label = ''
        if (!content && mode !== 'off') {
          signal.throwIfAborted()
          if (!permitted) {
            permitted = approveOCR(
              'Use local Tesseract for ' +
                (mode === 'force' ? 'all selected pages' : 'pages without selectable text') +
                ' in this PDF? Up to ' +
                selected.length +
                ' pages. Review the transcription before use.',
            )
            if (!permitted) throw Error('OCR cancelled. Your source is unchanged.')
          }
          progress('Local OCR · page ' + i + ' of ' + doc.numPages)
          content = await scannedPage(page, language, signal, panel)
          label = ' · OCR'
        } else {
          // A missing font or bad page image must not discard usable extracted text.
          try {
            await scannedPage(page, null, signal, panel)
          } catch {
            signal.throwIfAborted()
          }
        }
        if (gallery.childElementCount < 8) {
          try {
            const { fnArray, argsArray } = await page.getOperatorList()
            for (let k = 0; k < Math.min(50000, fnArray.length) && gallery.childElementCount < 8; k++) {
              if (fnArray[k] !== pdf.OPS.paintImageXObject) continue
              const id = argsArray[k][0]
              const store = id.startsWith('g_') ? page.commonObjs : page.objs
              if (!store.has(id)) continue
              const img = store.get(id)
              if (!img || img.width * img.height > 4000000) continue
              const label = 'Page ' + i + ' · ' + id
              if (img.bitmap) media(img.bitmap, label)
              else if (img.data && [2, 3].includes(img.kind)) {
                const canvas = document.createElement('canvas')
                canvas.width = img.width
                canvas.height = img.height
                const ctx = canvas.getContext('2d')
                const rgba = ctx.createImageData(img.width, img.height)
                for (let j = 0, z = 0; j < rgba.data.length; j += 4) {
                  for (let c = 0; c < 3; c++) rgba.data[j + c] = img.data[z++]
                  rgba.data[j + 3] = img.kind === 3 ? img.data[z++] : 255
                }
                ctx.putImageData(rgba, 0, 0)
                media(canvas, label)
                canvas.width = 0
              }
            }
          } catch {
            signal.throwIfAborted()
          }
        }
        if (content) text += '# Page ' + i + label + '\n' + content + '\n\n'
        else missing.push(i)
      } finally {
        page.cleanup()
      }
      if (text.length > 60000) break
    }
    return text
  } finally {
    signal.removeEventListener('abort', stop)
    await task.destroy()
  }
}
export async function ingest(f, signal) {
  const $ = (id) => document.getElementById(id),
    status = $('statusLab'),
    progress = (s) => (status.textContent = s)
  progress('Reading locally…')
  try {
    const missing = [],
      panel = $('sourcePreviews')
    panel.replaceChildren()
    $('sourceMedia')?.remove()
    const gallery = document.createElement('section')
    gallery.id = 'sourceMedia'
    panel.after(gallery)
    const text = await extract(
      f,
      $('pages').value,
      $('ocrLang').value,
      signal,
      progress,
      $('ocrMode').value,
      missing,
      panel,
      gallery,
    )
    if (signal.aborted || !status.isConnected) return
    if (!text.trim()) throw Error('No readable text. Try local PDF OCR or paste the passage.')
    const list = chapters(text.slice(0, 60000)),
      select = $('chapter')
    select.replaceChildren(
      new Option('All sections', ''),
      ...list.map((s, i) => new Option(s.split('\n')[0].slice(0, 72), i)),
    )
    select.onchange = () => {
      $('source').value = select.value === '' ? list.join('\n\n').slice(0, 60000) : list[+select.value]
      $('source').dataset.source = f.name.slice(0, 120)
      $('drafts').replaceChildren()
      progress(
        'Check the text and headings before drafting.' +
          (missing.length ? ' No text on pages ' + missing.join(', ') + '.' : '') +
          (text.length > 60000 ? ' Truncated at 60,000 characters.' : ''),
      )
    }
    select.onchange()
  } catch (err) {
    if (!signal.aborted) progress(err.message)
  }
}
