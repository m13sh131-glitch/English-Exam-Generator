import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { bank, baseline } from '../shared/content.js'
import { review } from '../shared/packages.js'
import { validate, signature } from '../engine.js'
import { validationReport } from '../teacher/quality.js'
import { classify } from '../shared/assessment.js'
mkdirSync('artifacts', { recursive: true })
const dir = 'docs/evidence/beta.4/'
const flags = JSON.parse(readFileSync(dir + 'original-flags.json'))
const map = new Map(bank.map((q) => [q.id, q])),
  old = new Map(baseline.map((q) => [q.id, q]))
assert.equal(map.size, bank.length)
assert.equal(new Set(flags.map((f) => f.id)).size, 1661)
const shape = (q) => ({ question: q.question, options: q.options, correct: q.correct })
const queue = flags.map((f) => {
  const original = old.get(f.id),
    q = map.get(f.id)
  assert.equal(original.grade, f.grade)
  assert.notDeepEqual(shape(original), shape(q))
  assert.ok(validate(q) && q.explanation)
  assert.deepEqual(validationReport([q]).byItem[0].flags, [])
  return {
    ...f,
    original: shape(original),
    proposed: shape(q),
    resolution: 'Corrected',
    source: original.source + ' · ' + original.id + (q.image ? ' · assets/manifest.json ' + q.image.id : ''),
    skill: classify(q).skill,
    explanation: q.explanation,
    structuralCheck: 'Pass',
    approval: 'Requires educator review',
    curriculum: 'Unverified',
  }
})
writeFileSync('artifacts/bank-review.json', JSON.stringify(queue))
const cols = [
  'id',
  'grade',
  'flags',
  'original',
  'proposed',
  'resolution',
  'source',
  'skill',
  'explanation',
  'structuralCheck',
  'approval',
  'curriculum',
]
const cell = (x) => '"' + (typeof x === 'string' ? x : JSON.stringify(x)).replaceAll('"', '""') + '"'
writeFileSync(
  dir + 'educator-queue.csv',
  [cols.join(','), ...queue.map((r) => cols.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
)
// Keep this extension separate from the immutable 1,661-assignment ledger.
function auditExtension(name, select, count, warningCount) {
  const rows = bank.filter(select).map((q) => {
    const original = old.get(q.id)
    assert.equal(q.correct, original.correct)
    const warnings = validationReport([original]).byItem[0].flags
    return {
      id: q.id,
      grade: q.grade,
      source: original.source,
      original: shape(original),
      warnings,
      proposed: shape(q),
      explanation: q.explanation,
      approval: 'Requires educator review',
    }
  })
  const columns = Object.keys(rows[0])
  writeFileSync(
    dir + name + '-review.csv',
    [columns.join(','), ...rows.map((r) => columns.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
  )
  assert.equal(rows.length, count)
  assert.equal(rows.filter((r) => r.warnings.length).length, warningCount)
}
auditExtension('spelling', (q) => q.category === 'Spelling', 648, 641)
auditExtension(
  'reading',
  (q) => q.category === 'Reading' && q.source === 'Legacy template practice',
  1920,
  1920,
)
const candidates = new Set()
const lines = [
  '# Question bank audit · beta.4',
  '',
  'The beta.3 baseline contained 8,090 assignments. All 1,661 original flags have an ID, prior choices and key, correction, reason, explanation, source and pending decision in the [educator queue](evidence/beta.4/educator-queue.csv). Compare [original flags](evidence/beta.4/original-flags.json). Run `npm run audit:bank` for the same queue in JSON. The [independent educator workflow](EDUCATOR-REVIEW.md) prepares offline packets and compares returned decisions without applying approvals.',
  '',
  'Machine dispositions are 1,661 corrected, 0 replaced, 0 removed and 0 unchanged. All 1,661 still need educator review. The 1,584 duplicated grammar stems now have verb-specific contexts and explicit tense instructions. They remain templates. We standardized 54 picture choice sets for capitalization, clarified 16 length clues and revised seven prompts containing distractor words. Twelve new reading passages are original drafts.',
  '',
  'A separate [spelling review](evidence/beta.4/spelling-review.csv) covers 648 assignments across grades 3–12. The additional checks detected 640 context-free prompts and a question that gave away “ability”. The other seven were revised for consistency. Each of 72 spelling targets now has a sentence, specific distractors and an explanation. The 640 legacy rows reuse 64 targets and remain drills. The eight editorial items are already included in the candidate count. No prior approval carries over to a revised question.',
  '',
  'The [reading audit](evidence/beta.4/reading-review.csv) identified 1,920 single-number drills. The only number in each original prompt was the key and was always the lowest choice. Each grade now uses a distinct setting with four relevant facts. In each grade all four ranks and all four evidence positions supply exactly 40 answers each. Among the 160 drills per grade, early readers locate details and advanced readers link a paraphrase to a source. These twelve formats do not supply 1,920 independent passages. The original IDs and numeric keys remain stable. Check difficulty and inference with educators.',
  '',
  '| Grade | Assignments | Flags corrected | Unreviewed editorial candidates | Verified independent | Gap to 400 | Remaining machine flags |',
  '|---|---|---|---|---|---|---|',
]
const residual = []
for (let grade = 0; grade <= 12; grade++) {
  const rows = bank.filter((q) => q.grade === grade),
    seen = new Set()
  let independent = 0
  for (const q of rows) {
    assert.ok(validate(q), q.id)
    review([q])
    const key = signature(q)
    assert.ok(!seen.has(key), q.id)
    seen.add(key)
    if (!q.image && !/template/i.test(q.source) && !candidates.has(key)) {
      candidates.add(key)
      independent++
    }
    const problems = validationReport([q]).byItem[0].flags
    if (problems.length) residual.push({ id: q.id, grade, problems })
  }
  lines.push(
    '| ' +
      [
        grade || 'KG',
        rows.length,
        queue.filter((r) => r.grade === grade).length,
        independent,
        0,
        grade ? 400 : '—',
        residual.filter((r) => r.grade === grade).length,
      ].join(' | ') +
      ' |',
  )
}
writeFileSync(dir + 'remaining-flags.json', JSON.stringify(residual) + '\n')
lines.push(
  '',
  'Editorial candidates exclude templates, illustrations and repeated signatures across grades. They are candidates only. Independent educator-approved items and curriculum-verified items are both zero. The reviewed gap remains 4,800. No content added by a teacher to a personal exam changes the baseline inventory.',
  '',
  'For every item verify the stem and key blind, grammar, spelling, distractors, alternative readings, passage support, age, vocabulary, level, skill, provenance and permission. Record a qualified decision separately from a curriculum edition and page citation. Automatic checks cannot settle these questions. New warnings appear in [remaining flags](evidence/beta.4/remaining-flags.json).',
  '',
)
writeFileSync('docs/BANK-AUDIT.md', lines.join('\n'))
console.log(
  bank.length,
  'valid,',
  queue.length,
  'corrected,',
  residual.length,
  'new warnings,',
  candidates.size,
  'editorial candidates',
)
