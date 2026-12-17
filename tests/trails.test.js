import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { createHero } from '../hero.js'
import { onLand } from '../biomes.js'
import { Game } from '../game.js'
import { objective } from '../world.js'
import { vertical, horizontal, cameraFrame, scenery, completeTrails, doneKey } from '../trails.js'
import { byWater } from '../shores.js'
const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  enter() {},
  sound() {},
  dialog() {},
  toast() {},
}
function find(g, k) {
  const o = g.objs.find((o) => o.type === k)
  assert.ok(o, k)
  return o
}
function walk(g, key) {
  g.towards(find(g, key))
  for (let i = 0; i < 730 && g.goal; i++) g.tick(1 / 60, { x: 0, y: 0 })
  assert.equal(g.goal, null)
}
test('Both edges of the bay lead to walkable trails. The moon gate needs three favours.', () => {
  for (const origin of ['home', 'festival']) {
    const s = { ...fresh(), zone: origin }
    createHero(s)
    let g = new Game(s, ui)
    g.go('glade')
    walk(g, 'trailEast')
    assert.equal(g.s.zone, 'reeds')
    walk(g, 'trailWest')
    assert.equal(g.s.zone, 'glade')
    for (const zone of ['woods', 'honey', 'reeds']) {
      walk(g, 'trailWest')
      assert.equal(g.s.zone, zone)
      assert.equal(byWater(g.s), false)
      assert.ok(g.s.hero.places.includes(zone))
      g.go('orchid')
      assert.equal(g.s.zone, zone)
      walk(g, 'cache')
      assert.ok(!g.objs.some((o) => o.type === 'cache'))
      for (const key of ['keeper', 'lost0', 'lost1', 'lost2', 'keeper']) {
        assert.equal(objective(g)[1].type, key)
        walk(g, key)
        g = new Game(structuredClone(g.s), ui)
      }
      assert.ok(g.s.gates.includes(doneKey(zone)))
      const before = g.s.coins
      walk(g, 'keeper')
      assert.equal(g.s.coins, before)
    }
    assert.ok(completeTrails(g.s))
    walk(g, 'trailWest')
    walk(g, 'trailWest')
    walk(g, 'moonDoor')
    assert.equal(g.s.zone, 'orchid')
    walk(g, 'glasshouse')
    assert.ok(!s.gates.includes('starEgg'))
    walk(g, 'host')
    walk(g, 'host')
    walk(g, 'leave')
    assert.equal(g.s.gates.filter((id) => id === 'starEgg').length, 1)
    walk(g, 'moonDoor')
    walk(g, 'back')
    assert.equal(g.s.zone, origin)
    assert.equal(g.s.step, 0)
  }
})
test('Manual travel at the gateway and vertical tap and hop limits use the same wide bounds', () => {
  const g = new Game(fresh(), ui)
  g.go('glade')
  g.p.y = 9
  for (let i = 0; i < 250 && g.s.zone === 'glade'; i++) g.tick(1 / 60, { x: -1, y: 0 })
  assert.equal(g.s.zone, 'woods')
  g.tap(-100, -100)
  assert.deepEqual({ x: g.goal.x, y: g.goal.y }, onLand(g.s, { x: -100, y: -100 }))
  Object.assign(g.p, { x: 7, y: 12 })
  for (let i = 0; i < 420; i++) g.tick(1 / 60, { x: 0, y: -1 })
  assert.ok(g.p.y < -7)
  const edge = { x: g.p.x, y: g.p.y }
  g.hop()
  for (let i = 0; i < 30; i++) g.tick(1 / 60, { x: 0, y: -1 })
  assert.ok(Math.hypot(edge.x - g.p.x, edge.y - g.p.y) < 0.2)
})
test('Following camera damps consistently at 30 and 60 fps, stays inside artwork and clears the old viewport', () => {
  for (const zone of ['home', 'glade', 'festival', 'woods', 'honey', 'reeds', 'orchid']) {
    const s = { zone }
    const [left, top, width, height] = scenery(s)
    const [west, east] = horizontal(s)
    const [north, south] = vertical(s)
    for (const [w, h] of [
      [264, 500],
      [648, 350],
      [320, 528],
    ]) {
      const start = cameraFrame(s, w, h, west, north)
      const end = cameraFrame(s, w, h, east, south)
      assert.ok(start.x <= -left && start.y <= -top)
      assert.ok(
        end.x >= w - left - width &&
          end.y >= h - top - height - (zone === 'woods' ? Math.min(190, h * 0.42) : 0),
      )
      assert.ok(start.x - end.x > w)
      const half = cameraFrame(s, w, h, east, south, start, 1 / 60)
      assert.ok(half.x < start.x && half.x > end.x)
      const next = cameraFrame(s, w, h, east, south, half, 1 / 60)
      assert.ok(Math.abs(next.x - cameraFrame(s, w, h, east, south, start, 1 / 30).x) < 1e-8)
    }
  }
})

