import { catalog } from '../assets/catalog.js'
import { validate, signature } from '../engine.js'
export const credit =
  'Twemoji © Twitter and contributors (CC BY 4.0), https://github.com/jdecked/twemoji · https://creativecommons.org/licenses/by/4.0/ · optimized and resized. ETH diagrams MIT.'
export const validText = (s, n) =>
  typeof s === 'string' && s.trim().length > 0 && s.length <= n && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s)
export function validImage(p) {
  if (p === undefined) return true
  if (!p || !validText(p.alt, 240) || !Number.isInteger(p.size) || p.size < 45 || p.size > 180) return false
  if (typeof p.id === 'string') return Object.hasOwn(catalog, p.id) && p.data === undefined
  return (
    p.id === undefined &&
    typeof p.data === 'string' &&
    p.data.length < 400000 &&
    /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(p.data)
  )
}
export async function decodeImages(items) {
  for (const { image } of items) {
    if (!validImage(image)) throw Error('Invalid picture or alternative text.')
    if (image?.data) {
      const img = new Image()
      img.src = image.data
      await img.decode()
      if (img.naturalWidth > 800 || img.naturalHeight > 800) throw Error('Oversize image.')
    }
  }
}
export function review(items) {
  if (
    !Array.isArray(items) ||
    !items.length ||
    items.length > 100 ||
    !items.every(
      (q) =>
        validate(q) &&
        validText(q.question, 400) &&
        q.options.every((o) => validText(o, 140)) &&
        validImage(q.image),
    )
  )
    throw Error('Check the questions, pictures and four different answers per item.')
  if (new Set(items.map(signature)).size !== items.length)
    throw Error('Remove repeated questions before continuing.')
  return items
}
export const licenses = ['Private classroom use', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC0 1.0', 'MIT']
export function parsePack(p) {
  if (
    p?.format !== 'eth/7' ||
    !['exam', 'worksheet', 'game'].includes(p.kind) ||
    !validText(p.title, 120) ||
    !licenses.includes(p.license) ||
    !validText(p.author, 120) ||
    !Number.isInteger(p.grade) ||
    p.grade < 0 ||
    p.grade > 12 ||
    typeof p.audio !== 'string' ||
    p.audio.length > 4000
  )
    throw Error('Invalid content package.')
  const { kind, title, grade, author, license, audio } = p
  const game = {}
  if (kind === 'game') {
    if (
      !validText(p.objective, 200) ||
      !['quiz', 'race', 'goal', 'cards', 'recall', 'tiles', 'dictation'].includes(p.mode) ||
      ![1, 2, 3].includes(p.difficulty)
    )
      throw Error('Check game settings.')
    Object.assign(game, { mode: p.mode, objective: p.objective, difficulty: p.difficulty })
  }
  const items = review(p.items).map(({ question, options, correct, image }, i) => ({
    question,
    options,
    correct,
    image,
    id: 'custom-' + i,
    grade,
    category: 'Imported',
  }))
  const pack = { format: 'eth/7', kind, title, grade, author, license, audio, credit, items, ...game }
  if (new Blob([JSON.stringify(pack)]).size > 6000000)
    throw Error('Split this package into smaller sets under 6 MB.')
  return pack
}
export async function readPack(file) {
  if (!file || file.size > 6000000) throw Error('Choose an ETH package under 6 MB.')
  const pack = parsePack(JSON.parse(await file.text()))
  await decodeImages(pack.items)
  return pack
}
