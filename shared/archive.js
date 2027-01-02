// Version 8 stays readable. Version 9 stores separately hashed JSON values,
// allowing incremental encoding and validation without one giant JSON string.
import { workspaceKeys, legacy, safeJSON, seal, verify } from './vault.js'
const names = [...legacy, ...workspaceKeys],
  prefix = 'ETH9\n'
const maxPart = 16_000_000
function limit(mb) {
  if (!Number.isInteger(mb) || mb < 16 || mb > 128)
    throw Error('Choose a backup limit between 16 and 128 MB.')
  return mb * 1_000_000
}
async function checksum(blob) {
  const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('')
}
export async function encodeArchive(data, mb = 96) {
  const max = limit(mb),
    parts = [],
    manifest = []
  let size = 0
  for (const k of names) {
    if (k === 'phonics' && !Object.hasOwn(data.records, k)) continue
    const blob = new Blob([JSON.stringify((legacy.includes(k) ? data.local : data.records)[k])])
    size += blob.size
    if (blob.size > maxPart || size > max)
      throw Error('Backup exceeds the chosen limit. Export individual projects.')
    parts.push(blob)
    manifest.push({ key: k, bytes: blob.size, hash: await checksum(blob) })
  }
  if (size < 11_999_000) return new Blob([JSON.stringify(await seal(data))], { type: 'application/json' })
  const header = JSON.stringify(await seal(manifest))
  const result = new Blob([prefix, String(header.length).padStart(6, '0'), header, ...parts], {
    type: 'application/octet-stream',
  })
  if (result.size > max) throw Error('Backup exceeds the chosen limit.')
  return result
}
export async function decodeArchive(file, mb = 96) {
  if (!file || !file.size || file.size > limit(mb)) throw Error('Check backup size or increase the limit.')
  const first = await file.slice(0, 11).text()
  if (!first.startsWith(prefix)) {
    if (file.size > 12_000_000) throw Error('Unrecognized large backup.')
    return verify(safeJSON(await file.text()))
  }
  const header = Number(first.slice(5))
  if (!Number.isInteger(header) || header < 1 || header > 4096) throw Error('Invalid backup header.')
  let offset = 11 + header
  const manifest = await verify(safeJSON(await file.slice(11, offset).text()))
  if (!Array.isArray(manifest) || ![names.length, names.length - 1].includes(manifest.length))
    throw Error('Incomplete backup.')
  const data = { format: 'eth-workspace/8', local: {}, records: {} }
  for (const [i, part] of manifest.entries()) {
    const { key, bytes, hash } = part
    if (
      key !== names[i] ||
      !Number.isInteger(bytes) ||
      bytes < 1 ||
      bytes > maxPart ||
      offset + bytes > file.size
    )
      throw Error('Invalid backup segment.')
    const blob = file.slice(offset, offset + bytes)
    if ((await checksum(blob)) !== hash) throw Error('Damaged backup segment.')
    const target = legacy.includes(key) ? data.local : data.records
    target[key] = safeJSON(await blob.text(), maxPart)
    offset += bytes
  }
  if (offset !== file.size) throw Error('Unexpected trailing data.')
  return data
}
