const { app, BrowserWindow, session, shell, Menu, dialog } = require('electron')
const path = require('node:path')
const { saveDialog, focusExisting } = require('./native.cjs')
const { pathToFileURL } = require('node:url')
const entry = pathToFileURL(path.join(__dirname, 'index.html')).href
function external(url) {
  try {
    const u = new URL(url)
    if (
      u.protocol === 'https:' &&
      ['github.com', 'ien.edu.sa'].includes(u.hostname) &&
      !u.username &&
      !u.password &&
      !u.port
    )
      shell.openExternal(u.href)
  } catch {}
}
function create() {
  const win = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 760,
    minHeight: 540,
    backgroundColor: '#f7f8fc',
    title: 'English Teacher Hub',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  })
  win.webContents.setWindowOpenHandler(({ url }) => {
    external(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== entry) {
      event.preventDefault()
      external(url)
    }
  })
  win.webContents.on('will-attach-webview', (event) => event.preventDefault())
  win.loadFile('index.html')
}
if (process.platform === 'win32') app.setAppUserModelId('org.englishteacherhub.desktop')
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => focusExisting(BrowserWindow.getAllWindows()))
  app.whenReady().then(start)
}
function start() {
  // Only the top-level packaged application may prompt for capture.
  const trusted = (wc) => wc && !wc.isDestroyed() && wc.getURL() === entry
  session.defaultSession.on('will-download', (event, item, wc) => {
    const options = trusted(wc) && saveDialog(item, app.getPath('downloads'))
    if (!options) return event.preventDefault()
    item.setSaveDialogOptions(options)
    item.once('done', (_event, state) => {
      if (state === 'interrupted' && trusted(wc))
        dialog.showErrorBox(
          'Export interrupted',
          'Check the destination and available space, then try again.',
        )
    })
  })
  session.defaultSession.setPermissionCheckHandler(
    (wc, permission, _origin, details) =>
      trusted(wc) &&
      permission === 'media' &&
      details.requestingUrl === entry &&
      ['audio', 'video'].includes(details.mediaType),
  )
  session.defaultSession.setPermissionRequestHandler(async (wc, permission, callback, details) => {
    const types = details.mediaTypes
    if (
      !trusted(wc) ||
      permission !== 'media' ||
      details.requestingUrl !== entry ||
      !details.isMainFrame ||
      !Array.isArray(types) ||
      !types.length ||
      !types.every((t) => ['audio', 'video'].includes(t))
    )
      return callback(false)
    try {
      const { response } = await dialog.showMessageBox(BrowserWindow.fromWebContents(wc), {
        type: 'question',
        buttons: ['Deny', 'Allow once'],
        defaultId: 0,
        cancelId: 0,
        message:
          'Allow local ' +
          types.map((t) => (t === 'audio' ? 'microphone' : 'camera')).join(' and ') +
          ' capture?',
      })
      callback(response === 1 && trusted(wc))
    } catch {
      callback(false)
    }
  })
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: 'File',
        submenu: [
          {
            label: 'Print…',
            accelerator: 'CmdOrCtrl+P',
            click: (_, win) => {
              if (trusted(win?.webContents)) win.webContents.send('print-document')
            },
          },
          { label: 'Open downloads folder', click: () => shell.openPath(app.getPath('downloads')) },
          { type: 'separator' },
          { role: 'quit' },
        ],
      },
      {
        label: 'Edit',
        submenu: [
          { role: 'undo' },
          { role: 'redo' },
          { role: 'cut' },
          { role: 'copy' },
          { role: 'paste' },
          { role: 'selectAll' },
        ],
      },
      {
        label: 'View',
        submenu: [
          { role: 'reload' },
          { role: 'resetZoom' },
          { role: 'zoomIn' },
          { role: 'zoomOut' },
          { role: 'togglefullscreen' },
        ],
      },
    ]),
  )
  create()
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) create()
  })
}
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
