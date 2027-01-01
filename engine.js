export function shuffle(a, rng = Math.random) {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function generate(pool, count, mode = 'ordered', rng = Math.random) {
  pool = [...new Map(pool.filter(validate).map((q) => [signature(q), q])).values()]
  if (!Number.isInteger(count) || count < 1 || count > pool.length)
    throw Error('Choose a valid question count.')
  const positions = Array.from({ length: count }, (_, i) => i % 4)
  const pos = mode === 'ordered' ? positions : shuffle(positions, rng)
  return shuffle(pool, rng)
    .slice(0, count)
    .map((q, i) => {
      const options = shuffle(
        q.options.filter((x) => x !== q.correct),
        rng,
      )
      options.splice(pos[i], 0, q.correct)
      return { ...q, options, answerIndex:pos[i] }
    })
}
export function validate(q) {
  return (
    !!q &&
    typeof q.question === 'string' &&
    q.question.trim() &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((v) => typeof v === 'string' && v.trim()) &&
    new Set(q.options.map(normalize)).size === 4 &&
    q.options.includes(q.correct)
  )
}
export const escape = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const normalize = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ')
export const signature = (q) =>
  JSON.stringify([
    normalize(q.question),
    q.image?.id ?? q.image?.data ?? null,
    ...(q.question === 'Choose the correctly spelled word.' ? [q.correct] : []),
  ])
