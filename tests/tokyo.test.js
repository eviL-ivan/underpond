import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { objective, dist } from '../world.js'
import { fit } from '../arenas.js'
import { onLand } from '../biomes.js'
import { purchase, visitCity, missingNotes } from '../tokyo.js'
import { createHero } from '../hero.js'
import { canWear } from '../companion.js'

const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  sound() {},
  enter() {},
  visit() {},
}
function walk(g, key) {
  const o = g.objs.find((o) => o.type === key)
  g.towards(o)
  for (let i = 0; i < 1200 && g.goal; i++) {
    g.tick(1 / 60, { x: 0, y: 0 })
    if (g.inside) assert.ok(dist(fit(g.inside.floor, g.p), g.p) < 1e-6)
    else if (g.s.zone === 'tokyo') assert.ok(dist(onLand(g.s, g.p), g.p) < 1e-6)
  }
  if (key !== 'pilot' && key !== 'host' && key !== 'leave') {
    assert.equal(g.inside.id, key)
    walk(g, 'host')
    if (key !== 'airport') walk(g, 'leave')
  }
  if (key !== 'leave' && key !== 'airport') assert.ok(dist(g.p, o) < 1, key)
}
test('Tokyo requires boarding, the radio tour costs nothing, return flight works even broke', () => {
  const s = { ...fresh(), zone: 'home', coins: 0 }
  createHero(s)
  let g = new Game(s, ui)
  assert.ok(!valid({ ...s, zone: 'tokyo' }))
  g.go('tokyo')
  assert.equal(s.zone, 'home')
  assert.ok(!g.fly())
  walk(g, 'airport')
  assert.ok(g.fly())
  assert.equal(s.zone, 'tokyo')
  g.go('home')
  assert.equal(s.zone, 'tokyo')
  assert.ok(!visitCity(s, 'skyTower'))
  for (const key of ['pilot', 'ramenBar', 'tech', 'boutiqueSky', 'skyTower']) {
    assert.equal(objective(g)[1].type, key)
    walk(g, key)
    assert.ok(visitCity(s, key))
    assert.ok(!visitCity(s, key))
    assert.ok(valid(s))
  }
  assert.equal(missingNotes(s).length, 0)
  assert.equal(s.coins, 16)
  g = new Game(structuredClone(s), ui)
  g.s.coins = 0
  walk(g, 'airport')
  assert.ok(g.fly())
  assert.equal(g.s.zone, 'home')
  assert.ok(!purchase(g.s, 'ramenBar'))
})
test('City shop spending is bounded, no duplicate cosmetics or relics', () => {
  const s = { ...fresh(), zone: 'tokyo', gates: ['flew'], coins: 84 }
  for (const k of ['tech', 'boutiqueSky', 'ramenBar', 'ramenBar']) assert.ok(purchase(s, k))
  assert.equal(s.coins, 0)
  assert.ok(canWear(s, 'goggles'))
  assert.ok(valid(s))
  s.coins = 100
  for (const k of ['tech', 'boutiqueSky', 'ramenBar', 'constructor']) assert.ok(!purchase(s, k))
  assert.equal(s.coins, 100)
})