test('Wandering is optional. Room prompts, combat and explicit directions remain available', async () => {
  const { canWander, wandering } = await import('../trails.js')
  const opts = { roam: false }
  const g = new Game(fresh(), { ...ui, opts })
  assert.ok(canWander(g) && !wandering(g))
  opts.roam = true
  assert.ok(wandering(g))
  walk(g, 'cottage')
  assert.ok(!wandering(g))
  g.leaveRoom()
  assert.ok(wandering(g))
  g.go('woods')
  assert.ok(wandering(g))
  g.enemies.push({})
  assert.ok(!wandering(g))
  g.enemies = []
  g.boss = {}
  assert.ok(!wandering(g))
  g.boss = null
  g.go('home')
  g.s.items.wand = 1
  g.s.hand = 'wand'
  g.go('dungeon')
  assert.ok(!wandering(g))
})

test('The actual steps and the full southern road are open, including the paths across both streams', async () => {
  const { grovePoint } = await import('../grove.js')
  const { dist } = await import('../world.js')
  const forest = () => new Game({ ...fresh(), zone: 'woods', shoreFrom: 'home' }, ui)
  for (const line of [
    [
      [461, 308],
      [431, 370],
      [390, 418],
      [464, 456],
      [475, 498],
      [435, 548],
      [490, 603],
      [482, 643],
    ],
    [
      [340, 430],
      [266, 475],
      [252, 520],
      [208, 546],
      [184, 554],
      [152, 565],
      [126, 575],
      [91, 589],
    ],
    [
      [679, 414],
      [731, 467],
      [704, 501],
      [747, 550],
      [774, 559],
      [804, 574],
      [830, 585],
      [866, 598],
    ],
    [
      [457, 261],
      [532, 193],
      [496, 161],
      [536, 127],
      [523, 93],
    ],
  ]) {
    const g = forest()
    for (const [x, y] of line) {
      const spot = grovePoint(x, y)
      assert.ok(dist(spot, onLand(g.s, spot)) < 0.001, JSON.stringify([x, y]))
      g.towards(spot)
      for (let i = 0; i < 800 && g.goal; i++) g.tick(1 / 60, { x: 0, y: 0 })
      assert.ok(dist(g.p, spot) < 0.2, JSON.stringify([x, y, g.p]))
    }
  }
  for (const [x, y, dx, dy, zone] of [
    [490, 597, 0, 1, 'home'],
    [125, 574, -1, 0.4, 'fern'],
    [528, 121, 0, -1, 'ranger'],
  ]) {
    const g = forest()
    Object.assign(g.p, grovePoint(x, y))
    for (let i = 0; i < 120 && !g.inside && g.s.zone === 'woods'; i++) g.tick(1 / 60, { x: dx, y: dy })
    assert.equal(g.inside?.id || g.s.zone, zone)
  }
})
