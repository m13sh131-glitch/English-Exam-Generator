import { activities, worlds } from '../kids/activities.js'
import { writeFileSync } from 'node:fs'
import { additions, available } from '../shared/content.js'
import { signature } from '../engine.js'
const table = worlds
  .map(
    ([name], i) =>
      '## ' +
      name.split('|')[0] +
      '\n\n| Activity | Mode | Suggested ages | Objective |\n|---|---|---|---|\n' +
      activities
        .filter((a) => a.world === i)
        .map(
          (a) =>
            '| ' +
            [
              a.title.split('|')[0],
              a.mode,
              ['3–5', '6–8', '9–12'][a.age - 1],
              a.instruction.split('|')[0],
            ].join(' | ') +
            ' |',
        )
        .join('\n'),
  )
  .join('\n\n')
writeFileSync(
  'docs/ACTIVITIES.md',
  '# Learning activities\n\n' +
    activities.length +
    ' built-in objectives across ' +
    worlds.length +
    ' worlds using ' +
    new Set(activities.map((a) => a.mode)).size +
    ' modes. Modes share components. Repetition, levels, translations and custom games do not add to the count. Age bands guide the order in which activities appear.\n\n' +
    table +
    '\n',
)
const counts = Array.from({ length: 13 }, (_, g) => {
  const qs = available(g),
    visual = additions.filter((q) => q.grade === g)
  return (
    '| ' +
    [g || 'KG', qs.length - visual.length, visual.length, qs.length, new Set(qs.map(signature)).size].join(
      ' | ',
    ) +
    ' |'
  )
})
writeFileSync(
  'docs/CONTENT.md',
  `# Practice bank audit

A signature combines normalized prompt text and picture identity. For the repeated V6 spelling stem it also uses the target spelling. The generator samples distinct signatures and retains the answer through shuffling. Counts describe inventory. They do not establish pedagogical independence, curriculum mapping or human validation.

| Grade | Text assignments | V7 illustrated rows | Total | Distinct signatures within grade |
|---|---|---|---|---|
${counts.join('\n')}

There are ${additions.length} illustrated grade assignments and ${new Set(additions.map(signature)).size} distinct illustrated signatures across grades. Three vocabulary bands share content, with additional missing-letter practice on even grades. The classroom, growth sequence and lending chart provide visual reading, sequencing, grammar, preposition and inference items. One task can have more than one viable description in ordinary language. Verify the supplied alternatives in context. The original V6 templates include repeated drills, sometimes implausible distractors and sentences with ambiguous tense. Inspect spelling items for alternatives that are real words. Use Question Bank to inspect sources and edit the exam before distribution.

Automated checks cover option uniqueness, key inclusion and index after shuffle, picture identity, missing-letter reconstruction, arithmetic, time and structural validity. No official Saudi mapping or guarantee of 400 independently reviewed questions per grade is made. For editorial work, review related items together in shared/content.js, have a second teacher answer blind, verify each distractor and record the objective, grade rationale and source. Do not import textbooks without redistribution rights.
`,
)
