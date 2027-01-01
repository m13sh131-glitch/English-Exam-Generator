import { checkWritten, verifyWrittenScores } from '../shared/written.js'
import { groupCode } from '../shared/progress.js'
import { result as scoreRow } from '../shared/assessment.js'
import { paperItems } from './omr.js'
import { review, decodeImages, validText } from '../shared/packages.js'
import { safeJSON, seal, verify } from '../shared/vault.js'
import { download } from '../shared/storage.js'

export function rosterCodes(codes) {
  if (
    !Array.isArray(codes) ||
    codes.length > 5000 ||
    codes.some((code) => typeof code !== 'string' || !/^[a-z0-9_-]{1,32}$/i.test(code))
  )
    throw Error('Use up to 5,000 codes of 1–32 letters, digits, hyphens or underscores.')
  if (new Set(codes.map((v) => v.toLowerCase())).size !== codes.length) throw Error('Duplicate roster code.')
  return codes
}
export async function gradebook(record) {
  const data = await verify(record)
  if (
    data?.format !== 'eth-classes/8' ||
    !Array.isArray(data.classes) ||
    !data.classes.length ||
    data.classes.length > 500
  )
    throw Error('Invalid gradebook.')
  const ids = new Set()
  const result = []
  for (const {
    id,
    title,
    items,
    audio,
    rows,
    model,
    created,
    paperChoices,
    roster,
    group,
    written,
  } of data.classes) {
    if (
      typeof id !== 'string' ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) ||
      ids.has(id) ||
      !validText(title, 160) ||
      typeof audio !== 'string' ||
      audio.length > 4000 ||
      !Array.isArray(rows) ||
      rows.length > 5000
    )
      throw Error('Check activity identifiers and results.')
    ids.add(id)
    if (written !== undefined && (written !== true || paperChoices !== undefined))
      throw Error('Invalid written assessment.')
    if (written) checkWritten(items)
    else if (paperChoices !== undefined) {
      if (
        !Array.isArray(items) ||
        items.some((q) => typeof q?.correct !== 'string' || q.correct.length !== 1)
      )
        throw Error('Invalid external key.')
      const expected = paperItems(paperChoices, items.map((q) => q.correct).join(''), true)
      if (
        items.some(
          (q, i) =>
            q.question !== expected[i].question ||
            q.category !== expected[i].category ||
            JSON.stringify(q.options) !== JSON.stringify(expected[i].options) ||
            Object.keys(q).some((k) => !['options', 'correct', 'category', 'question', 'marks'].includes(k)),
        )
      )
        throw Error('Invalid external question.')
    } else review(items)
    const codes = new Set()
    for (const row of rows) {
      if (written) verifyWrittenScores(items, row)
      if (
        typeof row?.code !== 'string' ||
        !/^[a-z0-9_-]{1,32}$/i.test(row.code) ||
        codes.has(row.code.toLowerCase()) ||
        (!written &&
          (paperChoices !== undefined
            ? row.source !== 'Paper'
            : !['Mobile', 'Paper'].includes(row.source))) ||
        !Array.isArray(row.answers) ||
        row.answers.length !== items.length ||
        row.answers.some((v) => !Number.isInteger(v) || v < -1 || v >= (paperChoices ?? 4))
      )
        throw Error('Duplicate code or invalid response.')
      scoreRow(items, row)
      codes.add(row.code.toLowerCase())
    }
    for (const q of items) {
      if (q.grade !== undefined && (!Number.isInteger(q.grade) || q.grade < 0 || q.grade > 12))
        throw Error('Invalid grade.')
      if (q.marks !== undefined && (!Number.isInteger(q.marks) || q.marks < 1 || q.marks > 100))
        throw Error('Invalid marks.')
      if (q.lines !== undefined && ![0, 1, 2, 3].includes(q.lines)) throw Error('Invalid writing space.')
    }
    await decodeImages(items)
    result.push({
      id,
      title,
      items,
      audio,
      rows,
      paperChoices,
      ...(written ? { written: true } : {}),
      ...(group === undefined ? {} : { group: groupCode(group) }),
      roster: roster === undefined ? undefined : rosterCodes(roster),
      model: ['A', 'B', 'C', 'D'].includes(model) ? model : 'A',
      created: typeof created === 'string' ? created.slice(0, 24) : undefined,
    })
  }
  return result
}
export async function backup(classes) {
  const file = await seal({ format: 'eth-classes/8', classes })
  await gradebook(file)
  download('private-gradebook.json', JSON.stringify(file))
}
export async function restore(f) {
  if (!f || f.size > 12000000) throw Error('Select a gradebook backup under 12 MB.')
  return gradebook(safeJSON(await f.text()))
}
