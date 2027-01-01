import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
import { bank } from '../shared/content.js'
import { signature, validate, normalize } from '../engine.js'
import { validationReport } from '../teacher/quality.js'
import { writeFileSync } from 'node:fs'
const lines = [
  '# Bank quality review',
  '',
  'A row is an assignment. The same prompt with different art can occur in several grades. A normalized stem removes case and whitespace differences and ignores images. Neither count measures educational diversity. The source label Editorial is not educator approval. Review flags are prompts for inspection. No grade has 400 independently approved items on file.',
  '',
  '| Grade | Rows | Distinct signatures | Distinct stems | Template rows | Explicit approvals | Invalid keys or options | Rows flagged |',
  '|---|---|---|---|---|---|---|---|',
]
const issues = []
for (let grade = 0; grade <= 12; grade++) {
  const qs = bank.filter((q) => q.grade === grade),
    seen = new Set()
  let invalid = 0,
    flagged = 0
  for (const q of qs) {
    if (!validate(q)) invalid++
    const flags = validationReport([q]).byItem[0].flags
    if (seen.has(signature(q))) flags.push('Duplicate signature in grade')
    seen.add(signature(q))
    if (flags.length) {
      flagged++
      issues.push({ id: q.id, grade, flags })
    }
  }
  lines.push(
    '| ' +
      [
        grade || 'KG',
        qs.length,
        seen.size,
        new Set(qs.map((q) => normalize(q.question))).size,
        qs.filter((q) => /template/i.test(q.source)).length,
        qs.filter((q) => q.status === 'Approved').length,
        invalid,
        flagged,
      ].join(' | ') +
      ' |',
  )
}
lines.push(
  '',
  'Run `npm run audit:bank` for the per-ID JSON review queue in artifacts. Near-duplicate checks run on selected exams. A subject expert must inspect key correctness, difficulty, age suitability, semantic ambiguity, copyright and curriculum evidence.',
  '',
)
writeFileSync('docs/BANK-AUDIT.md', lines.join('\n'))
writeFileSync('artifacts/bank-review.json', JSON.stringify(issues))
console.log(bank.length, 'assignments,', issues.length, 'rows to inspect')
