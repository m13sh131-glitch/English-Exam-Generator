import { validImage, validText, decodeImages, credit } from '../shared/packages.js'
import { normalize } from '../engine.js'
export function makeTask(c) {
  return {
    type: c.written ? 'task8' : 'task6',
    id: c.id,
    title: c.title,
    audio: c.audio,
    credit,
    questions: c.items.map(({ question, options, image }) => ({ question, options, image })),
  }
}
export async function checkTask(t) {
  const valid = (q) =>
    validText(q?.question, 2000) &&
    Array.isArray(q.options) &&
    (t.type === 'task8'
      ? q.options.length === 0 || (q.options.length >= 2 && q.options.length <= 5)
      : q.options.length === 4) &&
    q.options.every((o) => validText(o, 500)) &&
    new Set(q.options.map(normalize)).size === q.options.length &&
    validImage(q.image)
  if (
    !['task6', 'task8'].includes(t?.type) ||
    !validText(t.title, 160) ||
    typeof t.audio !== 'string' ||
    t.audio.length > 4000 ||
    typeof t.id !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(t.id) ||
    !Array.isArray(t.questions) ||
    !t.questions.length ||
    t.questions.length > 100 ||
    !t.questions.every(valid)
  )
    throw Error('Invalid task file.')
  await decodeImages(t.questions)
  return t
}
