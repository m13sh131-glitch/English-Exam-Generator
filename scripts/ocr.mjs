import { spawn } from 'node:child_process'
let busy = false
export async function recognize(req, res) {
  const end = (status, body = '') => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(body)
  }
  if (
    req.headers.origin !== 'http://127.0.0.1:8137' ||
    req.headers['content-type'] !== 'image/png' ||
    !/^\/ocr\/(eng|ara)$/.test(req.url)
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
    const child = spawn('tesseract', ['stdin', 'stdout', '-l', req.url.slice(5)], {
      timeout: 30000,
      stdio: ['pipe', 'pipe', 'ignore'],
    })
    res.once('close', () => child.kill())
    let text = ''
    child.stdout.setEncoding('utf8').on('data', (s) => (text = (text + s).slice(0, 60001)))
    child.stdin.on('error', () => {})
    child.stdin.end(data)
    const code = await new Promise((resolve, reject) => {
      child.once('error', reject)
      child.once('close', resolve)
    })
    end(code === 0 ? 200 : 422, code === 0 ? text : '')
  } catch {
    end(503)
  } finally {
    busy = false
  }
}
