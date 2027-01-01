// Legacy storage uses exact serialized revisions. Cross-tab restore owns these
// records until the IndexedDB transaction commits or recovery succeeds.
export const restoreMarker = 'eth.restore.pending'
export function requireStableWorkspace(storage = localStorage) {
  if (storage.getItem(restoreMarker) !== null)
    throw Error('Workspace restore pending. Keep this draft and finish recovery in another tab.')
}

// Use the same origin lock for saves, backups and restores. IDB editors
// additionally compare revisions in their own read/write transactions.
export function workspaceLock(fn) {
  return globalThis.navigator?.locks?.request
    ? navigator.locks.request('eth.restore', async () => fn())
    : fn()
}
export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
export function store(key, value) {
  try {
    const raw = JSON.stringify(value)
    if (key === 'eth.v7.progress') requireStableWorkspace()
    localStorage.setItem(key, raw)
    return true
  } catch {
    return false
  }
}
export function download(name, data, type = 'application/json') {
  const link = document.createElement('a')
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }))
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

// Keep the exact bytes seen by the editor. A missing key and a failed read
// must remain distinct, or the first save could destroy an unreadable library.
export function savedList(key, validRow, storage) {
  let baseline,
    items = []
  const unreadable = 'Cannot read saved work. Keep the original data and export your draft.'
  const unavailable = 'Storage full or blocked. Export your draft instead.'
  let warning
  try {
    storage ??= localStorage
    const raw = storage.getItem(key)
    const parsed = JSON.parse(raw ?? '[]')
    if (!Array.isArray(parsed) || !parsed.every(validRow)) throw Error()
    items = parsed
    baseline = raw
  } catch {
    warning = unreadable
  }
  return {
    warning,
    get items() {
      return items
    },
    replace(next) {
      if (warning) throw Error(warning)
      if (!Array.isArray(next) || !next.every(validRow)) throw Error('Check your draft before saving.')
      const raw = JSON.stringify(next)
      const expected = baseline
      return workspaceLock(async () => {
        if (baseline !== expected)
          throw Error('Saved work changed in another tab. Export your draft, then reload.')
        let current
        try {
          current = storage.getItem(key)
        } catch {
          throw Error(unavailable)
        }
        requireStableWorkspace(storage)
        if (current !== baseline)
          throw Error('Saved work changed in another tab. Export your draft, then reload.')
        try {
          if (storage === globalThis.localStorage) {
            const { commitLegacy } = await import('./vault.js')
            await commitLegacy(key, expected, raw)
          } else storage.setItem(key, raw)
        } catch (err) {
          if (err?.name !== 'QuotaExceededError' && storage === globalThis.localStorage) throw err
          throw Error(unavailable)
        }
        baseline = raw
        items = next
      })
    },
  }
}
