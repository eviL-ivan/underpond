import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { canCast } from '../guild.js'
import { destination } from '../trails.js'
import { docks } from '../edges.js'
import { hikes, point } from '../hikes.js'
import { cover, depthQueue } from '../layers.js'
import { dist } from '../world.js'
const ui = { sound() {}, persist() {}, toast() {}, enter() {}, visit() {} }
function start(zone) {
  return new Game({ ...fresh(), zone, shoreFrom: 'home' }, ui)
}
test('Both edges of each road lead through the actual sign by joystick or by tapping past the exit', () => {
  for (const id of ['festival', 'home', 'glade', 'woods', 'reeds', 'honey', 'fern', 'stream']) {
    for (const d of [-1, 1])
      for (const tap of [false, true]) {
        const g = start(id)
        if (['festival', 'home'].includes(id)) delete g.s.shoreFrom
        const door = d === 1 ? 'trailEast' : 'trailWest'
        const gate = g.objs.find((o) => o.type === door)
        const to = destination(g.s, door)
        const dir = id === 'stream' ? { x: 0, y: -d } : { x: d, y: 0 }
        const before = hikes[id]
          ? point(g.s, d === 1 ? hikes[id].length - 2 : 2)
          : { x: gate.x - dir.x, y: gate.y }
        Object.assign(g.p, before)
        if (tap) g.tap(gate.x + dir.x * 3, gate.y + dir.y * 3)
        for (let j = 0; j < 90 && g.s.zone === id; j++) g.tick(1 / 60, tap ? { x: 0, y: 0 } : dir)
        assert.equal(g.s.zone, to, id + ' ' + door + ' tap=' + tap)
      }
  }
})
test('Dock edges support fishing, touch navigation back to land, and no walking on the spot', () => {
  for (const [zone, [x, , end]] of Object.entries(docks)) {
    const g = start(zone)
    g.s.gates.push('angler')
    g.tap(x, end + 1)
    for (let i = 0; i < 240 && g.goal; i++) g.tick(1 / 60, { x: 0, y: 0 })
    assert.ok(Math.abs(g.p.y - end) < 0.2)
    assert.ok(canCast(g))
    for (let i = 0; i < 30; i++) g.tick(1 / 60, { x: 0, y: 1 })
    assert.equal(g.p.walk, false)
    g.tap(2, 7)
    for (let i = 0; i < 500 && g.goal; i++) g.tick(1 / 60, { x: 0, y: 0 })
    assert.ok(dist(g.p, { x: 2, y: 7 }) < 0.2, zone)
    assert.ok(!canCast(g))
  }
})
test('A cross-plaza walk in Tokyo is uninterrupted between the painted streets', () => {
  const g = start('tokyo')
  Object.assign(g.p, { x: 3, y: 9 })
  g.tap(23, 9)
  assert.equal(g.goal.path.length, 0)
  for (let i = 0; i < 250 && g.goal; i++) {
    g.tick(1 / 60, { x: 0, y: 0 })
    assert.ok(Math.abs(g.p.y - 9) < 1e-6)
  }
  assert.ok(g.p.x > 22.8)
})
test('An actor can stand in front of, behind and beneath objects without losing the silhouette', () => {
  const me = { x: 4, y: 3 },
    order = [],
    c = { save() {}, restore() {} }
  const queue = depthQueue(c, me)
  queue(Infinity, () => order.push('lanterns'))
  queue(96, () => order.push('tree'), 96, 125)
  queue(72, () => order.push('frog'))
  queue(24, () => order.push('house'), 96, 89)
  queue.flush()
  assert.deepEqual(order, ['house', 'frog', 'tree', 'lanterns'])
  assert.ok(cover(me, 96, 96, 125) < 0.5)
  assert.equal(cover(me, 96, 24, 89), 1)
  assert.equal(cover(me, 256, 96, 125), 1)
})
test('Both shoulders of the winding cove path and the line through Plop reach a side exit', () => {
  for (const y of [2.4, 3.8, 5.25, 6.45, 7, 9, 10.5, 11.9]) {
    for (const d of [-1, 1]) {
      const g = start('glade')
      Object.assign(g.p, { x: 15, y })
      for (let i = 0; i < 320 && g.s.zone === 'glade'; i++) g.tick(1 / 60, { x: d, y: 0 })
      assert.equal(g.s.zone, d === -1 ? 'woods' : 'reeds', String(y))
    }
  }
})
test('Enter a gate, building and quarry on foot, keeping deliberate taps and locked doors safe', () => {
  for (const [zone, key, target] of [
    ['home', 'quarry', 'quarry'],
    ['home', 'glade', 'glade'],
    ['glade', 'anglerHut', 'anglerHut'],
    ['home', 'shelter', 'shelter'],
    ['festival', 'meadow', 'meadow'],
    ['gate', 'door', 'gate'],
  ]) {
    const g = start(zone)
    if (['home', 'festival'].includes(zone)) delete g.s.shoreFrom
    const o = g.objs.find((o) => o.type === key)
    Object.assign(g.p, { x: o.x, y: o.y + 1.6 })
    for (let i = 0; i < 27; i++) g.tick(1 / 60, { x: 0, y: -1 })
    assert.equal(g.inside?.id || g.s.zone, target, key)
  }
  const g = start('glade')
  g.go('reeds')
  assert.ok(
    dist(
      g.p,
      g.objs.find((o) => o.type === 'trailWest'),
    ) < 3,
  )
  for (let i = 0; i < 20; i++) g.tick(1 / 60, { x: 1, y: 0 })
  assert.equal(g.s.zone, 'reeds')
})
