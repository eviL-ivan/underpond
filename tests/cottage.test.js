import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { fit } from '../arenas.js'
import { dist, objective } from '../world.js'
import { cottageAction } from '../home-ui.js'
import { history } from '../journal.js'
import { overlaps } from '../navigation.js'
import { valid } from '../save.js'
import {
  arrange,
  cottage,
  estimate,
  furnish,
  finishTea,
  invite,
  newCottage,
  personalRoom,
  scenes,
  squares,
  guests,
  locked,
} from '../cottage.js'

const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  sound() {},
  cottageAction(k) {
    this.acted = k
  },
}
function walk(g, id) {
  const o = g.objs.find((o) => o.type === id)
  assert.ok(o, id)
  g.tap(o.x, o.y)
  for (let i = 0; i < 1650 && g.goal; i++) {
    g.tick(1 / 60, { x: 0, y: 0 })
    if (!g.inside) continue
    assert.ok(dist(fit(g.inside.floor, g.p), g.p) < 1e-5, id + ' near wall')
    assert.ok(!g.objs.some((b) => overlaps(g.p, b)), id + ' blocked')
  }
  assert.equal(g.goal, null, id)
}
test('An old slot has a furnished home at both shores, with a working door and guest after reload', () => {
  for (const zone of ['home', 'festival']) {
    const s = { ...fresh(), zone }
    let g = new Game(s, ui)
    walk(g, 'cottage')
    assert.equal(g.inside.id, 'cottage')
    assert.equal(objective(g)[1], 'decorate')
    assert.ok(invite(s, 'granny'))
    g = new Game(structuredClone(s), ui)
    assert.equal(objective(g)[1].type, 'guest')
    walk(g, 'guest')
    assert.equal(ui.acted, 'guest')
    walk(g, 'leave')
    assert.equal(g.s.zone, zone)
    assert.equal(g.s.cottage.guest, null)
    assert.equal(g.inside, null)
    assert.ok(valid(g.s))
  }
})
test('Switching any full design keeps the aisle, guest, exit and each item reachable', () => {
  const ids = [
    'desk',
    'fire',
    'moon',
    'sofa',
    'bed',
    'books',
    'plant',
    'trophy',
    'tea',
    'basket',
    'music',
    'scope',
    'tank',
  ]
  const layout = Object.fromEntries(ids.map((id, i) => [id, squares[i]]))
  const s = {
    ...fresh(),
    indoor: 'cottage',
    kills: 1,
    items: { reed: 50, stone: 40, copper: 6, cBar: 3, berry: 6 },
    catchbook: { gudgeon: { total: 1, best: 20 } },
    coins: 50,
    cottage: { ...newCottage(), visits: ['granny', 'smith'] },
  }
  assert.ok(invite(s, 'granny'))
  const g = new Game(s, ui)
  for (let wall = 0; wall < scenes.length; wall++) {
    assert.ok(furnish(s, { ...cottage(s), wall, layout }))
    g.refreshCottage()
    assert.equal(g.inside.sheet, scenes[wall].sheet)
    assert.ok(!g.objs.some((b) => overlaps(g.p, b)))
    for (const i of squares) {
      const h = structuredClone(cottage(s))
      arrange(h, 'tea', i)
      const { floor, objects } = personalRoom({ ...s, cottage: h })
      for (const p of objects) {
        assert.ok(dist(p, fit(floor, p)) < 0.00001, wall + ' ' + p.type + ' ' + i)
        if (p.type === 'guest') assert.ok(!objects.some((b) => overlaps(p, b)), wall + ' ' + i)
      }
    }
    for (const id of [...ids, 'guest']) {
      ui.acted = null
      walk(g, id === 'guest' ? id : 'decor-' + id)
      assert.equal(ui.acted, id, wall + ' ' + id)
    }
    walk(g, 'leave')
    assert.ok(!g.inside)
    g.enterRoom('cottage')
    assert.ok(invite(s, 'granny'))
  }
})
test('Editing, removing and swapping are free. Only the first successful placement costs materials', () => {
  const s = { ...fresh(), indoor: 'cottage', items: { stone: 3, copper: 1 } }
  const h = newCottage()
  assert.ok(arrange(h, 'tea', 1))
  assert.equal(h.layout.bed, 8)
  assert.ok(!arrange(h, 'fire', 8))
  assert.ok(!arrange(h, 'fire', 12))
  assert.ok(arrange(h, 'fire', 9))
  assert.deepEqual(estimate(s, h), { stone: 3, copper: 2 })
  assert.ok(!furnish(s, h))
  assert.equal(s.items.stone, 3)
  assert.equal(s.cottage, undefined)
  s.items.copper++
  assert.ok(furnish(s, h))
  assert.equal(s.items.stone, 0)
  assert.equal(s.items.copper, 0)
  assert.ok(arrange(h, 'fire', null))
  assert.ok(furnish(s, h))
  assert.ok(arrange(h, 'fire', 10))
  assert.deepEqual(estimate(s, h), {})
  assert.ok(furnish(s, h))
  assert.ok(valid(s))
  assert.deepEqual(s.cottage.made, ['fire'])
  assert.equal(cottage(fresh()).layout.fire, undefined)
})
test('Tea gifts follow story, catch and victory gates, enter the diary once and cannot bypass locks', () => {
  const s = { ...fresh(), indoor: 'cottage' }
  assert.ok(!invite(s, 'smith'))
  assert.ok(!invite(s, 'angler'))
  assert.ok(locked(s, 'tank') && locked(s, 'trophy') && locked(s, 'maple') && locked(s, 'box'))
  s.catchbook = { koi: { total: 2, best: 15 } }
  s.kills = 1
  for (const [index, id] of Object.keys(guests).entries()) {
    const h = structuredClone(cottage(s))
    if (id !== 'granny') assert.ok(arrange(h, guests[id].requires, [0, 2, 4, 9][index]))
    assert.ok(furnish(s, h))
    const before = history(s).length
    assert.ok(invite(s, id))
    assert.ok(!invite(s, id))
    const invalid = structuredClone(h)
    delete invalid.layout.tea
    assert.ok(!furnish(s, invalid))
    assert.ok(finishTea(s, id))
    assert.ok(invite(s, id))
    assert.ok(!finishTea(s, id))
    assert.equal(history(s).length, before + 1)
    assert.ok(valid(s))
  }
  assert.ok(!locked(s, 'box'))
  assert.ok(furnish(s, { ...cottage(s), front: 2, rug: 4 }))
  s.zone = 'home'
  assert.ok(!invite(s, 'dot'))
  s.end = 0
  assert.ok(invite(s, 'dot'))
})
test('Reject damaged or locked designs without corrupting existing progress', () => {
  const s = { ...fresh(), indoor: 'cottage', cottage: newCottage() }
  assert.ok(valid(s))
  for (const overrides of [
    { layout: { fire: 1 } },
    { layout: { bed: 1, tea: 1 } },
    { layout: { tea: 12 } },
    { wall: -1 },
    { front: 2 },
    { rug: 4 },
    { guest: 'ghost' },
    { visits: ['smith', 'smith'] },
    { lights: 5 },
    { layout: { constructor: 0 } },
    { layout: { box: 1 } },
    { layout: null },
    { wall: 9 },
  ]) {
    assert.ok(!valid({ ...s, cottage: { ...s.cottage, ...overrides } }))
  }
  assert.ok(!valid({ ...s, zone: 'quarry' }))
})

test('The bed heals, the lights toggle and blocked placements move the hero to safety', () => {
  const s = { ...fresh(), indoor: 'cottage', hp: 1 }
  const g = new Game(s, ui)
  const effects = { sound() {}, toast() {} }
  cottageAction(g, 'bed', effects)
  assert.equal(s.hp, fresh().hp)
  const h = newCottage()
  const at = g.objs.find((o) => o.piece === 'bed')
  Object.assign(g.p, { x: at.x, y: at.y + 0.1 })
  assert.ok(furnish(s, h))
  g.refreshCottage()
  assert.ok(!g.objs.some((b) => overlaps(g.p, b)))
  cottageAction(g, 'moon', effects)
  assert.equal(s.cottage.lights, false)
  assert.ok(valid(s))
})
