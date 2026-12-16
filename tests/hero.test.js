import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, hp } from '../rules.js'
import { Game } from '../game.js'
import { sameProgress, valid } from '../save.js'
import {
  createHero,
  restyle,
  mode,
  roles,
  cleanName,
  personal,
  markPie,
  setMode,
  keepsake,
  leads,
  archiveMemory,
  routes,
} from '../hero.js'
import { history, victoryScene } from '../journal.js'
import { approach, visibility, labelOffset, clearance } from '../captions.js'
import { beginRun } from '../trials.js'
const mock = {
  opts: {},
  sound() {},
  toast() {},
  enter() {},
  dialog() {},
  defeat() {},
  victory() {},
  persist(s) {
    assert.ok(valid(s))
  },
}
const tick = (g, n) => {
  for (let i = 0; i < n; i++) g.tick(1 / 60, { x: 0, y: 0, fire: false })
}
const game = (role, mode = 1) => {
  const s = fresh()
  createHero(s, { role, mode })
  return new Game(s, mock)
}
test('An older save can receive a profile once, with its inventory, ending, letters and map intact', () => {
  const s = {
    ...fresh(),
    step: 3,
    kills: 3,
    end: 1,
    zone: 'home',
    items: { wand: 1, loach: 2 },
    hand: 'wand',
    letters: 3,
  }
  const original = structuredClone(s)
  assert.ok(valid(s))
  assert.ok(createHero(s, { name: '  Капитошка  ', role: 'scout', skin: 2, mode: 0 }))
  assert.equal(s.hero.name, 'Капитошка')
  assert.equal(personal(s, 'Второй Пип'), 'Второй Капитошка')
  assert.equal(createHero(s, { name: 'Новый' }), false)
  assert.ok(valid(s))
  const { hero, ...rest } = s
  assert.deepEqual(rest, original)
  assert.ok(hero.places.includes('tower'))
  assert.ok(history(s).some((p) => p.text.includes('Капитошка')))
  assert.equal(cleanName('  '), 'Пип')
  assert.equal(cleanName('АБВГДЕЁЖЗИЙКЛМНО'), 'АБВГДЕЁЖЗИЙК')
  assert.ok(!/[<>"&]/u.test(cleanName('<b>Филя</b>')))
  for (const bad of [
    { name: '<b>Пип</b>' },
    { name: '  ' },
    { role: '__proto__' },
    { role: [] },
    { skin: 5 },
    { places: ['bogus'] },
    { routes: ['gate'] },
    { mode: 3 },
    { lead: -1 },
    { mark: 'invalid' },
  ])
    assert.equal(valid({ ...s, hero: { ...hero, ...bad } }), false)
})
test('All 36 combinations of class, appearance and difficulty survive export and import', () => {
  for (const role of Object.keys(roles))
    for (const skin of [0, 1, 2, 3])
      for (const mode of [0, 1, 2]) {
        const s = fresh()
        assert.ok(createHero(s, { name: 'Мята', role, skin, mode }))
        const copy = JSON.parse(JSON.stringify(s))
        assert.ok(valid(copy))
        assert.deepEqual(copy.hero, s.hero)
        assert.equal(history(copy).length, 1)
        assert.equal(history(copy)[0].text, roles[role].clue)
      }
})
test('The two pie markings change the journal and the archive replay without granting rewards', () => {
  for (const mark of ['name', 'sun']) {
    const { s } = game('maker')
    assert.equal(markPie(s, mark), false)
    s.step = 1
    assert.ok(markPie(s, mark))
    assert.equal(markPie(s, 'sun'), false)
    assert.equal(history(s)[1].title, mark === 'name' ? 'Две подписи' : 'Седьмой лучик')
    s.zone = 'home'
    s.step = 3
    s.kills = 2
    const before = structuredClone(s)
    const lines = victoryScene(s, 1)
    assert.deepEqual(lines[2], archiveMemory(s))
    assert.equal(lines[2][0], mark === 'sun' ? 'Капля' : 'Пип')
    assert.deepEqual(history(s).at(-1).lines, lines)
    assert.deepEqual(s, before)
  }
})
test('Scout rebounds once, maker mines faster and singer searches further', () => {
  const scout = game('scout'),
    maker = game('maker'),
    singer = game('singer')
  for (const g of [scout, maker, singer]) {
    g.hop()
    tick(g, 9)
    g.hop()
    tick(g, 9)
    const jump = g.jump
    g.hop()
    assert.equal(g.jump, jump)
    tick(g, 28)
    if (g === scout) assert.ok(g.p.y < 8.2)
    else assert.ok(g.p.y > 9.9)
    g.go('quarry')
    const ore = g.objs.find((o) => o.type === 'copper')
    g.p.x = ore.x
    g.p.y = ore.y
    g.interact(ore)
    tick(g, 77)
    assert.equal(g.s.items.copper || 0, g === maker ? 3 : 0)
    g.p.x = 15
    g.p.y = 6
    g.croak()
    assert.equal(g.objs.find((o) => o.x === 19).hidden, g !== singer)
    assert.equal(g.echo.left, g === singer ? 8 : 6)
  }
})
test('Travel works in both directions. The maker bridge survives a reload', () => {
  for (const role of Object.keys(roles)) {
    const g = game(role)
    for (const [zone, route] of Object.entries(routes)) {
      if (g.s.zone === 'glade') g.go('festival')
      g.go(zone)
      for (const dir of [0, 1]) {
        const from = g.objs.find((o) => o.type === 'shortcut' + dir)
        g.towards(from)
        tick(g, 270)
        assert.equal(g.crossing, null)
        assert.deepEqual([g.p.x, g.p.y], route[1 - dir])
      }
      const restored = new Game(structuredClone(g.s), mock)
      assert.equal(
        restored.objs.find((o) => o.type === 'shortcut0').name,
        role === 'maker' ? 'Настил' : roles[role].trail,
      )
    }
    assert.equal(g.s.hero.routes.length, 2)
  }
})
test('Difficulty changes damage, healing, warning time and waves without altering arena rules', () => {
  for (const n of [0, 1, 2]) {
    const g = game('maker', n),
      s = g.s
    s.items.wand = 1
    s.hand = 'wand'
    g.damage(8)
    assert.equal(s.hp, hp(s) - [5, 8, 10][n])
    g.go('dungeon', 0, 1)
    assert.equal(s.hp, hp(s) - [0, 8, 10][n])
    g.go('dungeon', 0, 4)
    tick(g, 61)
    assert.equal(g.hazards.length, n === 2 ? 2 : 1)
    assert.equal(Math.min(...g.hazards.map((h) => h.max)), 1.35 * [1.28, 1, 0.84][n])
    g.go('home')
    s.end = 2
    s.kills = 3
    assert.ok(beginRun(s, 1))
    g.go('arena')
    g.damage(8)
    assert.equal(s.hp, hp(s) - 8)
    assert.equal(setMode(s, 0), false)
  }
})
test('A first victory unlocks one discoverable lead that is retained across mode changes', () => {
  for (const n of [0, 1, 2]) {
    const g = game('singer', n),
      s = g.s
    s.items.wand = 1
    s.hand = 'wand'
    g.go('dungeon', 0, 4)
    g.expose(4)
    g.hit(g.boss, 999)
    assert.equal(keepsake(s), leads[n])
    assert.ok(setMode(s, (n + 1) % 3))
    assert.equal(mode(s), (n + 1) % 3)
    assert.equal(keepsake(s), leads[n])
    g.go(leads[n].zone)
    const clue = g.objs.find((o) => o.type === 'keepsake')
    assert.ok(clue)
    g.interact(clue)
    g.interact(clue)
    assert.equal(history(s).at(-1).text, leads[n].story)
    assert.equal(s.gates.filter((k) => k === 'keepsake').length, 1)
    assert.ok(!new Game(s, mock).objs.some((o) => o.type === 'keepsake'))
  }
})
test('Walking past a landmark never flips its anchor. Captions ease out near the player and edges', () => {
  const door = { y: 5 }
  const offset = labelOffset('home', door, -56, true)
  const point = { x: 150, y: 170, width: 320, height: 550, hud: 92, dx: 75, dy: 80, half: 27, shown: true }
  const full = visibility(point)
  const dim = visibility({ ...point, dx: 3, dy: 20 })
  assert.ok(full > dim && dim > 0)
  assert.equal(visibility({ ...point, y: 60 }), 0)
  let prev = 1
  for (let i = 0; i < 80; i++) {
    const next = approach(prev, 0, 1 / 60)
    assert.ok(next < prev && prev - next < 0.25)
    assert.equal(labelOffset('home', door, -56, true), offset)
    prev = next
  }
  assert.ok(prev < 0.001)
})

test('Reading a page or pausing does not replace the recovery snapshot', () => {
  const s = game('scout').s
  const copy = structuredClone(s)
  copy.rev++
  copy.hero.read = 1
  assert.ok(sameProgress(copy, s))
  copy.hero.mode = 2
  assert.equal(sameProgress(copy, s), false)
  copy.hero.mode = 1
  copy.coins += 9
  assert.equal(sameProgress(copy, s), false)
})

test('The mirror keeps class, mode and story choices and accepts unstyled older profiles', () => {
  const s = game('maker', 2).s
  delete s.hero.face
  assert.ok(valid(s))
  const before = structuredClone(s.hero)
  for (let i = 0; i < 4; i++) {
    const face = { head: i, smile: (i + 2) % 4, blush: i, eyes: 3 - i }
    assert.ok(restyle(s, { skin: i, face, role: 'scout', name: 'Кто-то', mode: 1 }))
    assert.deepEqual(s.hero, { ...before, skin: i, face })
    assert.ok(valid(JSON.parse(JSON.stringify(s))))
  }
  assert.ok(!restyle(s, { skin: 3, face: { ...s.hero.face, eyes: 4 } }))
  s.hero.face.head = -1
  assert.ok(!valid(s))
})
test('Phone controls mask the full width of a caption without moving its anchor', () => {
  const map = { left: 216, right: 306, top: 125, bottom: 194 }
  const pad = { left: 12, right: 90, top: 444, bottom: 522 }
  assert.equal(clearance([map, pad], 167, 162, 28, 10), 1)
  assert.equal(clearance([map, pad], 188, 162, 20, 10), 0.5)
  assert.equal(clearance([map, pad], 190, 162, 32, 10), 0)
  assert.equal(clearance([map, pad], 48, 436, 34, 10), 0)
  assert.equal(clearance([map, pad], 48, 320, 34, 10), 1)
})
