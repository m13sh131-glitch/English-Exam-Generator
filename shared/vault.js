import { restoreMarker as marker, requireStableWorkspace, workspaceLock as lock } from './storage.js'
// All bytes are local. A checksum is not a signature or authorization.
export async function digest(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  if (bytes.length > 12_000_000) throw Error('Reduce the project to under 12 MB.')
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('')
}
export function safeJSON(text, max = 12_000_000) {
  if (typeof text !== 'string' || text.length > max) throw Error('Invalid or oversized file.')
  return JSON.parse(text, (key, value) => {
    if (['constructor', 'prototype', '__proto__'].includes(key)) throw Error('Unsupported field.')
    return value
  })
}
let opening
function open() {
  if (!opening)
    opening = new Promise((resolve, reject) => {
      const req = indexedDB.open('eth.workspace', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('records')
      req.onerror = () => reject(req.error)
      req.onsuccess = () => resolve(req.result)
    }).catch((err) => {
      opening = null
      throw err
    })
  return opening
}
async function transaction(mode, fn) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', mode, mode === 'readwrite' ? { durability: 'strict' } : {})
    const request = fn(tx.objectStore('records'))
    tx.oncomplete = () => resolve(request?.result)
    tx.onabort = () => reject(tx.error || Error('Storage unavailable. Export a backup.'))
  })
}
export async function seal(data) {
  const snapshot = structuredClone(data)
  return { version: 8, data: snapshot, sha256: await digest(snapshot) }
}
export async function verify(row) {
  if (row?.version !== 8 || row.sha256 !== (await digest(row.data)))
    throw Error('Damaged or unsupported record. Restore a backup.')
  return row.data
}
let queue = Promise.resolve()
function enqueue(work) {
  const action = queue.then(work)
  queue = action.catch(() => {})
  return action
}
const revision = (row) => row?.revision ?? row?.current?.sha256 ?? null
const history = (row) => [row?.current, row?.previous, ...(row?.older ?? [])].filter(Boolean)
function updated(row, current) {
  const previous = history(row).filter((v) => v.sha256 !== current.sha256)
  return { revision: crypto.randomUUID(), current, previous: previous[0], older: previous.slice(1, 4) }
}
const conflict = 'Changed in another tab. Keep your draft and reopen this tool.'
function read(key) {
  return transaction('readonly', (store) => store.get(key))
}
// Capture once per open editor. Compare and replace in one serialized IDB
// transaction, including deletes. Legacy rows acquire a revision on first edit.
function mutate(key, data, session) {
  const copy = structuredClone(data)
  return enqueue(() =>
    lock(async () => {
      requireStableWorkspace()
      const next = copy === undefined ? undefined : await seal(copy)
      let stale = false,
        failure,
        saved
      try {
        await transaction('readwrite', (store) => {
          const req = store.get(key)
          req.onsuccess = () => {
            const row = req.result
            if (session && revision(row) !== session.revision) {
              stale = true
              store.transaction.abort()
              return
            }
            saved = next ? updated(row, next) : { revision: crypto.randomUUID() }
            try {
              store.put(saved, key)
            } catch (err) {
              failure = err
              store.transaction.abort()
            }
          }
        })
      } catch (err) {
        if (stale) throw Error(conflict)
        throw failure || err
      }
      if (session) session.revision = revision(saved)
      return saved
    }),
  )
}
export function put(key, data) {
  return mutate(key, data)
}
export function erase(key) {
  return mutate(key, undefined)
}
export async function get(key, previous = false) {
  await queue
  const row = await read(key)
  const value = previous ? row?.previous : row?.current
  return value ? verify(value) : null
}
export function editor(key) {
  // Begin the read on entry, before the user can start an edit.
  const initial = queue
    .then(() => read(key))
    .then(
      (row) => ({ row, revision: revision(row) }),
      (error) => ({ error }),
    )
  async function state() {
    const s = await initial
    if (s.error) throw s.error
    return s
  }
  async function commit(copy) {
    const s = await state()
    const saved = await mutate(key, copy, s)
    s.row = saved
  }
  return {
    async current(previous = false) {
      const s = await state()
      const row = previous ? s.row?.previous : s.row?.current
      return row ? structuredClone(await verify(row)) : null
    },
    save: (data) => commit(structuredClone(data)),
    remove: () => commit(undefined),
  }
}
export const keys = ['planner', 'design', 'template', 'deck', 'resources']
// Keep this trailing record optional so pre-phonics archives remain readable.
// It has its own private history and cannot be restored as a generic document.
export const workspaceKeys = [...keys, 'phonics']
export const legacy = ['eth5', 'eth.classes', 'eth.games', 'eth.v7.progress']
// Web Locks serialize the writers, but another renderer can still be
// reading a stale localStorage cache when its lock request is granted.
// Keep only a fingerprint in IDB, never a second copy of the gradebook.
const stamp = (key) => 'legacy.revision.' + key
const mismatch = 'Saved work changed in another tab. Keep your draft. Reload and check Backups.'
async function fingerprint(raw) {
  if (raw === null) return 'missing'
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
  return Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('')
}
// Caller owns the workspace lock. Wait for propagation before rebasing
// appends. A divergent profile must be inspected instead of overwritten.
export async function currentLegacy(key) {
  if (!legacy.includes(key)) throw Error('Unknown record.')
  const saved = await read(stamp(key))
  for (let attempt = 0; attempt < 6; attempt++) {
    requireStableWorkspace()
    const value = localStorage.getItem(key)
    if (saved === undefined || saved === (await fingerprint(value))) return value
    if (attempt < 5) await new Promise((resolve) => setTimeout(resolve, 20 * (attempt + 1)))
  }
  throw Error(mismatch)
}
// Review an older client's edit. The returned capability can acknowledge
// only these exact bytes and this IDB baseline, never write the gradebook.
export async function inspectGradebook() {
  const key = 'eth.classes'
  await queue
  return lock(async () => {
    requireStableWorkspace()
    const baseline = await read(stamp(key))
    const raw = localStorage.getItem(key)
    const hash = await fingerprint(raw)
    if (baseline === undefined || baseline === hash) return null
    if (raw === null) throw Error('Missing gradebook. Restore a trusted backup.')
    return {
      raw,
      hash,
      acknowledge: () =>
        enqueue(() =>
          lock(async () => {
            let failure
            try {
              await transaction('readwrite', (store) => {
                const req = store.get(stamp(key))
                req.onsuccess = () => {
                  try {
                    requireStableWorkspace()
                    if (req.result !== baseline || localStorage.getItem(key) !== raw) throw Error(mismatch)
                    store.put(hash, stamp(key))
                  } catch (error) {
                    failure = error
                    store.transaction.abort()
                  }
                }
              })
            } catch (error) {
              throw failure ?? error
            }
          }),
        ),
    }
  })
}

