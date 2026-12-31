import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seal, verify, safeJSON } from '../shared/vault.js'
test('snapshots keep independent revisions and reject damage and prototype fields', async () => {
  const plan = { title: 'School' }
  const row = await seal(plan)
  plan.title = 'Elsewhere'
  assert.equal((await verify(row)).title, 'School')
  row.data.title = 'Edited'
  await assert.rejects(verify(row))
  assert.throws(() => safeJSON('{"meta":{"__proto__":{}}}'))
})
