// Run after npm run win. Reject the small intermediate uninstaller left by failed NSIS builds.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  createReadStream,
  readFileSync,
  openSync,
  readSync,
  closeSync,
  writeFileSync,
  statSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const root = 'desktop-stage'
const { extractFile } = createRequire(new URL('../desktop-stage/package.json', import.meta.url))(
  '@electron/asar',
)
const { version } = JSON.parse(readFileSync('package.json'))
const dist = join(root, 'dist'),
  unpacked = join(dist, 'win-unpacked')
const filename = 'English-Teacher-Hub-Setup-' + version + '.exe'
const setup = join(dist, filename)
function machine(file) {
  const buffer = Buffer.alloc(4096)
  const fd = openSync(file, 'r')
  try {
    readSync(fd, buffer, 0, buffer.length, 0)
  } finally {
    closeSync(fd)
  }
  assert.equal(buffer.toString('ascii', 0, 2), 'MZ')
  const offset = buffer.readUInt32LE(60)
  assert.equal(buffer.readUInt32LE(offset), 0x4550)
  return buffer.readUInt16LE(offset + 4)
}
assert.equal(machine(join(unpacked, 'English Teacher Hub.exe')), 0x8664, 'Expected x64 Electron')
assert.ok([0x14c, 0x8664].includes(machine(setup)), 'Expected NSIS executable')
assert.ok(statSync(setup).size > 40_000_000, 'Incomplete installer')
const archive = join(unpacked, 'resources', 'app.asar')
assert.equal(JSON.parse(extractFile(archive, 'package.json')).version, version)
const required = [
  'index.html',
  'student-sw.js',
  'LICENSE',
  'PDFJS-LICENSE.txt',
  'assets/NOTICE.txt',
  'main.cjs',
  'native.cjs',
  'preload.cjs',
]
for (const [, name] of readFileSync('student-sw.js', 'utf8').matchAll(/'\.\/([^'?]+)(?:\?[^']*)?'/g))
  required.push(name)
for (const name of new Set(required)) {
  const source = readFileSync(name.endsWith('.cjs') ? join('desktop', name) : name)
  assert.ok(source.equals(extractFile(archive, name)), 'Missing or stale ' + name)
}
// Validate the embedded icons in the actual Windows executable, not just the source ICO.
const ico = readFileSync('desktop/app.ico')
const exe = readFileSync(join(unpacked, 'English Teacher Hub.exe'))
for (let i = 0; i < ico.readUInt16LE(4); i++) {
  const pos = 6 + i * 16
  const start = ico.readUInt32LE(pos + 12)
  assert.ok(
    exe.includes(ico.subarray(start, start + ico.readUInt32LE(pos + 8))),
    'Missing embedded icon ' + i,
  )
}
assert.ok(exe.includes(Buffer.from('English Teacher Hub', 'utf16le')), 'Missing product metadata')
const hash = createHash('sha256')
for await (const bytes of createReadStream(setup)) hash.update(bytes)
const line = hash.digest('hex') + '  ' + filename + '\n'
writeFileSync(setup + '.sha256', line)
console.log('Verified x64 executable and packaged files. Installer checksum', line)
