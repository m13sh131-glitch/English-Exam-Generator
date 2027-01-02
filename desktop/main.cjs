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
    icon: path.join(__dirname, 'icon512.png'),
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
    options.title = label('Save Teacher Hub export', 'حفظ الملف المصدّر')
    item.setSaveDialogOptions(options)
    item.once('done', (_event, state) => {
      if (state === 'interrupted' && trusted(wc))
        dialog.showErrorBox(
          label('Export interrupted', 'توقّف التصدير'),
          label(
            'Check the destination and available space, then try again.',
            'تحقق من الموقع والمساحة المتاحة ثم حاول مجددًا.',
          ),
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
        buttons: [label('Deny', 'رفض'), label('Allow once', 'السماح مرة واحدة')],
        defaultId: 0,
        cancelId: 0,
        message: ar
          ? 'هل تسمح باستخدام ' +
            types.map((t) => (t === 'audio' ? 'الميكروفون' : 'الكاميرا')).join(' و') +
            ' محليًا؟'
          : 'Allow local ' +
            types.map((t) => (t === 'audio' ? 'microphone' : 'camera')).join(' and ') +
            ' capture?',
      })
      callback(response === 1 && trusted(wc))
    } catch {
      callback(false)
    }
  })
  let ar = app.getLocale().startsWith('ar')
  const label = (english, arabic) => (ar ? arabic : english)
  function menu() {
    const item = (role, en, arabic) => ({ role, label: label(en, arabic) })
    const route = (id, en, arabic, accelerator) => ({
      label: label(en, arabic),
      accelerator,
      click: (_, win) => {
        if (trusted(win?.webContents)) win.webContents.send('workspace-view', id)
      },
    })
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: label('File', 'ملف'),
          submenu: [
            {
              label: label('Print…', 'طباعة…'),
              accelerator: 'CmdOrCtrl+P',
              click: (_, win) => {
                if (trusted(win?.webContents)) win.webContents.send('print-document')
              },
            },
            {
              label: label('Open downloads folder', 'فتح مجلد التنزيلات'),
              click: () => shell.openPath(app.getPath('downloads')),
            },
            { type: 'separator' },
            item('quit', 'Quit', 'إنهاء'),
          ],
        },
        {
          label: label('Workspace', 'مساحة العمل'),
          submenu: [
            route('Exam Studio', 'Exam Studio', 'استوديو الاختبارات', 'CmdOrCtrl+Shift+1'),
            route('Backups', 'Backups', 'النسخ الاحتياطية', 'CmdOrCtrl+Shift+2'),
            route('Resources', 'Resources', 'الموارد', 'CmdOrCtrl+Shift+3'),
            route('About', 'About', 'حول التطبيق'),
          ],
        },
        {
          label: label('Edit', 'تحرير'),
          submenu: [
            item('undo', 'Undo', 'تراجع'),
            item('redo', 'Redo', 'إعادة'),
            item('cut', 'Cut', 'قص'),
            item('copy', 'Copy', 'نسخ'),
            item('paste', 'Paste', 'لصق'),
            item('selectAll', 'Select all', 'تحديد الكل'),
          ],
        },
        {
          label: label('View', 'عرض'),
          submenu: [
            item('reload', 'Reload', 'إعادة التحميل'),
            item('resetZoom', 'Actual size', 'الحجم الفعلي'),
            item('zoomIn', 'Zoom in', 'تكبير'),
            item('zoomOut', 'Zoom out', 'تصغير'),
            item('togglefullscreen', 'Full screen', 'ملء الشاشة'),
            { type: 'separator' },
            {
              label: ar ? 'English menus' : 'القوائم بالعربية',
              click: () => {
                ar = !ar
                menu()
              },
            },
          ],
        },
      ]),
    )
  }
  menu()
  create()
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) create()
  })
}
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
