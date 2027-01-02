import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lessons, sounds, closed } from '../kids/phonics-data.js'
import { createHash } from 'node:crypto'
import audio, { prompts } from '../assets/phonics-audio.js'
test('complete alphabet, seven patterns, contextual sukun and distinct vocabulary', () => {
  assert.equal(lessons.map((l) => l.letter).join(''), 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي')
  assert.equal(lessons.filter((l) => l.joins).length, 22)
  assert.equal(new Set(lessons.map((l) => l.theme)).size, 28)
  assert.equal(new Set(lessons.flatMap((l) => l.words.map((w) => w.text))).size, 140)
  assert.equal(closed.length, 6)
  for (const [i, l] of lessons.entries()) {
    assert.equal(l.sounds.length, 7)
    assert.equal(l.words.length, 5)
    assert.ok(l.words.every((w) => w.text.startsWith(l.letter) || (!i && w.text.startsWith('إ'))))
    assert.ok(l.sounds[6].text.endsWith('ْ') && !l.sounds[6].text.endsWith('اْ'))
    if (i) assert.equal(l.extra.length, 2)
  }
  assert.equal(lessons[0].sounds.map((s) => s.text).join(' '), 'أَ إِ أُ آ إِي أُو رَأْ')
  assert.equal(lessons[1].sounds[6].ipa, 'ʔab')
  assert.equal(lessons[4].sounds[0].ipa, 'dʒa')
})
test('every clip has an explicit unverified manifest entry and long samples last longer', () => {
  const manifest = JSON.parse(readFileSync('docs/evidence/beta.5/audio-manifest.json', 'utf8'))
  assert.equal(manifest.length, 432)
  assert.equal(Object.keys(prompts).length, 14)
  assert.equal(new Set(manifest.map((r) => r.id)).size, 432)
  const digest = (data) => createHash('sha256').update(data).digest('hex')
  for (const row of manifest) {
    const clip = Buffer.from(audio[row.id] ?? prompts[row.id].audio, 'base64')
    assert.equal(digest(clip), row.sha256)
    assert.equal(clip.length / 8, row.durationMs)
    assert.equal(row.voice, 'af_msa')
    assert.ok(row.status.includes('unverified'))
    assert.equal(row.emphaticApproximation, row.expectedIPA.includes('ˤ'))
    assert.ok(row.signalSpanMs >= 120)
    if (prompts[row.id]) assert.equal(prompts[row.id].text, row.written)
  }
  assert.equal(Object.keys(audio).length, 418)
  for (const { id, text, ipa } of sounds) {
    const row = manifest.find((r) => r.id === id)
    assert.equal(row.expectedIPA, ipa)
    assert.equal(row.written, text)
    assert.ok(row.status.includes('unverified'))
    assert.ok(Buffer.from(audio[id], 'base64').length > 700)
  }
  for (const [i] of lessons.entries())
    for (let k = 0; k < 3; k++) {
      const short = manifest.find((r) => r.id === i + '-' + k)
      const long = manifest.find((r) => r.id === i + '-' + (k + 3))
      assert.ok(short.durationMs < long.durationMs && long.signalSpanMs - short.signalSpanMs >= 65, short.id)
    }
})
import { art, scene } from '../kids/phonics-art.js'
test('each scene composes its own landscape and illustrated dictionary', () => {
  assert.equal(new Set(lessons.map((_, i) => scene(i))).size, 28)
  for (const l of lessons) {
    assert.equal(new Set(l.words.map((w) => art(w.pic))).size, 5)
    for (const w of l.words) assert.doesNotMatch(art(w.pic), /undefined|script|href|NaN/)
  }
})
