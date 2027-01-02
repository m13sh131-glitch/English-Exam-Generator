const path = require('node:path')

// Save through Chromium's own dialog. No renderer-supplied path is opened by Node.
function saveDialog(item, downloads) {
  if (!item.getURL().startsWith('blob:')) return null
  const name = path.win32.basename(item.getFilename()).replace(/[\x00-\x1f<>:"/\\|?*]/g, '_')
  const ext = path.extname(name).slice(1).toLowerCase()
  if (
    !['json', 'pdf', 'docx', 'pptx', 'xlsx', 'html', 'txt', 'csv', 'png', 'jpg', 'jpeg', 'webm'].includes(ext)
  )
    return null
  if (/^(con|prn|aux|nul|com\d|lpt\d)\s*\./i.test(name)) return null
  return {
    title: 'Save Teacher Hub export',
    defaultPath: path.join(downloads, name),
    filters: [{ name: ext.toUpperCase(), extensions: [ext] }],
    showOverwriteConfirmation: true,
  }
}

function focusExisting(windows) {
  const win = windows.find((w) => !w.isDestroyed())
  if (!win) return
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}
module.exports = { saveDialog, focusExisting }
