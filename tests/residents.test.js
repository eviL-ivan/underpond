import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { dist, objects } from '../world.js'
import { regions } from '../loot.js'
import { terrain, onLand } from '../biomes.js'
import { overlaps } from '../navigation.js'
import { navigate } from '../minimap.js'
const ui = { opts: {}, sound() {}, persist() {}, toast() {}, dialog() {} }
const idle = { x: 0, y: 0 }
test('Residents follow their routes on land, without entering buildings or changing quest saves', () => {
  for (const zone of [
    'home',
    'festival',
    'glade',
    'beach',
    'woods',
    'reeds',
    'honey',
    'tokyo',
    ...Object.keys(regions),
  ]) {
    const g = new Game({ ...fresh(), zone, kills: 2, built: { kiln: { x: 8, y: 8, rotation: 0 } } }, ui)
    const before = structuredClone(g.s)
    const original = objects(g.s)
    Object.assign(g.p, { x: 22, y: 17 })
    const seen = new Set()
    for (let i = 0; i < 1200; i++) {
      g.tick(1 / 60, idle)
      for (const o of g.objs) {
        if (!o.routine) continue
        if (terrain[zone]) assert.ok(dist(o, onLand(g.s, o)) < 1e-6, o.key)
        assert.ok(!g.objs.some((b) => overlaps(o, b)), o.key)
        if (
          dist(
            o,
            original.find((b) => b.key === o.key),
          ) > 0.55
        )
          seen.add(o.key)
      }
    }
    assert.ok(seen.size > 0, zone)
    assert.deepEqual(g.s, before)
  }
})
test('Tap and minimap pursuit hold a moving quest giver in place until the interaction', () => {
  for (const inside of [true, false]) {
    const g = new Game({ ...fresh(), zone: 'glade', shoreFrom: 'home' }, ui)
    if (inside) g.enterRoom('anglerHut')
    Object.assign(g.p, inside ? { x: 21, y: 16 } : { x: -4, y: 3 })
    const actor = g.objs.find((o) => o.type === (inside ? 'host' : 'angler'))
    for (let i = 0; i < 150; i++) g.tick(1 / 60, idle)
    assert.ok(actor.routine.walk)
    const point = { ...actor }
    if (inside) g.tap(actor.x, actor.y)
    else navigate(g, actor)
    for (let i = 0; i < 400 && g.goal; i++) {
      g.tick(1 / 60, idle)
      assert.equal(dist(actor, point), 0)
    }
    assert.ok(g.s.gates.includes('plop'))
  }
})
test('Calm mode keeps residents still', () => {
  const g = new Game({ ...fresh(), zone: 'home' }, { ...ui, opts: { calm: true } })
  const initial = objects(g.s)
  for (let i = 0; i < 500; i++) g.tick(1 / 60, idle)
  g.objs.forEach((o, i) => assert.equal(dist(o, initial[i]), 0))
})
