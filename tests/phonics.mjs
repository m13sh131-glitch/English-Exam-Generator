import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lessons, sounds, closed } from '../kids/phonics-data.js'
import audio from '../assets/phonics-audio.js'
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
  const manifest = JSON.parse(readFileSync('docs/evidence/beta.4/audio-manifest.json', 'utf8'))
  assert.equal(manifest.length, 418)
  assert.equal(Object.keys(audio).length, 418)
  for (const { id, text, ipa } of sounds) {
    const row = manifest.find((r) => r.id === id)
    assert.equal(row.expectedIPA, ipa)
    assert.equal(row.written, text)
    assert.ok(row.status.includes('unverified'))
    assert.ok(Buffer.from(audio[id], 'base64').length > 700)
  }
  for (const [i] of lessons.entries())
    for (let k = 0; k < 3; k++)
      assert.ok(audio[i + '-' + k].length < audio[i + '-' + (k + 3)].length, i + '-' + k)
})
import { art, scene } from '../kids/phonics-art.js'
test('each scene composes its own landscape and illustrated dictionary', () => {
  assert.equal(new Set(lessons.map((_, i) => scene(i))).size, 28)
  for (const l of lessons) {
    assert.equal(new Set(l.words.map((w) => art(w.pic))).size, 5)
    for (const w of l.words) assert.doesNotMatch(art(w.pic), /undefined|script|href|NaN/)
  }
})
