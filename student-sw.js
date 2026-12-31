// Scope by deployment path so other independent projects on the same Pages host are left alone.
const prefix = 'eth-v7:' + self.registration.scope + ':'
const version = prefix + 'beta1.2'
const files = [
  './',
  './?student',
  './?kids',
  './index.html',
  './generator.html',
  './app.js?v=7',
  './style.css?v=7',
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
  './teacher/design.js',
  './teacher/insights.js',
  './teacher/live.js',
  './teacher/omr.js',
  './teacher/quality.js',
  './teacher/scan-worker.js',
  './teacher/source.js',
  './shared/scenes.js',
  './shared/vault.js',
  './shared/content.js',
  './shared/media.js',
  './shared/packages.js',
  './shared/storage.js',
  './shared/voice.js',
  './student/task.js',
  './teacher/creator.js',
  './teacher/exports.js',
  './teacher/lesson.js',
  './teacher/pictures.js',
  './teacher/shell.js',
  './teacher/shell.css',
  './kids/activities.js',
  './kids/engine.js',
  './kids/play.css',
  './kids/progress.js',
  './kids/tracing.js',
  './kids/tutor.js',
  './kids/zone.js',
]
const urls = new Set(files.map((p) => new URL(p, self.location).href))
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches.open(version).then((cache) => cache.addAll(files.map((p) => new Request(p, { cache: 'reload' })))),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith(prefix) && k !== version) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !urls.has(req.url)) return
  event.respondWith(caches.open(version).then(async (cache) => (await cache.match(req)) || fetch(req)))
})
