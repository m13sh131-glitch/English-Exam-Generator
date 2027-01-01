import { weight, classify } from './assessment.js'
import { normalize, shuffle, signature } from '../engine.js'
const dimensions = ['unit', 'lesson', 'skill', 'objective', 'difficulty', 'type', 'marks']
export function constraints(text) {
  const seen = new Set()
  const rules = text
    .split(/\r?\n/)
    .filter((s) => s.trim())
    .map((s, i) => {
      const [field, value, n, ...extra] = s.split('|').map(normalize)
      if (!dimensions.includes(field) || !value || extra.length || !/^\d{1,3}$/.test(n) || +n > 100)
        throw Error('Check target line ' + (i + 1) + '. Use field | value | count.')
      const key = field + '|' + value
      if (seen.has(key)) throw Error('Combine repeated targets for ' + key + '.')
      seen.add(key)
      return { field, value, count: +n }
    })
  if (rules.length > 40) throw Error('Use up to 40 targets.')
  return rules
}
// Bounded exact integer search over equivalence groups, never a best-effort substitution.
export function selectExact(pool, count, marks, rules, rng = Math.random) {
  const groups = new Map(),
    ids = new Set(),
    need = [count, marks, ...rules.map((r) => r.count)]
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100 ||
    !Number.isInteger(marks) ||
    marks < count ||
    marks > count * 100
  )
    throw Error('Adjust total marks to fit the question count.')
  for (const q of shuffle(pool, rng)) {
    const id = signature(q)
    if (ids.has(id) || q.status === 'Rejected') continue
    ids.add(id)
    const meta = { ...q, ...classify(q), marks: weight(q) }
    const v = [1, weight(q), ...rules.map((r) => +(normalize(meta[r.field] ?? '') === r.value))]
    const key = v.join()
    if (!groups.has(key)) groups.set(key, { v, items: [] })
    groups.get(key).items.push(q)
  }
  const rows = [...groups.values()].sort(
    (a, b) => b.v.slice(2).reduce((s, n) => s + n, 0) - a.v.slice(2).reduce((s, n) => s + n, 0),
  )
  if (rows.length > 150) throw Error('Narrow the candidate pool before solving.')
  const cap = [need.map(() => 0)]
  for (const r of rows.slice().reverse()) cap.unshift(cap[0].map((n, k) => n + r.v[k] * r.items.length))
  for (const [k, n] of need.entries())
    if (n > cap[0][k])
      throw Error(
        'Only ' +
          cap[0][k] +
          ' available for ' +
          (k < 2 ? ['questions', 'marks'][k] : rules[k - 2].field + ' ' + rules[k - 2].value) +
          '. Lower the target or add eligible items.',
      )
  let budget = 50000
  const failed = new Set(),
    chosen = []
  function visit(i, left) {
    if (--budget < 0) throw Error('Search limit reached. Narrow the item pool or simplify targets.')
    if (left.some((n, k) => n < 0 || n > cap[i][k] || (k > 1 && n > left[0])) || left[1] < left[0])
      return false
    if (!left[0]) {
      chosen.length = i
      return left[1] === 0
    }
    const key = i + '|' + left.join()
    if (failed.has(key)) return false
    const row = rows[i]
    for (let n = Math.min(left[0], row.items.length); n >= 0; n--) {
      chosen[i] = n
      if (
        visit(
          i + 1,
          left.map((v, k) => v - n * row.v[k]),
        )
      ) {
        chosen.length = Math.max(i + 1, chosen.length)
        return true
      }
    }
    failed.add(key)
    chosen.length = i
    return false
  }
  if (!visit(0, need))
    throw Error('These totals cannot coincide. Check overlapping groups and marks, then relax a target.')
  return rows.flatMap((r, i) => r.items.slice(0, chosen[i] ?? 0))
}
