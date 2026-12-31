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
