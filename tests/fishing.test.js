import { test } from 'node:test'
import assert from 'node:assert/strict'
import { castLine, fishStep, hook, land } from '../fishing.js'
import { fresh, craft, trade, home } from '../rules.js'
import { valid } from '../save.js'
function bite(f) {
  for (let i = 0; i < 240 && f.phase === 'wait'; i++) fishStep(f, 1 / 60)
  assert.equal(f.phase, 'bite')
}
function win(s, roll) {
  const f = castLine(s, () => roll)
  bite(f)
  hook(f)
  for (let i = 0; i < 400 && f.phase === 'reel'; i++) {
    f.holding = f.position < f.zone
    fishStep(f, 1 / 60)
  }
  assert.equal(f.phase, 'catch')
  assert.ok(land(s, f))
  assert.equal(land(s, f), false)
  return f
}
test('An early hook, missed bite and constant pull give no rewards', () => {
  const s = fresh(),
    f = castLine(s),
    g = castLine(s),
    h = castLine(s)
  hook(f)
  assert.equal(f.phase, 'early')
  bite(g)
  fishStep(g, 2)
  assert.equal(g.phase, 'gone')
  bite(h)
  hook(h)
  // A continuous touch should start pulling on the same press as the hook.
  const before = h.position
  fishStep(h, 0.1)
  assert.ok(h.position > before)
  for (let i = 0; i < 600; i++) fishStep(h, 1 / 60)
  assert.equal(h.phase, 'gone')
  for (const fish of [f, g, h]) assert.equal(land(s, fish), false)
  assert.deepEqual(s, fresh())
})
test('All fish can be landed. Selling and cooking preserve the record book', () => {
  const s = fresh()
  assert.ok(valid(s))
  for (let i of [0.01, 0.54, 0.25, 0.03]) win(s, i)
  assert.equal(Object.keys(s.catchbook).length, 4)
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
  home(s)
  s.built.kiln = { x: 8, y: 8, rotation: 0 }
  assert.ok(craft(s, 'soup'))
  assert.equal(s.items.gudgeon, 0)
  assert.ok(trade(s, 'tad', 'moonfish', 1, false))
  assert.equal(s.coins, 34)
  assert.equal(s.catchbook.moonfish.total, 1)
  assert.equal(trade(s, 'tad', 'moonfish', 1, false), false)
  s.items.reed = 2
  s.items.cBar = 1
  const before = castLine(s, () => 0.93)
  assert.ok(craft(s, 'rod'))
  assert.ok(castLine(s, () => 0.93).width > before.width)
})
