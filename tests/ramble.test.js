import { test } from 'node:test'
import assert from 'node:assert/strict'
import { grovePoint } from '../grove.js'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { navigate, pins } from '../minimap.js'
import { history } from '../journal.js'
import { createHero } from '../hero.js'
import { objective, dist } from '../world.js'
import { finishLens, freed } from '../ramble.js'
import { onLand } from '../biomes.js'
import { cameraFrame } from '../trails.js'
import { byWater } from '../shores.js'

const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  toast() {},
  sound() {},
  enter() {},
  dialog() {},
  telescope() {},
}
const tick = (g) => g.tick(1 / 60, { x: 0, y: 0 })
function walk(g, key) {
  const point = pins(g).find((v) => v.o.type === key)
  assert.ok(point, key)
  assert.ok(navigate(g, point.o))
  for (let i = 0; i < 2300 && g.goal; i++) tick(g)
  assert.equal(g.goal, null, key)
}
test('Both side trips return to the right stream. Koi follow croaks and both souvenirs survive reload without farming or story skips', () => {
  for (const origin of ['festival', 'home']) {
    const s = { ...fresh(), zone: origin }
    const coins = s.coins
    createHero(s)
    let g = new Game(s, ui)
    g.go('spring')
    assert.equal(g.s.zone, origin)
    g.go('woods')
    for (const gate of ['springGate', 'owlGate']) assert.ok(pins(g, 1).some((v) => v.o.type === gate))
    walk(g, 'springGate')
    assert.equal(g.s.zone, 'spring')
    assert.equal(byWater(g.s), false)
    assert.ok(dist({ x: 36, y: 28 }, onLand(g.s, { x: 36, y: 28 })) > 5)
    walk(g, 'koiFirst')
    assert.equal(freed(g.s), 0)
    walk(g, 'lotusKeeper')
    g.croak()
    assert.equal(freed(g.s), 0)
    for (const [i, id] of ['koiThird', 'koiFirst', 'koiSecond'].entries()) {
      walk(g, id)
      assert.equal(freed(g.s), i + 1)
      g = new Game(structuredClone(g.s), ui)
      assert.ok(!pins(g).some((v) => v.o.type === id))
    }
    assert.equal(objective(g)[1].type, 'lotusKeeper')
    walk(g, 'lotusKeeper')
    walk(g, 'lotusKeeper')
    assert.equal(g.s.xp, 8)
    walk(g, 'toWoods')
    assert.ok(
      dist(
        g.p,
        g.objs.find((o) => o.type === 'springGate'),
      ) < 4,
    )
    walk(g, 'owlGate')
    assert.equal(g.s.zone, 'owl')
    const camera = cameraFrame(g.s, 354, 640, g.p.x, g.p.y, null, 0)
    assert.ok(g.p.y * 24 + camera.y < 400)
    walk(g, 'ugu')
    assert.ok(!finishLens(g, [0, 0, 0]))
    walk(g, 'starLens')
    assert.ok(!finishLens(g, [0, 0, 1]))
    assert.ok(finishLens(g, [0, 0, 0]))
    assert.ok(!finishLens(g, [0, 0, 0]))
    g = new Game(structuredClone(g.s), ui)
    assert.equal(g.s.xp, 16)
    assert.equal(g.s.coins, coins)
    assert.equal(history(g.s).filter((v) => ['spring', 'owl'].includes(v.art)).length, 2)
    walk(g, 'toWoods')
    assert.ok(
      dist(
        g.p,
        g.objs.find((o) => o.type === 'owlGate'),
      ) < 4,
    )
    walk(g, 'back')
    assert.equal(g.s.zone, origin)
    assert.equal(g.s.step, 0)
    walk(g, 'cottage')
    assert.ok(g.inside.lotus && g.inside.moonCharm)
  }
})
test('Holding the stick through the waterfall and the star arch works in both directions', () => {
  for (const [x, y, dx, dy, id] of [
    [818, 578, 1, 0.48, 'spring'],
    [751, 160, 0.06, -1, 'owl'],
  ]) {
    const g = new Game({ ...fresh(), zone: 'woods', shoreFrom: 'home' }, ui)
    Object.assign(g.p, grovePoint(x, y))
    for (let i = 0; i < 57; i++) g.tick(1 / 60, { x: dx, y: dy })
    assert.equal(g.s.zone, id)
    const gate = g.objs.find((o) => o.type === 'toWoods')
    const d = dist(gate, g.p)
    const input = { x: (gate.x - g.p.x) / d, y: (gate.y - g.p.y) / d }
    for (let i = 0; i < Math.ceil((d * 60) / 6.25) + 13; i++) g.tick(1 / 60, input)
    assert.equal(g.s.zone, 'woods')
  }
})
