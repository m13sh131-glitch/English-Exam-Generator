import { validText, validImage } from './packages.js'
import { normalize, shuffle } from '../engine.js'
export const writtenTypes = [
  'Short answer',
  'Guided composition',
  'True or false',
  'Matching',
  'Multiple choice',
]

// The teacher supplies explicit scoring criteria. Never infer writing ability
// or treat an absent mark as a correct answer.
export function checkWritten(items) {
  if (!Array.isArray(items) || !items.length || items.length > 40)
    throw Error('Add 1 to 40 written questions.')
  const seen = new Set()
  for (const q of items) {
    if (
      !q ||
      !writtenTypes.includes(q.category) ||
      !validText(q.question, 800) ||
      !validText(q.correct, 600) ||
      !validText(q.skill, 80) ||
      !Array.isArray(q.options) ||
      !validImage(q.image) ||
      (q.category === 'Multiple choice'
        ? q.options.length < 2 ||
          q.options.length > 5 ||
          !q.options.includes(q.correct) ||
          !q.options.every((o) => validText(o, 140)) ||
          new Set(q.options.map(normalize)).size !== q.options.length
        : q.options.length !== 0) ||
      !Number.isInteger(q.marks) ||
      q.marks < 1 ||
      q.marks > 100 ||
      !Number.isInteger(q.writingLines) ||
      q.writingLines < 1 ||
      q.writingLines > 12 ||
      (q.category === 'True or false' && !/^(true|false)$/i.test(q.correct)) ||
      Object.keys(q).some(
        (k) =>
          !['category', 'skill', 'question', 'correct', 'options', 'marks', 'writingLines', 'image'].includes(
            k,
          ),
      )
    )
      throw Error('Check written prompts, marks and marking guides.')
    const stem = normalize(q.question)
    if (seen.has(stem)) throw Error('Remove repeated questions before continuing.')
    seen.add(stem)
  }
  return items
}
export function writtenItem(category, prompt, guide, skill, marks, rng = Math.random) {
  let question = prompt.trim(),
    correct = guide.trim()
  if (category === 'Multiple choice') {
    const options = correct.split(/\r?\n/).map((s) => s.trim())
    return checkWritten([
      {
        category,
        question,
        correct: options[0],
        options: shuffle(options, rng),
        marks,
        skill: skill.trim() || category,
        writingLines: 1,
      },
    ])[0]
  }
  if (category === 'Matching') {
    const pairs = guide
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split('|').map((x) => x.trim()))
    if (
      pairs.length < 2 ||
      pairs.length > 6 ||
      pairs.some((row) => row.length !== 2 || row.some((v) => !validText(v, 50))) ||
      [0, 1].some((i) => new Set(pairs.map((pair) => normalize(pair[i]))).size !== pairs.length)
    )
      throw Error('Enter 2–6 distinct pairs, one per line.')
    if (!question) throw Error('Enter the matching instructions.')
    const choices = shuffle(
      pairs.map((row) => row[1]),
      rng,
    )
    const letter = (i) => 'ABCDEF'[i]
    question +=
      '\n' + pairs.map(([left], i) => i + 1 + '. ' + left + '    ' + letter(i) + '. ' + choices[i]).join('\n')
    correct = pairs.map(([, right], i) => i + 1 + ' – ' + letter(choices.indexOf(right))).join('    ')
  } else if (category === 'True or false') {
    if (!question) throw Error('Enter a statement.')
    question += '\n○ True     ○ False'
  }
  const writingLines = category === 'Guided composition' ? 10 : category === 'Short answer' ? 3 : 1
  return checkWritten([
    { category, question, correct, skill: skill.trim() || category, marks, writingLines, options: [] },
  ])[0]
}
export function verifyWrittenScores(items, row) {
  if (
    (row.responses !== undefined && !validResponses(items, row.responses)) ||
    row.source !== 'Written' ||
    !Array.isArray(row.credit) ||
    row.credit.length !== items.length ||
    row.credit.some(
      (n, i) => !Number.isFinite(n) || !Number.isInteger(n * 2) || n < 0 || n > items[i].marks,
    ) ||
    !Array.isArray(row.answers) ||
    row.answers.length !== items.length ||
    row.answers.some((v) => v !== -1)
  )
    throw Error('Record a mark for every written response.')
}

export function validResponses(items, answers) {
  return (
    Array.isArray(answers) &&
    answers.length === items.length &&
    answers.every((a, i) =>
      items[i].options.length
        ? Number.isInteger(a) && a >= -1 && a < items[i].options.length
        : typeof a === 'string' && a.length <= 4000 && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(a),
    )
  )
}
