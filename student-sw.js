// Scope by deployment path so other independent projects on the same Pages host are left alone.
const old = 'eth-v7:' + self.registration.scope + ':'
const prefix = 'eth-v8:' + self.registration.scope + ':'
const version = prefix + 'beta4.29'
const files = [
  './',
  './?student',
  './?kids',
  './?phonics',
  './index.html',
  './generator.html',
  './app.js',
  './style.css?v=8',
  './engine.js',
  './bank.js',
  './pdf.js',
  './reader.js',
  './worker.js',
  './student.webmanifest',
  './hub.webmanifest',
  './icon192.png',
  './icon512.png',
  './assets/fox.svg',
  './assets/library.svg',
  './assets/dm.woff2',
  './assets/drawings.js',
  './assets/catalog.js',
  './assets/icons.js',
  './teacher/backup.js',
  './teacher/workspace.js',
  './teacher/design.js',
  './teacher/sheets.js',
  './teacher/folio.js',
  './teacher/insights.js',
  './teacher/groups.js',
  './teacher/written.js',
  './teacher/prompt-drafts.js',
  './shared/written.js',
  './shared/progress.js',
  './teacher/live.js',
  './teacher/omr.js',
  './teacher/camera.js',
  './teacher/quality.js',
  './teacher/scan-worker.js',
  './teacher/source.js',
  './shared/scenes.js',
  './shared/vault.js',
  './shared/archive.js',
  './shared/assessment.js',
  './shared/constraints.js',
  './teacher/ai.js',
  './teacher/deck.js',
  './teacher/planner.js',
  './teacher/resources.js',
  './teacher/start.js',
  './teacher/demo.js',
  './teacher/arabic.js',
  './assets/shelves.js',
  './assets/garden.json',
  './assets/collection.js',
  './shared/content.js',
  './shared/editorial.js',
  './shared/spelling.js',
  './shared/reading.js',
  './shared/media.js',
  './shared/packages.js',
  './shared/storage.js',
  './shared/voice.js',
  './shared/transcript.js',
  './student/task.js',
  './teacher/creator.js',
  './teacher/exports.js',
  './teacher/lesson.js',
  './teacher/pictures.js',
  './teacher/shell.js',
  './teacher/shell.css',
  './kids/activities.js',
  './kids/phonics-data.js',
  './kids/phonics-art.js',
  './kids/phonics.js',
  './kids/phonics-games.js',
  './kids/phonics-print.js',
  './kids/phonics-teacher.js',
  './kids/phonics-school.js',
  './shared/office.js',
  './kids/phonics-player.js',
  './kids/phonics.css',
  './assets/phonics-audio.js',
  './assets/naskh.woff2',
  './kids/engine.js',
  './kids/play.css',
  './kids/progress.js',
  './kids/tracing.js',
  './kids/arabic-paths.js',
  './kids/tutor.js',
  './kids/zone.js',
]
const urls = new Set(files.map((p) => new URL(p, self.location).href))
self.addEventListener('message', (e) => {
  if (e.data === 'activate') e.waitUntil(self.skipWaiting())
})
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches.open(version).then((cache) => cache.addAll(files.map((p) => new Request(p, { cache: 'reload' })))),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if ((k.startsWith(prefix) || k.startsWith(old)) && k !== version) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !urls.has(req.url)) return
  event.respondWith(
    caches.open(version).then(async (cache) => {
      const found = await cache.match(req)
      if (found) return found
      const response = await fetch(req, { cache: 'reload' })
      if (response.ok && !response.redirected) await cache.put(req, response.clone()).catch(() => {})
      return response
    }),
  )
})
