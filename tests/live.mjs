import { test } from 'node:test'
import assert from 'node:assert/strict'
import { room, api } from '../live/host.mjs'
import { createServer } from 'node:http'
const items = [{ question: 'Two plus two?', correct: '4', options: ['2', '3', '4', '5'] }]
test('lobby, team grading, answers, expiry and reconnect', () => {
  let t = 0
  const send = room('http://127.0.0.1:8138/', () => t)
  const { code } = send({ action: 'create', items, seconds: 10, teams: true }, true)
  const join = { action: 'join', code, nickname: 'Jack', team: 'Moon' }
  assert.throws(() => send({ ...join, nickname: '<script>' }))
  const { token } = send(join)
  assert.throws(() => send(join))
  send({ action: 'next' }, true)
  const view = send({ action: 'state', token })
  assert.equal(view.correct, undefined)
  assert.equal(view.roster, undefined)
  const answer = { action: 'answer', round: 0, choice: 2, token }
  assert.throws(() => send({ ...answer, round: 1 }))
  assert.throws(() => send({ ...answer, choice: 7 }))
  send(answer)
  assert.throws(() => send(answer))
  assert.equal(send({ token, action: 'state' }).selected, 2)
  t = 10001
  assert.equal(send({ token, action: 'state' }).correct, '4')
  assert.equal(send({ action: 'next' }, true).results[0][2], 1)
  t = 7201000
  assert.throws(() => send({ action: 'state', token }))
})
test('local transport requires same origin, bounded requests and limits bursts', async (t) => {
  let host
  const server = createServer((req, res) => handler(req, res))
  const handler = (req, res) => endpoint(req, res)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  host = '127.0.0.1:' + server.address().port
  const endpoint = api(() => ({ ok: true }), host)
  const send = (origin = 'http://' + host, action = 'state') =>
    fetch('http://' + host, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
  assert.equal((await send('https://example.org')).status, 403)
  assert.equal((await send(undefined, 'x'.repeat(1200))).status, 413)
  assert.equal((await send()).status, 200)
  for (let i = 0; i < 44; i++) await send()
  assert.equal((await send()).status, 429)
})

import { EventEmitter } from 'node:events'
test('60 waiting seats receive a round, immediate answers and close without leaking keys', async () => {
  const handle = room('http://127.0.0.1:8138/')
  const { code } = handle({ action: 'create', items, seconds: 30, teams: false }, true)
  const seats = Array.from({ length: 60 }, (_, i) => handle({ action: 'join', nickname: 'P' + i, code }))
  assert.throws(() => handle({ action: 'join', nickname: 'Extra', code }))
  const watch = (s) => handle.watch({ known: s.revision, token: s.token }, new EventEmitter())
  const pending = seats.map(watch)
  handle({ action: 'next' }, true)
  const states = await Promise.all(pending)
  assert.ok(states.every((s) => s.question && !s.correct && !s.roster))
  const answers = states.map(watch)
  for (const { token } of states) handle({ action: 'answer', token, choice: 2, round: 0 })
  const answered = await Promise.all(answers)
  assert.ok(answered.every((s) => s.selected === 2 && !s.correct))
  const end = answered.map(watch)
  handle({ action: 'end' }, true)
  assert.ok((await Promise.allSettled(end)).every((r) => r.status === 'rejected'))
})

import { classrooms, attachWatches } from '../live/host.mjs'
import { WebSocket } from 'ws'
import { once } from 'node:events'

test('separate teacher capabilities, student scopes, weighted results and expiry', () => {
  let t = 1
  const host = classrooms('http://127.0.0.1/', () => t)
  const create = { action: 'create', seconds: 6, teams: false, items: [{ ...items[0], marks: 3 }] }
  const a = host(create, true),
    b = host(create, true)
  const secret = a.control
  assert.notEqual(a.control, b.control)
  assert.notEqual(a.code, b.code)
  const student = host({ action: 'join', nickname: 'S1', code: a.code })
  assert.equal(student.control, undefined)
  for (const control of [a.code, student.token, undefined])
    assert.throws(() => host({ action: 'end', control }, true), /active session/)
  assert.throws(() => host({ action: 'reveal', control: secret, token: student.token }), /Invalid request/)
  assert.equal(host({ action: 'next', control: secret }, true).phase, 'Question')
  assert.equal(host({ action: 'resume', control: b.control }, true).phase, 'Lobby')
  assert.equal(host({ action: 'state', control: b.control }, true).joined, 0)
  assert.equal(host({ action: 'answer', choice: 2, round: 0, token: student.token }).correct, undefined)
  host({ action: 'reveal', control: secret }, true)
  assert.equal(host({ action: 'next', control: secret }, true).results[0][2], 3)
  host({ action: 'end', control: secret }, true)
  assert.throws(() => host({ action: 'state', token: student.token }), /Rejoin/)
  for (let i = 0; i < 7; i++) host(create, true)
  assert.throws(() => host(create, true), /Close/)
  t = 7200001
  host.cleanup()
  assert.throws(() => host({ action: 'state', control: b.control }, true), /active session/)
  assert.equal(host(create, true).phase, 'Lobby')
})

test(
  '60 loopback WebSocket readers, no early keys, bad actions closed and HTTP fallback',
  { timeout: 15000 },
  async (t) => {
    const server = createServer()
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const host = '127.0.0.1:' + server.address().port,
      origin = 'http://' + host
    const handle = classrooms(origin + '/')
    attachWatches(server, host, handle)
    server.on('request', api(handle, host))
    const clients = []
    t.after(() => {
      for (const ws of clients) ws.terminate()
      server.close()
    })
    const { code, control } = handle({ action: 'create', seconds: 30, teams: false, items }, true)
    const readers = await Promise.all(
      Array.from({ length: 60 }, async (_, i) => {
        const user = handle({ action: 'join', nickname: 'K' + i, code })
        const ws = new WebSocket('ws://' + host + '/watch', { origin })
        clients.push(ws)
        await once(ws, 'open')
        return { ws, user }
      }),
    )
    let bytes = 0
    const times = []
    const deliveries = readers.map(async ({ ws, user }) => {
      const body = JSON.stringify({ token: user.token, action: 'watch', known: user.revision })
      bytes += Buffer.byteLength(body)
      ws.send(body)
      const [reply] = await once(ws, 'message')
      times.push(performance.now() - start)
      bytes += reply.length
      const state = JSON.parse(reply)
      assert.equal(state.phase, 'Question')
      assert.ok(!state.correct && !state.control && !state.scores && !state.roster)
    })
    const start = performance.now()
    handle({ action: 'next', control }, true)
    await Promise.all(deliveries)
    times.sort((a, b) => a - b)
    console.log(
      JSON.stringify({
        medianMs: times[30],
        p95Ms: times[56],
        jsonBytes: bytes,
        rssBytes: process.memoryUsage().rss,
      }),
    )
    const { ws, user } = readers[0]
    ws.send(JSON.stringify({ action: 'end', token: user.token }))
    assert.equal((await once(ws, 'close'))[0], 1008)
    const response = await fetch(origin, {
      method: 'POST',
      headers: { origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'state', token: user.token }),
    })
    assert.equal((await response.json()).phase, 'Question')
  },
)

