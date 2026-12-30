const { app, BrowserWindow, session, shell, Menu } = require('electron')
const path = require('node:path')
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
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true },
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
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
  session.defaultSession.setPermissionCheckHandler(() => false)
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      { label: 'File', submenu: [{ role: 'quit' }] },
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
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
