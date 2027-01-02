// Run from the checkout with Node 24, ws and OpenSSL. No trust-store changes.
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer, request } from 'node:https'
import { once } from 'node:events'
import { WebSocket } from 'ws'
import assert from 'node:assert/strict'
import { api, classrooms, attachWatches } from '../../../live/host.mjs'
const dir = mkdtempSync(join(tmpdir(), 'eth-transport-')),
  certFile = join(dir, 'cert.pem'),
  keyFile = join(dir, 'key.pem')
execFileSync(
  'openssl',
  [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-days',
    '1',
    '-subj',
    '/CN=127.0.0.1',
    '-addext',
    'subjectAltName=IP:127.0.0.1',
    '-keyout',
    keyFile,
    '-out',
    certFile,
  ],
  { stdio: 'ignore' },
)
const cert = readFileSync(certFile),
  key = readFileSync(keyFile)
unlinkSync(keyFile)
unlinkSync(certFile)
rmdirSync(dir)
const server = createServer({ key, cert })
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const host = '127.0.0.1:' + server.address().port,
  origin = 'https://' + host
const handle = classrooms(origin + '/')
server.on('request', api(handle, host))
attachWatches(server, host, handle)
let socket
function post(ca, originHeader, body) {
  return new Promise((resolve, reject) => {
    const req = request(
      origin + '/session',
      { ca, method: 'POST', headers: { Origin: originHeader, 'Content-Type': 'application/json' } },
      (res) => {
        let out = ''
        res.on('data', (b) => (out += b))
        res.on('end', () => resolve([res.statusCode, JSON.parse(out)]))
      },
    )
    req.once('error', reject)
    req.end(JSON.stringify(body))
  })
}
try {
  const items = [{ question: 'Two plus two?', options: ['2', '3', '4', '5'], correct: '4' }]
  const { code, control } = handle({ action: 'create', items, teams: false, seconds: 20 }, true)
  const joinBody = { action: 'join', code, nickname: 'T7' }
  await assert.rejects(post(undefined, origin, joinBody), /self.signed/i)
  assert.equal((await post(cert, 'http://' + host, joinBody))[0], 403)
  const [status, user] = await post(cert, origin, joinBody)
  assert.equal(status, 200)
  socket = new WebSocket('wss://' + host + '/watch', { origin, ca: cert })
  await once(socket, 'open')
  socket.send(JSON.stringify({ action: 'watch', token: user.token, known: user.revision }))
  const msg = once(socket, 'message')
  handle({ action: 'next', control }, true)
  const answer = JSON.parse((await msg)[0])
  assert.equal(answer.phase, 'Question')
  assert.equal(answer.correct, undefined)
  console.log(
    'HTTPS and WSS with scoped fixture trust passed. Untrusted certificate and HTTP Origin rejected.',
  )
} finally {
  socket?.terminate()
  server.close()
}
