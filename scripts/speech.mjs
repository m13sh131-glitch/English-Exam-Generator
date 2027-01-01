import { spawn } from 'node:child_process'
import { access } from 'node:fs/promises'
import { join } from 'node:path'

// A single local decoder, fixed file names and signed PCM. No URLs, containers,
// client-supplied filters, system shell, temporary audio files or transcripts.
let busy = false
export async function speech(req, res) {
  const end = (code, text = '') => {
    if (res.destroyed) return
    res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(text)
  }
  if (
    req.method !== 'POST' ||
    req.headers.origin !== 'http://127.0.0.1:8137' ||
    req.headers['content-type'] !== 'application/octet-stream'
  )
    return end(403)
  if (busy) return end(429)
  const length = Number(req.headers['content-length'])
  if (!Number.isInteger(length) || length < 3200 || length > 1920000 || length % 2) return end(413)
  const cwd = process.env.ETH_SPEECH_DIR
  if (!cwd) return end(503)
  busy = true
  try {
    await Promise.all(['acoustic/mdef', 'practice.arpa', 'words.dict'].map((f) => access(join(cwd, f))))
    const input = []
    let total = 0
    for await (const chunk of req) {
      total += chunk.length
      if (total > length) return end(413)
      input.push(chunk)
    }
    if (total !== length) return end(400)
    const filter =
      'apad=pad_dur=1,asr=hmm=acoustic:dict=words.dict:lm=practice.arpa,ametadata=mode=print:key=lavfi.asr.text:file=-'
    const child = spawn(
      'ffmpeg',
      [
        '-nostdin',
        '-loglevel',
        'error',
        '-protocol_whitelist',
        'pipe',
        '-f',
        's16le',
        '-ar',
        '16000',
        '-ac',
        '1',
        '-i',
        'pipe:0',
        '-af',
        filter,
        '-f',
        'null',
        '-',
      ],
      { cwd, windowsHide: true, timeout: 30000, stdio: ['pipe', 'pipe', 'ignore'] },
    )
    res.once('close', () => child.kill())
    let raw = ''
    child.stdout.setEncoding('utf8').on('data', (chunk) => {
      raw += chunk
      if (raw.length > 16000) child.kill()
    })
    child.stdin.on('error', () => {})
    child.stdin.end(Buffer.concat(input))
    const code = await new Promise((resolve, reject) => {
      child.once('error', reject)
      child.once('close', resolve)
    })
    if (code !== 0) return end(503)
    const text = [...raw.matchAll(/^lavfi\.asr\.text=(.+)$/gm)].map((m) => m[1].trim()).join(' ')
    if (!text || text.length > 4000) return end(422)
    return end(200, text)
  } catch {
    end(503)
  } finally {
    busy = false
  }
}
