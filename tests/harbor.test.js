import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, craft, place, validPlot } from '../rules.js'
import { valid } from '../save.js'
import { objects } from '../world.js'
import {
  canCast,
  biteWindow,
  signUp,
  recordCatch,
  mend,
  resolveStory,
  voyage,
  sail,
  dock,
  makeNet,
  traceNet,
  rotate,
} from '../guild.js'
import { onEntrance } from '../passages.js'
const home = () => ({ ...fresh(), zone: 'home', gates: ['angler'] })
test('Legacy plots can be moved without another fee or reward. Occupied tiles are rejected', () => {
  const s = home()
  s.items = { kiln: 1, post: 1, choir: 1, ferry: 1 }
  for (const [k, x, y] of [
    ['kiln', 9, 7],
    ['post', 18, 13],
    ['choir', 16, 6],
    ['ferry', 4, 13],
  ])
    assert.ok(place(s, k, x, y, 0))
  const { coins, level, xp } = s
  assert.equal(validPlot(s, 'post', 9, 8), false)
  assert.equal(place(s, 'post', 9, 8, 2), false)
  for (const [k, x, y] of [
    ['kiln', 8, 7],
    ['post', 9, 10],
    ['choir', 14, 8],
    ['ferry', 4, 16],
  ])
    assert.ok(place(s, k, x, y, 1))
  assert.deepEqual([s.coins, s.level, s.xp], [coins, level, xp])
  assert.ok(valid(s))
  const o = objects(s).find((o) => o.type === 'ferry')
  assert.equal(o.y, 16)
  assert.ok(onEntrance(s, o, o.x, o.y - 1.6))
})
test('Casting requires a rod and proximity. Each school has an independent cooldown', () => {
  const s = home(),
    g = { s, objs: objects(s), p: { x: 12, y: 10 } }
  assert.equal(canCast(g, 0), false)
  g.p = { x: 11, y: 16 }
  assert.ok(canCast(g, 0))
  recordCatch(s, true, 100)
  recordCatch(s, false, 200)
  assert.equal(canCast(g, 201), false)
  assert.equal(biteWindow(s, 1200).wait, 59)
  assert.equal(biteWindow(s, 1200, 'beach').remaining, 2)
  assert.ok(valid(s))
  assert.ok(canCast(g, 60200))
})
test('A boat unlocks journeys, a missed course still lands, and rewards cannot be collected twice', () => {
  const s = home(),
    v = voyage('nursery', false, () => 0)
  assert.equal(dock(s, v), null)
  s.built.kiln = { x: 9, y: 8, rotation: 0 }
  s.items = { reed: 4, stone: 2, cBar: 1 }
  assert.ok(craft(s, 'boat'))
  assert.equal(craft(s, 'boat'), false)
  signUp(s)
  for (let i = 0; i < 800; i++) sail(v, 1 / 60)
  assert.ok(v.score < 6)
  assert.ok(dock(s, v))
  assert.equal(dock(s, v), null)
  Object.assign(s, { zone: 'nursery', shoreFrom: 'home' })
  assert.ok(valid(s))
  assert.ok(!valid({ ...s, items: {} }))
  assert.ok(!valid({ ...s, shoreFrom: 'festival' }))
})
test('Both rope arrangements have a complete solution and guild endings are mutually exclusive', () => {
  for (const r of [0.01, 0.75]) {
    const puzzle = makeNet(() => r)
    assert.ok(!traceNet(puzzle).won)
    for (let j = 1 + Math.floor(r * 3); j < 4; j++) puzzle.path = puzzle.path.map(rotate)
    assert.ok(traceNet(puzzle).won)
  }
  for (const choice of ['lantern', 'garden']) {
    const s = home()
    assert.ok(signUp(s))
    assert.ok(!signUp(s))
    assert.ok(!mend(s))
    recordCatch(s, true, 0)
    assert.ok(mend(s))
    assert.ok(!mend(s))
    assert.ok(!resolveStory(s, choice))
    Object.assign(s, { zone: 'nursery', shoreFrom: 'home', items: { boat: 1 } })
    assert.ok(resolveStory(s, choice))
    assert.equal(resolveStory(s, choice), false)
    assert.ok(valid(s))
    assert.ok(!valid({ ...s, guild: { ...s.guild, rep: -1 } }))
  }
})
