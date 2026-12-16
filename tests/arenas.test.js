import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hall, fit } from '../arenas.js'
import { fresh } from '../rules.js'
import { Game } from '../game.js'
import { dist } from '../world.js'
import { projection } from '../minimap.js'
function chambers() {
  const list = []
  for (const zone of ['dungeon', 'hush', 'chorus'])
    for (let d = 0; d < 3; d++) {
      for (let room = 0; room < (zone === 'dungeon' ? 5 : 3); room++) {
        if (d && (zone === 'chorus' || (zone === 'hush' && room !== 1))) continue
        list.push({ ...fresh(), zone, d, room })
      }
    }
  for (let index = 0; index < 4; index++)
    list.push({
      ...fresh(),
      zone: 'arena',
      depths: { wins: 0, run: { mode: 1, tide: 0, index, order: [0, 1, 2, 3], gifts: [] } },
    })
  return list
}
test('Distinct floors contain every spawn and objective, including all guardians, and fit both map axes', () => {
  const bossShapes = new Set()
  const all = new Set()
  for (const s of chambers()) {
    const g = new Game(s, { opts: {} }),
      room = hall(s),
      map = projection(s, 300, 160)
    all.add(JSON.stringify(room.vertices))
    if (g.boss) bossShapes.add(JSON.stringify(room.vertices))
    for (const p of [g.p, ...g.objs, ...g.enemies, ...room.vertices]) {
      assert.ok(dist(p, fit(room, p)) < 0.001, p.key)
      const [x, y] = map(p)
      assert.ok(x > 0 && x < 300 && y > 0 && y < 160)
    }
    for (const [a, b] of room.edges) {
      for (const p of room.vertices)
        assert.ok((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) >= -1e-6, 'Clear lines of sight')
    }
    g.strike({ x: -24, y: 70 }, 1, 1)
    assert.ok(dist(g.hazards[0], fit(room, g.hazards[0])) < 0.001)
  }
  assert.equal(bossShapes.size, 11)
  assert.equal(all.size, 27)
})
test('Switch between tapping, jumping and running along the rim, then reach every device', () => {
  for (const s of chambers()) {
    const g = new Game(s, { opts: {}, sound() {}, toast() {}, persist() {}, defeat() {} })
    const room = hall(s)
    g.battle = () => {}
    let selected
    g.interact = (o) => (selected = o)
    for (const p of [
      [-60, 4],
      [12, -80],
      [60, 8],
      [12, 70],
    ]) {
      const [x, y] = p,
        goal = fit(room, { x, y })
      g.tap(x, y)
      for (let i = 0; i < 590 && g.goal; i++) g.tick(1 / 60, { x: 0, y: 0 })
      assert.ok(dist(g.p, goal) < 0.21, s.zone + ' ' + s.d + ' ' + s.room)
      g.hop()
      for (let i = 0; i < 50; i++) {
        g.tick(1 / 60, { x: x - 12, y: y - 10 })
        assert.ok(dist(g.p, fit(room, g.p)) < 0.001)
      }
    }
    for (const o of g.objs.filter((o) => !o.hidden)) {
      selected = null
      g.towards(o)
      for (let i = 0; i < 500 && g.goal; i++) g.tick(1 / 60, { x: 0, y: 0 })
      assert.equal(selected?.key, o.key, o.key)
    }
  }
})
test('Creature wind-up uses the actual danger circle timer, including extra reaction time', () => {
  for (const slow of [false, true])
    for (const d of [0, 1, 2]) {
      const g = new Game(
        { ...fresh(), zone: 'dungeon', d, room: 2 },
        { opts: { slow }, persist() {}, sound() {} },
      )
      const e = g.enemies[0]
      Object.assign(g.p, { x: e.x + 0.5, y: e.y })
      e.wait = 0
      g.tick(1 / 60, { x: 0, y: 0 })
      const h = g.hazards[0]
      assert.equal(h.max, e.delay)
      assert.ok(h.max > (slow ? 1.8 : 0.9))
      for (let i = 0; i < 30; i++) g.tick(1 / 60, { x: 0, y: 0 })
      assert.equal(h.t, e.wind)
    }
})
