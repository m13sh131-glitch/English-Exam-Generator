// All bytes are local. A checksum is not a signature or authorization.
export async function digest(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  if (bytes.length > 12_000_000) throw Error('Reduce the project to under 12 MB.')
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('')
}
export function safeJSON(text) {
  if (typeof text !== 'string' || text.length > 12_000_000) throw Error('Invalid or oversized file.')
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
    const tx = db.transaction('records', mode)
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
export function put(key, data) {
  const record = seal(data)
  const action = queue.then(async () => {
    const next = await record
    await transaction('readwrite', (store) => {
      const read = store.get(key)
      read.onsuccess = () => store.put({ current: next, previous: read.result?.current }, key)
    })
  })
  queue = action.catch(() => {})
  return action
}
export async function get(key, previous = false) {
  await queue
  const row = await transaction('readonly', (store) => store.get(key))
  const snapshot = previous ? row?.previous : row?.current
  return snapshot ? verify(snapshot) : null
}
// A removal must follow already queued saves, even if their digests are pending.
export function erase(key) {
  const action = queue.then(() => transaction('readwrite', (store) => store.delete(key)))
  queue = action.catch(() => {})
  return action
}

// Workspace backups cover only owned keys. Keep unrelated origin data untouched.
const keys = ['planner', 'design', 'template', 'deck', 'resources']
const legacy = ['eth5', 'eth.classes', 'eth.games', 'eth.v7.progress']
const localValues = () => Object.fromEntries(legacy.map((k) => [k, localStorage.getItem(k)]))
export async function workspaceSnapshot() {
  await queue
  const records = {}
  await transaction('readonly', (store) => {
    for (const k of keys) {
      const read = store.get(k)
      read.onsuccess = () => (records[k] = read.result?.current ?? null)
    }
  })
  return { format: 'eth-workspace/8', local: localValues(), records }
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

export function replaceWorkspace(before, after) {
  const action = queue.then(async () => {
    let touched = false,
      failure
    try {
      await transaction('readwrite', (store) => {
        let pending = keys.length
        for (const k of keys) {
          const read = store.get(k)
          read.onsuccess = () => {
            if (failure) return
            try {
              if ((read.result?.current?.sha256 ?? null) !== (before.records[k]?.sha256 ?? null))
                throw Error('Workspace changed. Reopen the backup.')
              if (after.records[k])
                store.put({ current: after.records[k], previous: read.result?.current }, k)
              else store.delete(k)
              if (--pending === 0) {
                if (legacy.some((name) => localStorage.getItem(name) !== before.local[name]))
                  throw Error('Workspace changed. Reopen the backup.')
                touched = true
                writeLocal(after.local)
              }
            } catch (err) {
              failure = err
              store.transaction.abort()
            }
          }
        }
      })
    } catch (err) {
      if (touched) writeLocal(before.local)
      throw failure || err
    }
  })
  queue = action.catch(() => {})
  return action
}