export async function commitLegacy(key, expected, next) {
  if (!legacy.includes(key) || typeof next !== 'string') throw Error('Unknown record.')
  const [before, after] = await Promise.all([fingerprint(expected), fingerprint(next)])
  let failure,
    wrote = false
  try {
    await transaction('readwrite', (store) => {
      const req = store.get(stamp(key))
      req.onsuccess = () => {
        try {
          requireStableWorkspace()
          if ((req.result !== undefined && req.result !== before) || localStorage.getItem(key) !== expected)
            throw Error(mismatch)
          store.put(after, stamp(key))
          localStorage.setItem(key, next)
          wrote = true
        } catch (err) {
          failure = err
          store.transaction.abort()
        }
      }
    })
  } catch (err) {
    if (wrote && localStorage.getItem(key) === next) {
      if (expected === null) localStorage.removeItem(key)
      else localStorage.setItem(key, expected)
    }
    throw failure || err
  }
}
const localValues = () => Object.fromEntries(legacy.map((k) => [k, localStorage.getItem(k)]))
const versions = new WeakMap()
export async function workspaceSnapshot() {
  await queue
  return lock(async () => {
    requireStableWorkspace()
    const records = {},
      baseline = {}
    await transaction('readonly', (store) => {
      for (const k of workspaceKeys) {
        const req = store.get(k)
        req.onsuccess = () => {
          if (k !== 'phonics' || req.result?.current) records[k] = req.result?.current ?? null
          baseline[k] = revision(req.result)
        }
      }
    })
    const snapshot = { format: 'eth-workspace/8', local: localValues(), records }
    requireStableWorkspace()
    versions.set(snapshot, baseline)
    return snapshot
  })
}
export async function revisions(key) {
  if (!keys.includes(key)) throw Error('Unknown document.')
  await queue
  const row = await read(key)
  const entries = []
  for (const record of history(row)) {
    let healthy = true
    try {
      await verify(record)
    } catch {
      healthy = false
    }
    entries.push({ healthy, record })
  }
  return {
    entries,
    async restore(index) {
      const entry = entries[index]
      if (!entry?.healthy) throw Error('Choose an intact revision.')
      await mutate(key, await verify(entry.record), { revision: revision(row) })
    },
  }
}

