import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { createHero } from '../hero.js'
import { at, walkmaps } from '../walkmaps.js'
import { onLand } from '../biomes.js'
import { flyKite, kite } from '../wind.js'
import { dist, objective } from '../world.js'
import { history } from '../journal.js'
import { navigate, pins } from '../minimap.js'
const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  sound() {},
  dialog() {},
  enter() {},
  toast() {},
  launch() {
    this.choosing = true
  },
}
const idle = { x: 0, y: 0 }
function walk(g, id) {
  const o = typeof id === 'string' ? g.objs.find((o) => o.type === id) : id
  assert.ok(o, String(id))
  if (o.type) assert.ok(navigate(g, o))
  else g.towards(o)
  for (let i = 0; i < 2200 && g.goal; i++) {
    const prev = { ...g.p },
      zone = g.s.zone
    g.tick(1 / 60, idle)
    if (walkmaps[zone] && zone === g.s.zone) {
      assert.ok(dist(g.p, onLand(g.s, g.p)) < 1e-5)
      assert.ok(dist(prev, g.p) < 0.22, 'step over a bank')
    }
  }
  assert.equal(g.goal, null, String(id))
  if (!o.type) assert.ok(dist(o, g.p) < 0.24, JSON.stringify([g.p, o]))
}
test('Both kite wishes survive a reload and leave an ornament at the correct home', () => {
  for (const origin of ['festival', 'home']) {
    const s = { ...fresh(), zone: origin }
    createHero(s)
    let g = new Game(s, ui)
    walk(g, 'balloon')
    assert.equal(s.zone, 'windvale')
    assert.ok(!flyKite(g, 'brave'))
    for (const id of ['klepa', 'spool', 'launch']) {
      assert.equal(objective(g)[1].type, id)
      if (id === 'launch') ui.choosing = false
      walk(g, id)
      if (id !== 'launch') g = new Game(structuredClone(g.s), ui)
    }
    assert.ok(ui.choosing)
    const wish = origin === 'festival' ? 'supper' : 'brave'
    assert.ok(flyKite(g, wish))
    assert.ok(!flyKite(g, wish))
    assert.equal(history(g.s).filter((r) => r.art === 'windvale').length, 1)
    walk(g, 'ridge')
    assert.equal(g.s.zone, 'honey')
    walk(g, 'ridge')
    assert.ok(dist(g.p, at(1554, 406)) < 0.01)
    walk(g, 'balloon')
    assert.equal(g.s.zone, origin)
    assert.equal(g.s.step, 0)
    walk(g, 'cottage')
    assert.equal(g.inside.kite, kite(g.s).tint)
    assert.ok(valid(g.s))
  }
})
test('Every path junction and landmark on the new paintings is on land and reachable', () => {
  for (const [zone, geo] of Object.entries(walkmaps)) {
    const s = { ...fresh(), zone, shoreFrom: 'home' }
    const g = new Game(s, ui)
    for (const { o } of pins(g)) assert.ok(dist(o, onLand(s, o)) < 1e-6, o.key)
    const start = { ...g.p }
    for (const stop of geo.nodes) {
      assert.ok(dist(stop, onLand(s, stop)) < 1e-6, JSON.stringify(stop))
      walk(g, stop)
      walk(g, start)
    }
  }
})
test('The cloud sea is a hole. The high bridge and lower overlook give two real crossings', () => {
  const g = new Game({ ...fresh(), zone: 'windvale', shoreFrom: 'home' }, ui)
  assert.ok(dist(at(815, 416), onLand(g.s, at(815, 416))) > 7)
  for (const point of [
    [815, 225],
    [1550, 392],
    [850, 710],
    [212, 400],
    [1260, 89],
    [196, 700],
  ])
    walk(g, at(...point))
})
