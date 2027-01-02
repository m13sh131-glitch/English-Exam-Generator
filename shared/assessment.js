// Deterministic assessment rules. No learner identity or browser dependency.
export const weight = (q) => (Number.isInteger(q.marks) && q.marks >= 1 && q.marks <= 100 ? q.marks : 1)
export const totalMarks = (items) => items.reduce((sum, q) => sum + weight(q), 0)
export function result(items, row) {
  if (row.credit !== undefined && (!Array.isArray(row.credit) || row.credit.length !== items.length))
    throw Error('Check the number of credits.')
  const points = items.map((q, i) => {
    const value = row.credit?.[i]
    if (value == null) return q.options[row.answers[i]] === q.correct ? weight(q) : 0
    if (!Number.isFinite(value) || value < 0 || value > weight(q) || !Number.isInteger(value * 2))
      throw Error('Use half marks up to the question maximum.')
    return value
  })
  const score = points.reduce((a, b) => a + b, 0),
    max = totalMarks(items)
  return { points, score, max, fraction: max ? score / max : 0 }
}
export function classify(q) {
  const words = String(q.question ?? '').match(/[\p{L}\p{N}]+/gu) ?? []
  const skill = q.skill || q.category || (q.image ? 'Illustrated' : 'General')
  const type = q.type || (q.image ? 'Illustrated' : /_{2,}/.test(q.question) ? 'Gap fill' : 'Choice')
  const inferred = !q.difficulty || q.difficulty === 'Unrated'
  const difficulty = inferred
    ? words.length >= 22
      ? 'Stretch'
      : words.length >= 9
        ? 'Core'
        : 'Foundation'
    : q.difficulty
  const objectives = {
    Grammar: 'Select a form that fits the sentence.',
    Vocabulary: 'Use context to identify a word.',
    Reading: 'Locate evidence in a passage.',
    Spelling: 'Recognize standard spelling.',
    Letters: 'Identify letters in words.',
    Illustrated: 'Match visual evidence to a word or sentence.',
  }
  return {
    skill,
    type,
    difficulty,
    inferred,
    objective: q.objective || objectives[skill] || 'Set a learning objective.',
    source: q.source || 'Source not supplied',
    status: q.status || 'Pending',
  }
}
export function specification(items) {
  const map = new Map()
  for (const q of items) {
    const { skill, type, difficulty, objective } = classify(q)
    const row = {
      skill,
      type,
      difficulty,
      objective,
      unit: q.unit || '',
      lesson: q.lesson || '',
      marks: weight(q),
    }
    const key = JSON.stringify(row)
    if (!map.has(key)) map.set(key, { ...row, count: 0 })
    map.get(key).count++
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v)
}
export function checkSpecification(forms, expected, count, marks) {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100 ||
    !Number.isInteger(marks) ||
    marks < count ||
    marks > 10000
  )
    throw Error('Check total questions and marks.')
  for (const form of forms) {
    if (
      form.items.length !== count ||
      totalMarks(form.items) !== marks ||
      JSON.stringify(specification(form.items)) !== JSON.stringify(expected) ||
      form.items.some(
        (q, i) => q.options[q.answerIndex] !== q.correct || 'ABCD'[q.answerIndex] !== form.key[i],
      )
    )
      throw Error('The form does not match the specification or key.')
  }
  return true
}
