import { WebSocketServer } from 'ws'
import { validResponses } from '../shared/written.js'
import { weight } from '../shared/assessment.js'
import { randomInt, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { createServer as secureServer } from 'node:https'
import { readFileSync, writeFileSync, renameSync, existsSync, statSync, unlinkSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import { networkInterfaces } from 'node:os'
import { readFile } from 'node:fs/promises'
import qr from 'qrcode-generator'
import { review } from '../shared/packages.js'
const allowed = /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/
export const addresses = () =>
  Object.values(networkInterfaces())
    .flat()
    .filter((a) => a.family === 'IPv4' && !a.internal && allowed.test(a.address))
    .map((a) => a.address)
export function room(url, now = Date.now) {
  let session
  const waiting = new Map()
  function wake() {
    for (const finish of [...waiting.values()]) finish()
  }
  // At most one outstanding state request per authenticated seat. Recheck
  // server time and authorization after every wait, even on a timeout.
  handle.watch = async (body, res) => {
    const read = () => handle({ action: 'state', token: body.token })
    const before = read()
    if (body.known !== before.revision) return before
    const ms = before.phase === 'Question' ? Math.min(3200, Math.max(0, session.until - now())) : 3200
    await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer)
        res.removeListener('close', finish)
        waiting.delete(body.token)
        resolve()
      }
      const timer = setTimeout(finish, ms)
      waiting.get(body.token)?.()
      waiting.set(body.token, finish)
      res.once('close', finish)
      if (res.destroyed) finish()
    })
    if (res.destroyed) return
    const after = read()
    return after.revision === body.known ? { unchanged: true, remaining: after.remaining } : after
  }
  handle.snapshot = () => ({ ...session, players: [...session.players.values()] })
  handle.recover = (data) => {
    review(data.items)
    if (
      !Array.isArray(data.players) ||
      data.players.length > 60 ||
      !['Question', 'Lobby', 'Review', 'Complete'].includes(data.phase) ||
      data.join !== url + '#' + data.code ||
      !Number.isFinite(data.expires)
    )
      throw Error('Invalid classroom state.')
    session = { ...data, players: new Map(data.players.map((p) => [p.token, p])) }
  }
  return handle
  function fail(msg) {
    throw Error(msg)
  }
  function handle(body, teacher = false) {
    const { action, code, nickname, team, token, choice, round } = body
    if (teacher && action === 'create') {
      const { items, seconds, teams } = body
      if (!Number.isInteger(seconds) || seconds < 5 || seconds > 300 || typeof teams !== 'boolean')
        fail('Invalid settings.')
      review(items)
      if (
        items.some(
          (q) =>
            (q.image && !q.image.data) ||
            (q.explanation != null && (typeof q.explanation !== 'string' || q.explanation.length > 500)),
        )
      )
        fail('Check pictures or explanation.')
      const pin = String(randomInt(100000, 1000000))
      const join = url + '#' + pin
      const image = qr(0, 'M')
      image.addData(join)
      image.make()
      wake()
      session = {
        items,
        seconds,
        teams,
        code: pin,
        join,
        qr: image.createDataURL(4),
        phase: 'Lobby',
        round: -1,
        players: new Map(),
        expires: now() + 2 * 3600000,
      }
    }
    const s = session
    if (!s || s.expires <= now()) {
      session = undefined
      wake()
      fail('No active session.')
    }
    const players = [...s.players.values()]
    let player = s.players.get(token)
    if (!teacher) {
      if (action === 'join') {
        if (code !== s.code || s.phase !== 'Lobby' || players.length >= 60)
          fail('Check the code or ask the teacher to open a lobby.')
        if (
          typeof nickname !== 'string' ||
          !/^[\p{L}\p{N}][\p{L}\p{N} _-]{0,19}$/u.test(nickname) ||
          players.some((p) => p.nickname.toLowerCase() === nickname.toLowerCase())
        )
          fail('Choose another nickname.')
        if (s.teams && !['Sun', 'Moon'].includes(team)) fail('Pick a team.')
        player = {
          nickname,
          team: s.teams ? team : '',
          token: randomBytes(24).toString('hex'),
          answers: [],
          score: 0,
        }
        s.players.set(player.token, player)
        players.push(player)
      }
      if (!player) fail('Rejoin the lobby.')
      player.last = now()
    }
    const phase = s.phase
    if (s.phase === 'Question' && now() >= s.until) s.phase = 'Review'
    if (teacher) {
      if (action === 'next' && ['Lobby', 'Review'].includes(s.phase)) {
        if (s.round + 1 === s.items.length) s.phase = 'Complete'
        else {
          s.round++
          s.phase = 'Question'
          s.until = now() + s.seconds * 1000
        }
      }
      if (action === 'reveal' && s.phase === 'Question') s.phase = 'Review'
      if (action === 'end') {
        session = undefined
        wake()
        return { phase: 'Closed' }
      }
    }
    if (phase !== s.phase) wake()
    const q = s.items[s.round]
    if (!teacher && action === 'answer') {
      if (
        s.phase !== 'Question' ||
        round !== s.round ||
        player.answers[round] != null ||
        !Number.isInteger(choice) ||
        choice < 0 ||
        choice > 3
      )
        fail('Answer already recorded, invalid or closed.')
      player.answers[round] = choice
      if (q.options[choice] === q.correct) player.score += weight(q)
      waiting.get(token)?.()
    }
    const shown = ['Review', 'Complete'].includes(s.phase)
    const scores = players
      .map((p) => ({ nickname: p.nickname, team: p.team, score: p.score }))
      .sort((a, b) => b.score - a.score)
    const state = {
      phase: s.phase,
      teams: s.teams,
      round: s.round,
      total: s.items.length,
      remaining: Math.max(0, Math.ceil(((s.until || 0) - now()) / 1000)),
      joined: players.length,
      answered: players.filter((p) => p.answers[s.round] != null).length,
    }
    if (q && s.phase !== 'Complete') {
      state.question = q.question
      state.options = q.options
      state.image = q.image?.data
      state.alt = q.image?.alt
    }
    if (shown) {
      state.correct = q.correct
      state.explanation = q.explanation || ''
      state.scores = scores
      state.teamScores = s.teams
        ? ['Sun', 'Moon'].map((team) => {
            const group = players.filter((p) => p.team === team)
            return group.length
              ? team + ' · ' + (group.reduce((a, b) => a + b.score, 0) / group.length).toFixed(1)
              : team + ' · —'
          })
        : []
    }
    if (teacher) {
      if (s.phase === 'Lobby') Object.assign(state, { code: s.code, qr: s.qr, join: s.join })
      state.roster = players.map((p) => ({ name: p.nickname, active: now() - p.last < 8000, team: p.team }))
      if (s.phase === 'Complete')
        state.results = players.map((p) => [
          p.nickname,
          p.team,
          p.score,
          ...s.items.map((_, i) => 'ABCD'[p.answers[i]] || '-'),
        ])
    } else
      Object.assign(state, {
        token: player.token,
        selected: player.answers[s.round],
        revision: [s.phase, s.round, player.answers[s.round]].join('/'),
      })
    return state
  }
}
export function api(handle, host, teacher = false) {
  const limits = new Map()
  return async function (req, res) {
    const send = (code, obj) => {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(obj))
    }
    if (
      req.method !== 'POST' ||
      req.headers.host !== host ||
      req.headers.origin !== (req.socket.encrypted ? 'https://' : 'http://') + host ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(403, { error: 'Local requests only.' })
    const key = req.socket.remoteAddress
    if (limits.size > 512) for (const [k, v] of limits) if (v.until < Date.now()) limits.delete(k)
    let rate = limits.get(key)
    if (!rate || rate.until < Date.now()) {
      rate = { n: 0, until: Date.now() + 10000 }
      if (limits.size < 1024) limits.set(key, rate)
      else return send(429, { error: 'Busy.' })
    }
    if (++rate.n > 45) return send(429, { error: 'Wait a few seconds.' })
    const max = teacher ? 6000000 : req.url === '/handin' ? 128000 : 1024
    if (!req.headers['content-length'] || Number(req.headers['content-length']) > max)
      return send(413, { error: 'Request too large.' })
    try {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const data = JSON.parse(Buffer.concat(chunks).toString())
      if (!data || typeof data.action !== 'string') throw Error('Invalid request.')
      if (!teacher && (req.url === '/handin') !== (data.action === 'handin'))
        return send(403, { error: 'Invalid endpoint.' })
      if (!teacher && data.action === 'watch') {
        const state = await handle.watch(data, res)
        if (!res.destroyed) send(200, state)
        return
      }
      return send(200, handle(data, teacher))
    } catch (err) {
      if (!res.destroyed)
        return send(400, { error: err instanceof SyntaxError ? 'Invalid request.' : err.message })
    }
  }
}
// A join code is public. Only an independent bearer secret can operate a room.
// Room creation stays on the teacher loopback port, never on the student port.
// Explicit private path on the teacher machine only. No state is ever served as a file.
export function classrooms(url, now = Date.now, file) {
  if (file && !isAbsolute(file)) throw Error('Set an absolute private classroom state file path.')
  const persist = () => {
    if (!file) return
    if (!rooms.size) {
      if (existsSync(file)) unlinkSync(file)
      return
    }
    const data = [...rooms.values()].map((e) => ({ secret: e.secret, data: e.handle.snapshot() }))
    const next = file + '.' + randomBytes(12).toString('hex')
    writeFileSync(next, JSON.stringify(data), { mode: 0o600, flag: 'wx', flush: true })
    renameSync(next, file)
  }
  const inboxes = new Map()
  const rooms = new Map(),
    controls = new Map(),
    seats = new Map()
  if (file && existsSync(file)) {
    if (statSync(file).size > 52000000) throw Error('Classroom file too large.')
    const saved = JSON.parse(readFileSync(file, 'utf8'))
    if (!Array.isArray(saved) || saved.length > 8) throw Error('Invalid room count.')
    for (const { secret, data } of saved) {
      if (data.expires <= now()) continue
      if (
        !/^[a-f0-9]{64}$/.test(secret) ||
        controls.has(secret) ||
        rooms.has(data.code) ||
        !/^\d{6}$/.test(data.code)
      )
        throw Error('Invalid saved room.')
      const handle = room(url, now)
      handle.recover(data)
      const entry = {
        handle,
        secret,
        code: data.code,
        expires: data.expires,
        tokens: new Set(),
        locked: true,
      }
      rooms.set(data.code, entry)
      controls.set(secret, entry)
      for (const player of data.players) {
        if (!/^[a-f0-9]{48}$/.test(player.token) || seats.has(player.token))
          throw Error('Invalid saved seat.')
        seats.set(player.token, entry)
        entry.tokens.add(player.token)
      }
    }
    if (rooms.size !== saved.length) persist()
  }
  function remove(entry) {
    rooms.delete(entry.code)
    controls.delete(entry.secret)
    for (const seat of entry.tokens) seats.delete(seat)
    persist()
  }
  function cleanup() {
    for (const [key, box] of inboxes) if (box.until <= now()) inboxes.delete(key)
    for (const entry of rooms.values())
      if (entry.expires <= now()) {
        try {
          entry.handle({ action: 'end' }, true)
        } catch {
          /* already expired */
        }
        remove(entry)
      }
  }
  function student(token) {
    const entry = seats.get(token)
    if (entry?.locked) throw Error('Waiting for teacher recovery.')
    if (!entry) throw Error('Rejoin the lobby.')
    return entry
  }
  function dispatch(body, teacher = false) {
    cleanup()
    if (teacher && body.action === 'acceptFiles') {
      if (
        inboxes.size >= 8 ||
        !/^[a-f0-9-]{36}$/.test(body.id) ||
        !Array.isArray(body.lengths) ||
        !body.lengths.length ||
        body.lengths.length > 100 ||
        body.lengths.some((n) => ![0, 2, 3, 4, 5].includes(n))
      )
        throw Error('Invalid inbox or limit reached.')
      const pin = randomBytes(6).toString('hex'),
        control = randomBytes(32).toString('hex')
      inboxes.set(pin, {
        id: body.id,
        control,
        items: body.lengths.map((length) => ({ options: { length } })),
        until: now() + 7200000,
        rows: new Map(),
        size: 0,
      })
      return { url, pin, control }
    }
    if (teacher && ['files', 'deleteFiles'].includes(body.action)) {
      const box = inboxes.get(body.pin)
      if (!box || box.control !== body.control) throw Error('No inbox.')
      if (body.action === 'deleteFiles') {
        inboxes.delete(body.pin)
        return { closed: true }
      }
      return { responses: [...box.rows.values()] }
    }
    if (!teacher && body.action === 'handin') {
      const box = inboxes.get(body.pin),
        { id, type, answers, code } = body.response || {}
      if (
        !box ||
        id !== box.id ||
        type !== 'response8' ||
        typeof code !== 'string' ||
        !/^[a-z0-9_-]{1,32}$/i.test(code) ||
        !validResponses(box.items, answers)
      )
        throw Error('Check the task, inbox code and file.')
      const size = Buffer.byteLength(JSON.stringify(answers))
      if (box.rows.has(code.toLowerCase()) || box.rows.size >= 60 || box.size + size > 4000000)
        throw Error('Already submitted or full.')
      box.size += size
      box.rows.set(code.toLowerCase(), { type, id, code, answers })
      return { received: true }
    }
    if (teacher) {
      if (body.action === 'create') {
        if (rooms.size >= 8) throw Error('Close an existing room first.')
        const handle = room(url, now)
        let state
        do {
          state = handle(body, true)
        } while (rooms.has(state.code))
        const secret = randomBytes(32).toString('hex')
        const entry = { handle, secret, code: state.code, expires: now() + 7200000, tokens: new Set() }
        controls.set(secret, entry)
        rooms.set(entry.code, entry)
        persist()
        return { ...state, control: secret }
      }
      const entry = controls.get(body.control)
      if (!entry || !['resume', 'state', 'next', 'reveal', 'end'].includes(body.action))
        throw Error('No active session.')
      if (entry.locked && !['resume', 'end'].includes(body.action)) throw Error('Resume the classroom first.')
      entry.locked = false
      const state = entry.handle(body, true)
      if (['next', 'reveal'].includes(body.action)) persist()
      if (body.action === 'end') remove(entry)
      return state
    }
    if (body.action === 'join') {
      const entry = rooms.get(body.code)
      if (!entry || entry.locked) throw Error('Check the code or ask the teacher to open a lobby.')
      const state = entry.handle(body)
      seats.set(state.token, entry)
      entry.tokens.add(state.token)
      persist()
      return state
    }
    if (!['answer', 'state'].includes(body.action)) throw Error('Invalid request.')
    const result = student(body.token).handle(body)
    if (body.action === 'answer') persist()
    return result
  }
  dispatch.watch = (body, res) => {
    cleanup()
    return student(body.token).handle.watch(body, res)
  }
  dispatch.cleanup = cleanup
  return dispatch
}

