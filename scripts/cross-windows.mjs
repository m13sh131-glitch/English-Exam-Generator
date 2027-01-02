// Unsigned Linux cross-build. Use the pinned builder's NSIS reader (also used on
// macOS) to extract the uninstaller without executing any Windows program.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'

assert.equal(process.platform, 'linux', 'On Windows use npm run win inside desktop-stage.')
const require = createRequire(new URL('../desktop-stage/package.json', import.meta.url))
const { build, Platform, Arch } = require('electron-builder')
const { version } = require('./package.json')
assert.equal(
  require('app-builder-lib/package.json').version,
  '26.18.0',
  'Review NSIS adapter for the new builder version.',
)
const { WineVmManager } = require('app-builder-lib/out/vm/WineVm')
const { UninstallerReader } = require('app-builder-lib/out/targets/nsis/nsisUtil')
const projectDir = resolve('desktop-stage')
const installer = resolve(projectDir, 'dist', `English-Teacher-Hub-Setup-${version}.exe`)
const original = WineVmManager.prototype.exec
process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false'
try {
  WineVmManager.prototype.exec = async (file, args) => {
    assert.equal(resolve(file), installer)
    assert.deepEqual(args, [])
    await UninstallerReader.exec(installer, installer.slice(0, -3) + '__uninstaller.exe')
    return ''
  }
  await build({ projectDir, targets: Platform.WINDOWS.createTarget('nsis', Arch.x64), publish: 'never' })
} finally {
  WineVmManager.prototype.exec = original
}
