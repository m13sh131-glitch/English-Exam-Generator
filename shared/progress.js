import { result, weight } from './assessment.js'

export const groupCode = (value) => {
  if (typeof value !== 'string' || !/^([a-z0-9_-]{1,32})?$/i.test(value))
    throw Error('Use a private class code with up to 32 letters, digits, hyphens or underscores.')
  return value.toUpperCase()
}
export const related = (all, activity) =>
  all.filter((a) => groupCode(a.group ?? '') === groupCode(activity.group ?? ''))
export function directory(all) {
  const groups = new Map()
  for (const activity of all) {
    const key = groupCode(activity.group ?? '')
    if (!key) continue
    // The most recently created activity supplies the reusable roster.
    // Earlier assignments keep their own enrollment snapshots.
    if (!groups.has(key)) groups.set(key, activity.roster || [])
  }
  return groups
}
export function progress(all, activity) {
  if (!activity.group) throw Error('Choose a class first.')
  const students = new Map()
  function find(code) {
    const id = code.toLowerCase()
    if (!students.has(id))
      students.set(id, { code, earned: 0, possible: 0, submitted: 0, missing: [], skills: new Map() })
    return students.get(id)
  }
  for (const a of related(all, activity)) {
    const received = new Set()
    for (const row of a.rows) {
      const student = find(row.code),
        score = result(a.items, row)
      received.add(row.code.toLowerCase())
      student.earned += score.score
      student.possible += score.max
      student.submitted++
      a.items.forEach((q, i) => {
        const skill = q.skill || q.category || 'Other'
        const totals = student.skills.get(skill) || [0, 0]
        totals[0] += score.points[i]
        totals[1] += weight(q)
        student.skills.set(skill, totals)
      })
    }
    for (const code of a.roster || []) if (!received.has(code.toLowerCase())) find(code).missing.push(a.title)
  }
  return [...students.values()]
}
export function removeStudent(all, activity, code) {
  if (!activity.group || !code) throw Error('Choose a class and code.')
  const keep = (value) => value.toLowerCase() !== code.toLowerCase()
  const group = groupCode(activity.group)
  return all.map((a) =>
    groupCode(a.group ?? '') === group
      ? {
          ...a,
          roster: a.roster?.filter(keep),
          rows: a.rows.filter((r) => keep(r.code)),
        }
      : a,
  )
}
