import { normalize, signature, shuffle, validate } from '../engine.js'
import { validImage, review } from '../shared/packages.js'

/** @typedef {{question:string,options:string[],correct:string,grade:number,skill?:string,objective?:string,unit?:string,lesson?:string,source?:string,explanation?:string,difficulty?:string,type?:string,status?:string}} Item */
export function seeded(seed) {
  let state = 2166136261
  for (const char of String(seed)) state = Math.imul(state ^ char.codePointAt(0), 16777619)
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}
export function diagnose(items) {
  const seen = new Set(),
    counts = [0, 0, 0, 0],
    notes = []
  items.forEach((q, i) => {
    const note = (s) => notes.push('Q' + (i + 1) + ' · ' + s)
    if (!validate(q)) {
      note('Missing key, empty choice or repeated answers.')
      return
    }
    const id = signature(q)
    if (seen.has(id)) note('Repeated prompt.')
    seen.add(id)
    if (!validImage(q.image)) note('Invalid illustration.')
    const idx = q.options.indexOf(q.correct)
    if (q.answerIndex !== undefined && idx !== q.answerIndex) note('Answer index conflicts with the key.')
    counts[idx]++
    const choices = q.options.map((o) => normalize(o).replace(/[.!?]$/, ''))
    if (new Set(choices).size < 4 || choices.some((o) => /^(none|all) of (the )?above$/.test(o)))
      note('Check for equivalent answers or order-dependent choices.')
    if (q.options.filter((o) => /^[A-Z]/.test(o)).length === 1)
      note('One capitalized choice may give a clue.')
    if (q.options.some((o) => o.length > Math.min(...q.options.map((s) => s.length)) * 5))
      note('Check distractor length.')
    if (
      /\b(they is|we is|he are|she are|one books|a [aeiou]\w+|an [bcdfgklmnpqrstvwxyz]\w+)\b/i.test(
        q.question.replace(/_{2,}/, q.correct),
      )
    )
      note('Check agreement or article use.')
  })
  if (items.length >= 4 && Math.max(...counts) - Math.min(...counts) > 1)
    notes.push('Uneven answer positions.')
  if (items.length >= 5 && new Set(items.map((q) => q.difficulty || 'Unrated')).size < 2)
    notes.push('Review the difficulty mix.')
  return notes
}
// Each mutually exclusive blueprint row is a skill / level / type stratum.
export function selectBlueprint(pool, rows, seed) {
  const rng = seeded(seed),
    chosen = [],
    used = new Set()
  for (const { skill, difficulty, type, count } of rows) {
    if (!Number.isInteger(count) || count < 0 || count > 100 || chosen.length + count > 100)
      throw Error('Choose at most 100 questions.')
    const matches = shuffle(
      pool.filter(
        (q) =>
          (q.skill || q.category) === skill &&
          (q.difficulty || 'Unrated') === difficulty &&
          (q.type || 'Choice') === type,
      ),
      rng,
    )
    const before = chosen.length
    for (const q of matches) {
      if (chosen.length - before === count) break
      const key = signature(q)
      if (!used.has(key)) {
        chosen.push(q)
        used.add(key)
      }
    }
    if (chosen.length - before !== count) throw Error('Too few unique questions for ' + skill + '.')
  }
  return review(chosen)
}
export function versions(items, seed) {
  review(items)
  const rng = seeded(seed)
  const positions = shuffle(
    items.map((_, i) => i % 4),
    rng,
  )
  return Array.from('ABCD', (model, v) => {
    const order = shuffle(
      items.map((q, i) => ({ q, i })),
      rng,
    )
    const questions = order.map(({ q, i }) => {
      const options = shuffle(
        q.options.filter((o) => o !== q.correct),
        rng,
      )
      const answerIndex = (positions[i] + v) % 4
      options.splice(answerIndex, 0, q.correct)
      return { ...q, options, answerIndex }
    })
    return { model, items: questions, key: questions.map((q) => 'ABCD'[q.answerIndex]).join('') }
  })
}
export function passages(text) {
  let ref = 'Passage'
  const seen = new Set(),
    out = []
  for (const section of text.split(/\n\s*\n|(?=^#)/m)) {
    const lines = section.trim().split('\n')
    if (lines[0].startsWith('#')) ref = lines.shift().slice(0, 100)
    for (const s of lines.join(' ').split(/(?<=[.!?؟])\s+/)) {
      const sentence = s.trim()
      if (sentence.length < 16 || sentence.length > 310 || seen.has(normalize(sentence))) continue
      seen.add(normalize(sentence))
      out.push({ sentence, ref })
    }
  }
  return out
}
export function drafts(text, source, kind = 'Gap fill') {
  const rng = seeded(text),
    parts = passages(text)
  const tokens = (s) => s.match(/\b[a-z]{4,32}\b/gi)?.map(normalize) || []
  const words = [...new Set(parts.flatMap(({ sentence }) => tokens(sentence)))]
  const out = [],
    used = new Set()
  for (const { sentence, ref } of parts) {
    const word = shuffle(tokens(sentence), rng).find((w) => !used.has(w))
    if (!word) continue
    const others = shuffle(
      words.filter((w) => !tokens(sentence).includes(w)),
      rng,
    ).slice(0, 3)
    if (others.length !== 3) continue
    used.add(word)
    const prompt =
      kind === 'Vocabulary'
        ? 'Which word appears in this sentence? ' + sentence
        : sentence.replace(new RegExp('\\b' + word + '\\b', 'i'), '_____')
    out.push({
      question: prompt,
      correct: word,
      options: shuffle([word, ...others], rng),
      type: kind,
      source: (source || 'Pasted text') + ' · ' + ref,
      explanation: sentence,
    })
    if (out.length === 12) break
  }
  if (!out.length) throw Error('Use a longer English passage with varied words or add questions manually.')
  return out
}

import { classify } from '../shared/assessment.js'
const tokens = (text) => new Set(normalize(text).match(/[\p{L}\p{N}]+/gu) || [])
export function validationReport(items) {
  const general = diagnose(items)
  const seen = [],
    byItem = items.map((q, index) => {
      const flags = general
        .filter((note) => note.startsWith('Q' + (index + 1) + ' · '))
        .map((note) => note.split(' · ').slice(1).join(' · '))
      const stem = tokens(q.question)
      if (q.category === 'Reading' && /^\d+$/.test(q.correct) && !q.image) {
        const numbers = q.question.match(/\b\d+\b/g) || []
        if (numbers.length === 1 && numbers[0] === q.correct)
          flags.push('Only one number is supplied and it gives away the key. Check the reading skill.')
      }
      if (q.category === 'Spelling' && typeof q.correct === 'string') {
        if (stem.has(normalize(q.correct))) flags.push('The spelling target appears in the prompt.')
        if (!q.image && /^choose the correctly spelled word[.!?]?$/i.test(q.question.trim()))
          flags.push('Give a context so another real word cannot also be correct.')
      }
      if (!q.image && stem.size >= 5) {
        for (const [j, other] of seen) {
          if (Math.min(stem.size, other.size) < 0.75 * Math.max(stem.size, other.size)) continue
          let common = 0
          for (const x of stem) if (other.has(x)) common++
          if (common / (stem.size + other.size - common) >= 0.75) {
            flags.push('Similar wording to Q' + (j + 1) + '. Compare the evidence and skill.')
            break
          }
        }
        seen.push([index, stem])
      }
      if (/\b(always|never|except|least|best|usually)\b/i.test(q.question))
        flags.push('Check that the qualifier has enough context.')
      if (
        /\b(teh|recieve|definately|wich|alot|seperate|becuase|occured|thier|enviroment)\b/i.test(
          q.question + ' ' + q.correct,
        )
      )
        flags.push('Possible spelling error in prompt or key.')
      if (/\b(\p{L}+)\s+\1\b/iu.test(q.question)) flags.push('Repeated word. Check the sentence.')
      if (q.grade > 0 && q.grade < 4 && stem.size > 18) flags.push('Check reading load for early grades.')
      if (validate(q)) {
        const folded = q.options.map((o) =>
          normalize(o)
            .normalize('NFKC')
            .replace(/[^\p{L}\p{N}]+/gu, ''),
        )
        if (new Set(folded).size < folded.length)
          flags.push('Possible multiple correct answers after punctuation and spacing.')
        if (
          q.options.some(
            (x) => x !== q.correct && normalize(x).length > 3 && normalize(q.question).includes(normalize(x)),
          )
        )
          flags.push('A distractor also occurs in the prompt. Check for clues.')
      }
      return { number: index + 1, ...classify(q), question: q.question, flags }
    })
  return { byItem, overview: general.filter((n) => !/^Q\d+ · /.test(n)) }
}
