import http from 'node:http'
import { readFile } from 'node:fs/promises'
const host = '127.0.0.1:8137'
const types = {
  js: 'text/javascript',
  css: 'text/css',
  html: 'text/html',
  webmanifest: 'application/manifest+json',
  png: 'image/png',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  json: 'application/json',
  txt: 'text/plain',
}
http
  .createServer(async (req, res) => {
    const fail = (status) => {
      res.writeHead(status)
      res.end()
    }
    if (process.argv.includes('--ocr') && req.headers.host === host && req.method === 'POST')
      return (await import('./scripts/ocr.mjs')).recognize(req, res)
    if (req.headers.host !== host || req.method !== 'GET') return fail(403)
    const path = req.url.split('?')[0]
    const name = path === '/' ? 'index.html' : path.slice(1)
    if (
      !/^(index\.html|generator\.html|style\.css|(?:app|bank|engine|pdf|reader|worker|student-sw)\.js|(?:shared|teacher|student|assets|kids)\/[a-zA-Z0-9-]+\.(?:js|css|woff2|svg|json|txt)|(?:hub|student)\.webmanifest|icon(?:192|512)\.png)$/.test(
        name,
      )
    )
      return fail(404)
    try {
      const bytes = await readFile(new URL(name, import.meta.url))
      res.writeHead(200, {
        'Content-Type': types[name.split('.').pop()],
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      })
      res.end(bytes)
    } catch {
      fail(404)
    }
  })
  .listen(8137, '127.0.0.1', () => console.log('http://' + host))