// The socket accepts only authenticated, read-only state watches. Submissions
// use the same time/round checks via HTTP even when transport fails mid-round.
export function attachWatches(server, host, handle) {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false })
  const connections = new Map()
  server.on('upgrade', (req, stream, head) => {
    if (
      req.url !== '/watch' ||
      req.headers.host !== host ||
      req.headers.origin !== (req.socket.encrypted ? 'https://' : 'http://') + host ||
      sockets.clients.size >= 512
    )
      return stream.destroy()
    sockets.handleUpgrade(req, stream, head, (ws) => {
      let waiting = false,
        token,
        count = 0,
        start = Date.now()
      const idle = setTimeout(() => ws.terminate(), 8000)
      ws.on('error', () => ws.terminate())
      ws.on('close', () => {
        clearTimeout(idle)
        if (token && connections.get(token) === ws) connections.delete(token)
      })
      ws.on('message', async (raw, binary) => {
        try {
          if (Date.now() - start > 10000) {
            count = 0
            start = Date.now()
          }
          if (binary || waiting || ++count > 45) throw Error()
          const data = JSON.parse(raw.toString())
          if (
            data.action !== 'watch' ||
            typeof data.known !== 'string' ||
            data.known.length > 64 ||
            typeof data.token !== 'string' ||
            !/^[a-f0-9]{48}$/.test(data.token) ||
            (token && token !== data.token)
          )
            throw Error()
          waiting = true
          if (!token) {
            handle({ action: 'state', token: data.token })
            token = data.token
            connections.get(token)?.terminate()
            connections.set(token, ws)
          }
          idle.refresh()
          const view = await handle.watch(data, ws)
          if (ws.readyState === 1) ws.send(JSON.stringify(view))
          waiting = false
        } catch {
          ws.close(1008, 'Invalid or expired watch')
        }
      })
    })
  })
  server.once('close', () => sockets.close())
}

