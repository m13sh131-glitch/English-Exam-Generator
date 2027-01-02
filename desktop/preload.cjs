// One-way menu events. No renderer access to IPC, Node, paths or arbitrary commands.
const { ipcRenderer } = require('electron')
ipcRenderer.on('print-document', () => {
  const action = document.querySelector('#press, #printView, #printReport, #printPlan')
  if (action) action.click()
  else window.print()
})
ipcRenderer.on('workspace-view', (_, view) => {
  if (!['Exam Studio', 'Backups', 'Resources', 'About'].includes(view)) return
  document.querySelector('nav [data-view="' + view + '"]')?.click()
})