import { mkdtempSync, existsSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('opt-in restart recovery requires the same teacher and seats, expires and deletes', () => {
  let t = 100
  const dir = mkdtempSync(join(tmpdir(), 'eth-restart-')),
    file = join(dir, 'rooms.json')
  const restart = () => classrooms('https://school/', () => t, file)
  const first = restart(),
    open = () => first({ action: 'create', items, seconds: 30, teams: false }, true)
  const a = open(),
    b = open()
  const { token } = first({ action: 'join', code: a.code, nickname: 'A' })
  first({ action: 'next', control: a.control }, true)
  const answer = { action: 'answer', token, choice: 2, round: 0 }
  first(answer)
  const host = restart()
  assert.throws(() => host({ action: 'state', token }), /teacher recovery/)
  assert.throws(() => host({ action: 'resume', control: token }, true))
  assert.equal(host({ action: 'resume', control: b.control }, true).joined, 0)
  assert.throws(() => host({ action: 'state', token }))
  assert.equal(host({ action: 'resume', control: a.control }, true).answered, 1)
  assert.equal(host({ action: 'state', token }).selected, 2)
  assert.throws(() => host(answer))
  host({ action: 'end', control: a.control }, true)
  assert.throws(() => restart()({ action: 'resume', control: a.control }, true))
  t += 7200001
  assert.throws(() => restart()({ action: 'resume', control: b.control }, true))
  assert.equal(existsSync(file), false)
  rmdirSync(dir)
})
test('local written inbox never sends keys, strips forged scores and rejects duplicate codes', () => {
  const host = classrooms('https://school/')
  const id = '01234567-89ab-cdef-0123-456789abcdef'
  const saved = host({ action: 'acceptFiles', id, lengths: [0, 5] }, true)
  const row = {
    action: 'handin',
    pin: saved.pin,
    response: { type: 'response8', id, answers: ['draft', 4], code: 'Z', credit: [9, 9] },
  }
  assert.deepEqual(host(row), { received: true })
  assert.throws(() => host(row))
  assert.throws(() => host({ ...saved, action: 'files' }))
  assert.equal(host({ ...saved, action: 'files' }, true).responses[0].credit, undefined)
  host({ ...saved, action: 'deleteFiles' }, true)
  assert.throws(() => host({ ...saved, action: 'files' }, true))
})