export function start(ip) {
  if (ip !== '127.0.0.1' && !addresses().includes(ip))
    throw Error('Choose a private IPv4 address listed on this computer.')
  const { ETH_LIVE_CERT: cert, ETH_LIVE_KEY: key, ETH_LIVE_STATE: file } = process.env
  if (!!cert !== !!key) throw Error('Set both ETH_LIVE_CERT and ETH_LIVE_KEY.')
  const serve = cert
    ? (fn) => secureServer({ cert: readFileSync(cert), key: readFileSync(key), minVersion: 'TLSv1.2' }, fn)
    : createServer
  const host = ip + ':8138',
    url = (cert ? 'https://' : 'http://') + host + '/',
    handle = classrooms(url, Date.now, file),
    student = api(handle, host)
  const files = new Map([
    ['/', ['student.html', 'text/html']],
    ['/student.js', ['student.js', 'text/javascript']],
    ['/style.css', ['../style.css', 'text/css']],
  ])
  const server = serve(async (req, res) => {
    if (req.headers.host === host && ['/session', '/handin'].includes(req.url)) return student(req, res)
    if (req.headers.host !== host || req.method !== 'GET' || !files.has(req.url)) {
      res.writeHead(404)
      res.end()
      return
    }
    const [name, type] = files.get(req.url)
    res.writeHead(200, {
      'Content-Type': type + ';charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy':
        "default-src 'self';connect-src 'self' " +
        (cert ? 'wss://' : 'ws://') +
        host +
        ";img-src data:;frame-ancestors 'none';base-uri 'none';form-action 'none'",
    })
    res.end(await readFile(new URL(name, import.meta.url)))
  })
  attachWatches(server, host, handle)
  const gc = setInterval(handle.cleanup, 30000)
  gc.unref()
  server.once('close', () => clearInterval(gc))
  server.listen(8138, ip, () => console.log('Student link', url))
  return api(handle, '127.0.0.1:8137', true)
}
