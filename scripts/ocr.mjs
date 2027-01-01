import { spawn } from 'node:child_process'
// Mean of recognized word confidences, never a probability of correctness.
export function transcript(tsv) {
  let total = 0,
    words = 0,
    uncertain = 0,
    line = '',
    text = ''
  for (const row of tsv.split(/\r?\n/)) {
    const fields = row.split('\t')
    if (fields[0] !== '5' || fields.length < 12) continue
    const value = fields.slice(11).join(' ').trim(),
      score = Number(fields[10])
    if (!value || !Number.isFinite(score) || score < 0 || score > 100) continue
    const id = fields.slice(1, 5).join('.')
    text += (line === id ? ' ' : line ? '\n' : '') + value
    if (text.length > 60000) throw RangeError('Oversized OCR transcript.')
    line = id
    words++
    total += score
    if (score < 70) uncertain++
  }
  return { text, confidence: words ? Math.round(total / words) : 0, uncertain }
}
let busy = false
export async function recognize(req, res) {
  const end = (status, body = '') => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(body)
  }
  if (
    req.headers.origin !== 'http://127.0.0.1:8137' ||
    req.headers['content-type'] !== 'image/png' ||
    !/^\/ocr\/(eng|ara|eng\+ara)$/.test(req.url)
  )
    return end(403)
  if (busy) return end(429)
  busy = true
  try {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      if ((size += chunk.length) > 16_000_000) return end(413)
      chunks.push(chunk)
    }
    const data = Buffer.concat(chunks)
    if (
      size < 33 ||
      !data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ||
      data.readUInt32BE(8) !== 13 ||
      data.toString('ascii', 12, 16) !== 'IHDR' ||
      !data.readUInt32BE(16) ||
      !data.readUInt32BE(20) ||
      data.readUInt32BE(16) > 2400 ||
      data.readUInt32BE(20) > 2400
    )
      return end(400)
    const child = spawn(
      'tesseract',
      ['stdin', 'stdout', '-l', req.url.slice(5), '-c', 'tessedit_create_tsv=1'],
      {
        timeout: 30000,
        stdio: ['pipe', 'pipe', 'ignore'],
      },
    )
    res.once('close', () => child.kill())
    let text = ''
    child.stdout.setEncoding('utf8').on('data', (s) => (text = (text + s).slice(0, 2000001)))
    child.stdin.on('error', () => {})
    child.stdin.end(data)
    const code = await new Promise((resolve, reject) => {
      child.once('error', reject)
      child.once('close', resolve)
    })
    if (code !== 0) return end(422)
    if (text.length > 2000000) return end(413)
    const result = transcript(text)
    res.setHeader('X-OCR-Confidence', String(result.confidence))
    res.setHeader('X-OCR-Uncertain', String(result.uncertain))
    end(200, result.text)
  } catch (error) {
    end(error instanceof RangeError ? 413 : 503)
  } finally {
    busy = false
  }
}
