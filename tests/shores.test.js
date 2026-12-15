import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh, canFish, craft, trade } from '../rules.js'
import { objective } from '../world.js'
import { castLine, land } from '../fishing.js'
import { bond, hearts, canWear, sing, newSong } from '../companion.js'
import { valid } from '../save.js'

const ui = {
  sound() {},
  dialog() {},
  visit() {},
  toast() {},
  enter() {},
  persist(s) {
    assert.ok(valid(s))
  },
}
function restore(s) {
  const data = JSON.parse(JSON.stringify(s))
  assert.ok(valid(data))
  return new Game(data, ui)
}
function visitGoal(g, expected) {
  const [, obj] = objective(g)
  assert.equal(obj?.type, expected)
  Object.assign(g.p, { x: obj.x, y: obj.y })
  g.interact(obj)
}

test('Both origins survive detours and reloads. Only the returned float unlocks a new rod', () => {
  for (const origin of ['festival', 'home']) {
    let g = restore({ ...fresh(), zone: origin, step: origin === 'festival' ? 2 : 3 })
    g.go('glade')
    const bad = { ...g.s, shoreFrom: 'dungeon' }
    assert.equal(valid(bad), false)
    visitGoal(g, 'angler')
    g.croak()
    assert.ok(!g.s.gates.includes('ripple'))
    g = restore(g.s)
    visitGoal(g, 'rushes')
    visitGoal(g, 'float')
    g.go('beach')
    g = restore(g.s)
    g.interact(g.objs.find((o) => o.type === 'back'))
    assert.equal(g.s.zone, origin)
    assert.equal(canFish(g.s), false)
    g.go('glade')
    visitGoal(g, 'angler')
    assert.ok(canFish(g.s))
    assert.equal(g.s.xp, 15)
    g.interact(g.objs.find((o) => o.type === 'angler'))
    assert.equal(g.s.xp, 15)
    assert.equal(objective(g)[1].type, 'fishing')
    assert.ok(canFish(restore(g.s).s))
  }
})
test('Legacy anglers keep fishing access and fresh saves cannot bypass the quest with crafting', () => {
  const s = fresh()
  s.zone = 'home'
  s.built.kiln = { x: 8, y: 6, rotation: 0 }
  s.items = { reed: 2, cBar: 1 }
  assert.equal(craft(s, 'rod'), false)
  assert.ok(canFish({ ...s, items: { rod: 1 } }))
  s.catchbook = { gudgeon: { best: 123, total: 1 } }
  assert.ok(canFish(s))
  assert.ok(craft(s, 'rod'))
  assert.ok(valid(s))
})
test('The two local species are exclusive to their own waters and usable in town', () => {
  const s = fresh()
  s.catchbook = { gudgeon: { best: 123, total: 1 } }
  for (const [zone, id] of [
    ['glade', 'lantern'],
    ['beach', 'seahorse'],
    ['home', 'gudgeon'],
  ]) {
    const f = castLine({ ...s, zone }, () => 0.8)
    assert.equal(f.id, id)
    f.phase = 'catch'
    assert.ok(land(s, f))
    assert.ok(valid(s))
  }
  s.zone = 'home'
  assert.equal(trade(s, 'tad', 'lantern', 1, false), true)
  assert.equal(trade(s, 'tad', 'seahorse', 1, false), true)
  assert.equal(s.coins, 45)
})
test('Stars persist individually and the beach crown and coins are awarded once', () => {
  let g = restore(fresh())
  g.go('beach')
  visitGoal(g, 'crab')
  for (const k of ['starA', 'starB', 'starC']) {
    visitGoal(g, k)
    g = restore(g.s)
    assert.ok(!g.objs.some((o) => o.type === k))
  }
  assert.ok(!canWear(g.s, 'pearl'))
  visitGoal(g, 'crab')
  assert.ok(canWear(g.s, 'pearl'))
  g.interact(g.objs.find((o) => o.type === 'crab'))
  assert.equal(g.s.coins, 28)
  assert.ok(!canFish(g.s))
  g.s.hat = 'pearl'
  assert.ok(valid(g.s))
})
test('Friendship costs, outfits, ore bonus and the one-time experience award survive saving', () => {
  const s = fresh()
  assert.equal(hearts(s), 0)
  assert.ok(!valid({ ...s, bead: { follow: true } }))
  assert.ok(!valid({ ...s, hat: 'wizard' }))
  assert.ok(bond(s, 'invite'))
  assert.ok(!bond(s, 'snack'))
  assert.ok(!bond(s, 'nest'))
  s.items = { berry: 2, reed: 3, stone: 1 }
  assert.ok(bond(s, 'snack'))
  assert.ok(!bond(s, 'snack'))
  s.zone = 'home'
  assert.ok(!bond(s, 'nest'))
  s.built.kiln = { x: 8, y: 6, rotation: 0 }
  assert.ok(bond(s, 'nest'))
  assert.deepEqual(s.items, { berry: 1, reed: 1, stone: 0 })
  assert.ok(!canWear(s, 'wreath'))
  assert.ok(bond(s, 'song'))
  assert.equal(hearts(s), 4)
  assert.ok(!bond(s, 'song'))
  assert.equal(s.level, 2)
  assert.equal(s.xp, 5)
  s.hat = 'wreath'
  const g = restore(s)
  assert.ok(g.objs.some((o) => o.type === 'nest'))
  g.go('quarry')
  Object.assign(g.p, { x: 15, y: 6 })
  g.croak()
  assert.ok(!g.objs.find((o) => o.x === 19).hidden)
  assert.ok(bond(g.s, 'follow'))
  const solo = restore(g.s)
  Object.assign(solo.p, { x: 15, y: 6 })
  solo.croak()
  assert.ok(solo.objs.find((o) => o.x === 19).hidden)
})
test('A missed note resets just one phrase. Finishing the tune cannot trigger another win', () => {
  const song = newSong(() => 0)
  for (const len of [3, 4, 5]) {
    assert.equal(song.length, len)
    assert.equal(sing(song, song.notes[0]), 'again')
    assert.equal(sing(song, song.notes[0]), 'miss')
    assert.equal(song.index, 0)
    for (let i = 0; i < len; i++)
      assert.equal(sing(song, song.notes[i]), i < len - 1 ? 'again' : len === 5 ? 'won' : 'next')
  }
  assert.equal(sing(song, 0), 'done')
})
