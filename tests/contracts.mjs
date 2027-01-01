// Independent trusted-source examples. No plugin loader and no model/network access.
import test from 'node:test'
import assert from 'node:assert/strict'
import { validate } from '../engine.js'
import { review } from '../shared/packages.js'
import { versions, validationReport } from '../teacher/quality.js'
import { html } from '../teacher/folio.js'
import { prepare, translate } from '../kids/engine.js'
import { resource, unpack } from '../teacher/resources.js'
import { requestFor } from '../scripts/inference.mjs'
import { parseDraft } from '../teacher/ai.js'
const example = {
  question: 'Which word means the opposite of full?',
  options: ['empty', 'large', 'round', 'clean'],
  correct: 'empty',
  explanation: 'An empty box contains nothing.',
  grade: 3,
  category: 'Vocabulary',
}
test('question extension keeps its exact key in each generated form', () => {
  assert.ok(validate(example))
  assert.throws(() => review([{ ...example, correct: 'red' }]))
  const forms = versions([example], 'demo')
  assert.equal(new Set(forms.map((x) => x.key)).size, 4)
  for (const { items, key } of forms) assert.equal(items[0].options['ABCD'.indexOf(key)], example.correct)
})
test('validator extension is advisory, repeatable and non-mutating', () => {
  const item = Object.freeze({ ...example, question: 'Which item is usually best?' })
  const result = validationReport([item])
  assert.deepEqual(result, validationReport([item]))
  assert.ok(result.byItem[0].flags.some((s) => s.includes('qualifier')))
})
test('exporter extension consumes the authorized snapshot only', async () => {
  const render = (plan) => new Blob([html(plan)], { type: 'text/html' })
  const blob = render({
    css: '',
    pages: [
      { node: { outerHTML: '<article>Question</article>' }, columns: [[0]], sheet: { private: 'rubric' } },
    ],
  })
  assert.match(await blob.text(), /Question/)
  assert.doesNotMatch(await blob.text(), /rubric/)
  assert.equal(blob.type, 'text/html')
})
test('activity extension adapts choices and labels while retaining the answer', () => {
  const game = { mode: 'quiz', rounds: [{ choices: example.options, answer: example.correct }] }
  for (const level of [1, 2, 3]) {
    const [round] = prepare(game, level)
    assert.equal(round.choices.length, level + 1)
    assert.ok(round.choices.includes(example.correct))
  }
  assert.equal(translate(true)('Opposites|الأضداد'), 'الأضداد')
})
test('resource extension checks round-trip, source integrity and version', async () => {
  const packet = await resource({
    kind: 'worksheet',
    title: 'Directions',
    author: 'Fixture',
    license: 'CC0 1.0',
    content: { grade: 3, audio: '', items: [example] },
  })
  const out = await unpack(structuredClone(packet))
  assert.equal(out.data.content.items[0].question, example.question)
  packet.data.requires = 9
  await assert.rejects(unpack(packet))
  await assert.rejects(resource({ kind: 'script', title: 'No', author: 'Fixture', license: 'MIT' }))
})
test('AI adapter example limits context, omits learners and validates structured results', () => {
  const input = {
    task: 'Questions',
    model: 'example:local',
    passage: 'An empty box.',
    roster: ['PRIVATE-CODE'],
  }
  const request = requestFor(input)
  assert.doesNotMatch(JSON.stringify(request), /PRIVATE-CODE/)
  assert.equal(request.options.num_ctx, 4096)
  assert.throws(() => requestFor({ ...input, model: 'https://invalid.example' }))
  assert.throws(() => parseDraft('{"items":[null]}', true))
  assert.equal(parseDraft(JSON.stringify({ items: [example] }), true)[0].correct, 'empty')
})
