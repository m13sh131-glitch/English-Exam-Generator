import { mkdirSync, cpSync, readFileSync } from 'node:fs'
const stage = 'desktop-stage'
mkdirSync(stage, { recursive: true })
const files = [
  'index.html',
  'generator.html',
  'style.css',
  'app.js',
  'engine.js',
  'pdf.js',
  'reader.js',
  'worker.js',
  'student-sw.js',
  'bank.js',
  'hub.webmanifest',
  'student.webmanifest',
  'icon192.png',
  'icon512.png',
  'PDFJS-LICENSE.txt',
  'LICENSE',
  'assets',
  'kids',
  'shared',
  'student',
  'teacher',
]
for (const file of files) cpSync(file, stage + '/' + file, { recursive: true })
for (const file of ['app.ico', 'main.cjs', 'preload.cjs', 'native.cjs', 'package.json', 'package-lock.json'])
  cpSync('desktop/' + file, stage + '/' + file)
if (
  JSON.parse(readFileSync('package.json')).version !==
  JSON.parse(readFileSync(stage + '/package.json')).version
)
  throw Error('Desktop version mismatch')
console.log('Desktop resources staged')