function writeLocal(values) {
  // Free space from shrinking records first. Retain the original strings for rollback.
  for (const k of [...legacy].sort(
    (a, b) =>
      (values[a]?.length || 0) -
      (localStorage.getItem(a)?.length || 0) -
      ((values[b]?.length || 0) - (localStorage.getItem(b)?.length || 0)),
  )) {
    if (localStorage.getItem(k) === values[k]) continue
    if (values[k] === null) localStorage.removeItem(k)
    else localStorage.setItem(k, values[k])
  }
}

// A journal survives an aborted IDB commit. The local marker is written
// before the first legacy mutation. Deleting the journal commits with IDB.
const journal = 'restore.journal.1'
export { marker }

async function repair() {
  const id = localStorage.getItem(marker)
  if (!id) return false
  const saved = await read(journal)
  if (saved) {
    if (saved.id !== id || saved.version !== 1)
      throw Error('Unexpected recovery journal. Preserve this profile.')
    const { before, after } = saved
    const live = localValues()
    if (legacy.some((k) => live[k] !== before[k] && live[k] !== after[k]))
      throw Error('Recovery conflict. Back up this profile before continuing.')
    writeLocal(before)
    await transaction('readwrite', (s) => s.delete(journal))
  }
  localStorage.removeItem(marker)
  return Boolean(saved)
}
export const recoverInterrupted = () => enqueue(() => lock(repair))
export function replaceWorkspace(before, after) {
  return enqueue(() =>
    lock(async () => {
      await repair()
      const baseline = versions.get(before)
      if (!baseline) throw Error('Inspect this backup again.')
      const id = crypto.randomUUID()
      const stamps = await Promise.all(legacy.map((k) => fingerprint(after.local[k])))
      const check = () => {
        if (legacy.some((k) => localStorage.getItem(k) !== before.local[k]))
          throw Error('Workspace changed. Reopen the backup.')
      }
      check()
      await transaction('readwrite', (s) =>
        s.put({ id, version: 1, before: before.local, after: after.local }, journal),
      )
      let failure
      try {
        await transaction('readwrite', (store) => {
          let pending = workspaceKeys.length
          for (const k of workspaceKeys) {
            const req = store.get(k)
            req.onsuccess = () => {
              if (failure) return
              try {
                if (revision(req.result) !== baseline[k]) throw Error('Workspace changed. Reopen the backup.')
                const current = after.records[k]
                if (k !== 'phonics' || current)
                  store.put(current ? updated(req.result, current) : { revision: crypto.randomUUID() }, k)
                if (--pending === 0) {
                  check()
                  localStorage.setItem(marker, id)
                  // A synchronous writer might have completed between the
                  // previous comparison and publishing the restore marker.
                  try {
                    check()
                  } catch (error) {
                    localStorage.removeItem(marker)
                    throw error
                  }
                  writeLocal(after.local)
                  legacy.forEach((key, i) => store.put(stamps[i], stamp(key)))
                  store.delete(journal)
                }
              } catch (err) {
                failure = err
                store.transaction.abort()
              }
            }
          }
        })
      } catch (err) {
        if (localStorage.getItem(marker) === id) await repair()
        else await transaction('readwrite', (s) => s.delete(journal))
        throw failure ?? err
      }
      localStorage.removeItem(marker)
    }),
  )
}

// Locate private draft slots even when their associated activity was removed.
// A removed slot retains only a revision marker, with no prompt or history.
export async function writtenScopes() {
  const prefix = 'writtenDraft:'
  await queue
  const keys = []
  await transaction('readonly', (store) => {
    const cursor = store.openCursor(IDBKeyRange.bound(prefix, prefix + '\uffff'))
    cursor.onsuccess = () => {
      const row = cursor.result
      if (!row) return
      if (row.value?.current) keys.push(row.key.slice(prefix.length))
      row.continue()
    }
  })
  return keys
}
