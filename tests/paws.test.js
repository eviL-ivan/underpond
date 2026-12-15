import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { createHero, restyle, defaultFace } from '../hero.js'
import { canWear } from '../companion.js'
import { playRound } from '../paws.js'
test('Shurik counts every throw for the cone, and only wins for the bow', () => {
  const s = fresh()
  assert.equal(playRound(s, -1), null)
  for (let i = 0; i < 3; i++) {
    const loss = playRound(s, i, () => ((i + 2) % 3) / 3)
    assert.equal(loss.result, 2)
    assert.equal(loss.cone, i === 2)
    assert.equal(canWear(s, 'cone'), i === 2)
  }
  s.hat = 'cone'
  assert.equal(playRound(s, 2, () => 0.9).result, 0)
  for (let i = 0; i < 6; i++) {
    const win = playRound(s, i % 3, () => ((i + 1) % 3) / 3)
    assert.equal(win.result, 1)
    assert.equal(win.bow, i === 4)
    assert.equal(canWear(s, 'ribbon'), i >= 4)
  }
  assert.deepEqual(s.paws, { rounds: 10, wins: 6 })
  assert.ok(valid(s))
  assert.ok(!valid({ ...s, paws: { wins: 3, rounds: 2 } }))
  assert.ok(!valid({ ...s, paws: undefined }))
})
test('Special blush and eyes must be earned in this save. Earlier catches and errands count.', () => {
  const s = fresh()
  createHero(s)
  const face = { ...defaultFace(), blush: 4, eyes: 4 }
  assert.ok(!restyle(s, { skin: 3, face }))
  s.catchbook = Object.fromEntries(['gudgeon', 'perch', 'koi'].map((id) => [id, { total: 1, best: 300 }]))
  assert.ok(restyle(s, { skin: 3, face: { ...face, eyes: 1 } }))
  assert.ok(!restyle(s, { skin: 3, face }))
  s.gates.push('trail:woods', 'trail:reeds', 'trail:honey')
  assert.ok(restyle(s, { skin: 3, face }))
  assert.ok(valid(s))
  assert.ok(!valid({ ...s, gates: [] }))
})
