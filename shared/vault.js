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
export const erase = (key) => transaction('readwrite', (store) => store.delete(key))
