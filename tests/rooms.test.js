import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { newVillage, townKeys } from '../village.js'
import { fit } from '../arenas.js'
import { isVenue, porch } from '../rooms.js'
import { atPier } from '../guild.js'
import { objects, dist, objective } from '../world.js'
import { overlaps } from '../navigation.js'
import { valid } from '../save.js'
const ui = { persist() {}, visit() {}, dialog() {}, sound() {}, toast() {} }
function walk(g, id) {
  const o = g.objs.find((o) => o.type === id)
  assert.ok(o, id)
  g.towards(o)
  for (let i = 0; i < 1700 && g.goal; i++) {
    g.tick(1 / 60, { x: 0, y: 0 })
    assert.ok(!g.objs.some((b) => overlaps(g.p, b)), id)
  }
  assert.equal(g.goal, null, id)
  return o
}
test('Every door has an interior, two inspectable pieces, working service and a way home after reload', () => {
  const seen = new Set(),
    plans = new Set()
  const village = { ...newVillage(), land: 2 }
  townKeys.forEach((id, plot) => (village.houses[id] = { plot, level: 1 }))
  for (const zone of [...Object.keys(porch), 'meadow', 'tokyo', 'orchid']) {
    const state = {
      ...fresh(),
      zone,
      shoreFrom: 'home',
      village,
      kills: 3,
      bead: { nest: true, follow: false },
      built: { choir: { x: 14, y: 8, rotation: 0 } },
    }
    for (const o of objects(state).filter((o) => isVenue(o.type) && o.type !== 'cottage')) {
      const id = o.type
      let g = new Game(structuredClone(state), ui)
      walk(g, id)
      assert.equal(g.inside?.id, id, o.key)
      seen.add(g.inside.sheet + '/' + g.inside.cell)
      const floor = g.inside.floor
      const { x, y } = floor.vertices[0]
      plans.add(JSON.stringify(floor.vertices.map((p) => [p.x - x, p.y - y])))
      for (const p of [g.p, ...g.objs]) assert.ok(dist(p, fit(floor, p)) < 0.00001, id + ' outside')
      assert.ok(!g.objs.some((b) => overlaps(g.p, b)), id + ' spawn')
      assert.equal(atPier(g), false)
      g = new Game(structuredClone(g.s), ui)
      assert.equal(g.inside?.id, id)
      assert.equal(objective(g)[1].type, 'host')
      for (const k of ['feature', 'detail', 'host']) {
        const dest = walk(g, k)
        assert.ok(dist(dest, g.p) < 1.5, k)
      }
      assert.equal(objective(g)[1].type, 'leave')
      walk(g, 'leave')
      assert.equal(g.inside, null)
      assert.equal(g.s.zone, zone)
      assert.ok(dist(g.p, o) < 1.65)
    }
  }
  assert.equal(seen.size, 28)
  assert.equal(plans.size, 28)
})
test('Stepping up to Plop opens his door and conversation starts the quest without granting fishing', () => {
  const s = { ...fresh(), zone: 'glade', shoreFrom: 'festival' }
  const g = new Game(s, ui)
  const o = g.objs.find((o) => o.type === 'anglerHut')
  Object.assign(g.p, { x: o.x, y: o.y + 0.7 })
  for (let i = 0; i < 10 && !g.inside; i++) g.tick(1 / 60, { x: 0, y: -1 })
  assert.equal(g.inside?.id, o.type)
  assert.ok(valid(s))
  walk(g, 'host')
  assert.ok(s.gates.includes('plop'))
  assert.ok(!s.gates.includes('angler'))
  assert.ok(valid(s))
  g.croak()
  for (let n = 0; n < 150 && g.inside; n++) g.tick(1 / 60, { x: 0, y: 1 })
  assert.ok(!g.inside)
  assert.equal(g.echo, null)
  assert.ok(valid(s))
})
