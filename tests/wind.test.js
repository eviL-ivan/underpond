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
    const s = { ...fresh(), zone, shoreFrom: 'home', gates: ['echoRide'] }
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

test('The arch holds for the echo. A single ride unlocks the mine and the return lands at the arch', async () => {
  const { mineOpen } = await import('../chimes.js')
  for (const zone of ['home', 'festival']) {
    const s = { ...fresh(), zone }
    createHero(s)
    const g = new Game(s, ui)
    g.go('honey')
    g.go('chimes')
    assert.equal(s.zone, 'honey')
    assert.ok(!valid({ ...s, zone: 'chimes' }))
    walk(g, 'echoCart')
    assert.equal(objective(g)[1].type, 'echoArch')
    walk(g, 'echoArch')
    assert.equal(objective(g)[1].type, 'echoCart')
    for (let n = 0; n < 720; n++) g.tick(1 / 60, idle)
    walk(g, 'echoCart')
    assert.ok(!mineOpen(s))
    walk(g, 'echoArch')
    walk(g, 'echoCart')
    assert.ok(g.crossing?.toMine)
    for (let n = 0; n < 68; n++) g.tick(1 / 60, idle)
    assert.equal(s.zone, 'chimes')
    assert.ok(mineOpen(s))
    walk(g, 'skiff')
    assert.equal(s.zone, 'honey')
    assert.ok(
      dist(
        g.p,
        g.objs.find((o) => o.type === 'echoArch'),
      ) < 2.6,
    )
    walk(g, 'echoArch')
    assert.equal(g.s.zone, 'chimes')
    g.go(zone)
    assert.equal(g.s.zone, zone)
    assert.ok(valid(s))
  }
})
test('The six mining orders all work. Songs retain their ore order and repeated encores grant nothing', async () => {
  const { phrase, answer, encore, songOrder, crystals } = await import('../chimes.js')
  for (const order of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]) {
    const s = { ...fresh(), zone: 'chimes', shoreFrom: 'home', gates: ['echoRide'] }
    createHero(s)
    let g = new Game(s, {
      ...ui,
      chimeGame() {
        this.started = true
      },
    })
    assert.ok(!phrase(s, 1))
    let count = 0
    for (const i of order) {
      const v = crystals[i]
      walk(g, v.id)
      assert.equal(g.mining?.o.type, v.id)
      for (let n = 0; n < 110; n++) g.tick(1 / 60, idle)
      assert.equal(g.mining, null)
      assert.deepEqual(songOrder(g.s), order.slice(0, ++count))
      if (count === 1) g = new Game(structuredClone(g.s), g.ui)
    }
    walk(g, 'organ')
    assert.ok(g.ui.started)
    const play = phrase(g.s, 1)
    assert.deepEqual(play.notes, [...order, order[0]])
    assert.equal(answer(g.s, play, order[1]), 'retry')
    assert.equal(play.index, 0)
    assert.equal(answer(g.s, phrase(g.s, 3), 0), undefined)
    const coins = g.s.coins
    for (let level = 1; level <= 3; level++) {
      for (let run = 0; run < 2; run++) {
        const round = phrase(g.s, level)
        const states = round.notes.map((n) => answer(g.s, round, n))
        assert.equal(states.at(-1), run ? 'again' : 'prize')
        assert.equal(answer(g.s, round, 0), undefined)
        assert.equal(encore(g.s), level)
        assert.ok(valid(g.s))
      }
    }
    assert.equal(g.s.coins, coins)
    assert.ok(!valid({ ...g.s, gates: [...g.s.gates, 'amberVein'] }))
  }
})

test('Backpacks stay cosmetic, persist between mirrors, and check progress before equipping', async () => {
  const { wearPack, restyle } = await import('../hero.js')
  const s = fresh()
  createHero(s, { role: 'maker' })
  assert.ok(!wearPack(s, 'honey'))
  assert.ok(!wearPack(s, 'mail'))
  assert.ok(!valid({ ...s, hero: { ...s.hero, pack: 'fake' } }))
  s.gates.push('mail:fern')
  assert.ok(wearPack(s, 'mail'))
  s.gates.push('echoRide', 'violetVein', 'lagoonVein', 'amberVein', 'chime:1')
  assert.ok(wearPack(s, 'honey'))
  assert.ok(restyle(s, { skin: 3, face: s.hero.face }))
  assert.equal(s.hero.pack, 'honey')
  assert.equal(s.hero.role, 'maker')
  assert.ok(valid(structuredClone(s)))
  assert.ok(!valid({ ...s, gates: [] }))
  assert.ok(wearPack(s, 'base'))
})

test('The six sketches are reachable by tap, secret until seen and remembered after a reload', async () => {
  const { pages, sketchCount, artistAt, views } = await import('../sketches.js')
  const { wearPack } = await import('../hero.js')
  const seen = []
  const watcher = {
    ...ui,
    album(id, first) {
      seen.push({ id, first })
    },
  }
  const s = fresh()
  createHero(s)
  s.gates.push('echoRide')
  let g = new Game(s, watcher)
  assert.ok(!wearPack(s, 'artist'))
  for (const [i, id] of ['beach', 'glade', 'woods', 'windvale', 'honey', 'chimes'].entries()) {
    g.go(id)
    const o = g.objs.find((k) => k.type === 'sketch')
    assert.ok(o, id)
    assert.ok(!pins(g).some((k) => k.o === o))
    g.tap(o.x, o.y - 0.8)
    for (let n = 0; n < 2200 && g.goal; n++) g.tick(1 / 60, idle)
    assert.deepEqual(seen.at(-1), { id, first: true })
    assert.equal(sketchCount(g.s), i + 1)
    assert.equal(wearPack(g.s, 'artist'), i + 1 >= artistAt)
    assert.ok(valid(g.s))
    g = new Game(structuredClone(g.s), watcher)
    const again = pins(g).find((k) => k.o.type === 'sketch')
    assert.equal(again.o.name, views[id].title)
    walk(g, again.o)
    assert.deepEqual(seen.at(-1), { id, first: false })
    assert.equal(g.s.gates.filter((k) => k.startsWith('sketch:')).length, i + 1)
  }
  assert.equal(sketchCount(g.s), pages.length)
  g.go('festival')
  walk(g, 'cottage')
  assert.ok(g.inside.breeze)
  g = new Game(structuredClone(g.s), watcher)
  assert.equal(g.s.hero.pack, 'artist')
  assert.ok(g.inside.breeze)
  g.croak()
  assert.ok(g.effects.some((f) => f.txt === 'Ква-а!'))
})
test('Passing the cart can resume the village errand without opening the mine', () => {
  const g = new Game({ ...fresh(), zone: 'honey', shoreFrom: 'home' }, ui)
  walk(g, 'echoCart')
  assert.equal(objective(g)[1].type, 'echoArch')
  walk(g, { x: 12, y: 10.3 })
  assert.notEqual(objective(g)[1]?.type, 'echoArch')
})
