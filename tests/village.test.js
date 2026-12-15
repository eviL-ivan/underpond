import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh, offers, trade, count, resale, canFish } from '../rules.js'
import { valid } from '../save.js'
import { objects } from '../world.js'
import { canWear } from '../companion.js'
import { fishTypes } from '../content.js'
import {
  newVillage,
  townKeys,
  build,
  move,
  tier,
  decorate,
  display,
  shelfPrice,
  removeItem,
  nextDay,
  cashOut,
  cook,
  host,
  buySecret,
  secretGoods,
  service,
  finishParty,
} from '../village.js'
const mock = { persist() {}, enter() {}, sound() {} }
const town = () => ({
  ...fresh(),
  zone: 'meadow',
  villageFrom: 'home',
  village: newVillage(),
  coins: 300,
  items: { reed: 25, cBar: 10, stone: 35 },
})
const find = (s, id) => objects(s).find((o) => o.type === id)
test('Both origins and plot growth survive reloading without skipping the festival', () => {
  for (const zone of ['festival', 'home']) {
    const s = { ...fresh(), zone }
    assert.ok(valid(s))
    const g = new Game(s, mock)
    g.interact(find(s, 'meadow'))
    assert.equal(s.zone, 'meadow')
    assert.equal(s.villageFrom, zone)
    assert.equal(build(s, 'bog', 0), false)
    assert.equal(s.coins, 10)
    s.items.reed = 2
    assert.ok(build(s, 'bog', 0))
    assert.equal(s.coins, 4)
    assert.ok(valid(s))
    const saved = structuredClone(s)
    new Game(saved, mock).interact(find(saved, 'back'))
    assert.equal(saved.zone, zone)
    assert.equal(saved.villageFrom, undefined)
    assert.ok(valid(saved))
  }
})
test('Land expands twice, then all six buildings can swap positions for free', () => {
  const s = town(),
    v = s.village
  assert.ok(build(s, 'tavern', 0))
  assert.equal(build(s, 'boutique', 0), false)
  assert.equal(build(s, 'bog', 2), false)
  assert.ok(build(s, 'land'))
  assert.equal(build(s, 'land'), false)
  assert.ok(service(s, 'mint'))
  assert.ok(service(s, 'mint'))
  assert.ok(build(s, 'land'))
  assert.equal(build(s, 'land'), false)
  for (let i = 1; i < townKeys.length; i++) assert.ok(build(s, townKeys[i], i))
  const coins = s.coins
  assert.equal(move(v, 'bog', 6), false)
  assert.ok(move(v, 'tavern', 2))
  assert.equal(v.houses.bog.plot, 0)
  assert.equal(v.houses.tavern.plot, 2)
  assert.equal(s.coins, coins)
  assert.equal(build(s, 'garden'), false)
  assert.ok(valid(s))
  v.houses.tavern.plot = 0
  assert.equal(valid(s), false)
})
test('Display, remove, decorate and collect once, including a trip to the quarry', () => {
  const s = town(),
    v = s.village
  s.items.loach = 2
  assert.equal(display(s, 'loach'), false)
  assert.ok(build(s, 'boutique', 0))
  assert.ok(display(s, 'loach'))
  assert.equal(display(s, 'loach'), false)
  assert.ok(removeItem(s, 0))
  assert.equal(removeItem(s, 0), false)
  assert.equal(s.items.loach, 2)
  assert.ok(display(s, 'loach'))
  const plain = shelfPrice(v, 'loach')
  assert.ok(plain > resale.loach)
  assert.ok(decorate(s, 0))
  const paid = s.coins,
    pretty = shelfPrice(v, 'loach')
  assert.ok(pretty > plain)
  assert.equal(decorate(s, 1), false)
  assert.ok(decorate(s, 0))
  assert.equal(shelfPrice(v, 'loach'), plain)
  assert.ok(decorate(s, 0))
  assert.equal(s.coins, paid)
  const g = new Game(s, mock)
  g.go('home')
  g.go('quarry')
  g.go('home')
  assert.equal(v.day, 2)
  assert.equal(v.till, pretty)
  assert.equal(s.items.loach, 1)
  g.go('meadow')
  assert.ok(cashOut(s))
  assert.equal(cashOut(s), false)
  assert.equal(s.coins, paid + pretty)
  assert.ok(valid(s))
})
test('A fully upgraded window cannot sell purchased resources for a profit', () => {
  const s = town(),
    v = s.village
  v.gold = 6
  assert.ok(build(s, 'boutique', 0))
  for (let i = 0; i < 3; i++) {
    if (i) assert.ok(build(s, 'boutique'))
    assert.ok(decorate(s, i))
  }
  assert.equal(tier(v, 'boutique'), 3)
  assert.equal(build(s, 'boutique'), false)
  for (const shop of ['tad', 'smith']) {
    for (const [id, [price, n]] of Object.entries(offers(s, shop))) {
      if (resale[id]) assert.ok(shelfPrice(v, id) * n < price)
    }
  }
  for (const [, , id, cost] of secretGoods) if (resale[id]) assert.ok(shelfPrice(v, id) < cost.coins)
  for (const id of Object.keys(resale)) assert.ok(shelfPrice(v, id) > resale[id])
  assert.ok(valid(s))
  const shop = { ...fresh(), zone: 'home', coins: 90, kills: 1 }
  const original = structuredClone(shop)
  for (const id of ['__proto__', 'toString', 'moon', 'koi', 'bad'])
    assert.equal(trade(shop, 'smith', id, 1, true), false)
  for (const qty of [-1, 0, 1.3, 100]) assert.equal(trade(shop, 'tad', 'reed', qty, true), false)
  assert.deepEqual(shop, original)
  assert.ok(trade(shop, 'smith', 'iron', 3, true))
  assert.ok(trade(shop, 'smith', 'iron', 3, false))
  assert.equal(shop.coins, 75)
})
test('Prepare all species, match the request, keep leftover dishes and never serve the same room twice', () => {
  const s = town(),
    v = s.village
  assert.ok(build(s, 'tavern', 0))
  assert.equal(cook(s, 1, 'moon'), false)
  s.items.berry = 10
  for (const fish of fishTypes) {
    s.items[fish] = 1
    assert.ok(cook(s, 0, fish))
    assert.equal(count(s, fish), 0)
    assert.ok(host(s, 0, 0))
    assert.equal(host(s, 0, 0), false)
    nextDay(s)
  }
  assert.equal(v.orders, 7)
  assert.equal(v.gold, 3)
  assert.ok(build(s, 'tavern'))
  s.items.koi = 2
  assert.ok(cook(s, 1, 'koi'))
  assert.ok(cook(s, 2))
  assert.equal(v.meals.length, 2)
  assert.ok(host(s, 0, 0).match)
  assert.ok(host(s, 1, 0).match)
  assert.ok(build(s, 'tavern'))
  assert.ok(cook(s, 0, 'koi'))
  nextDay(s)
  assert.equal(v.meals.length, 1)
  assert.equal(v.served.length, 0)
  assert.equal(host(s, 0, 0).match, false)
  assert.ok(valid(s))
})
test('Caravans follow a six-day cycle and respect the rod and archive unlocks', () => {
  const s = town()
  s.village.gold = 5
  assert.equal(find(s, 'wagon'), undefined)
  assert.equal(buySecret(s, 0), false)
  nextDay(s)
  assert.equal(find(s, 'wagon').name, 'Слива')
  assert.ok(buySecret(s, 0))
  assert.equal(buySecret(s, 0), false)
  assert.equal(buySecret(s, 1), false)
  assert.equal(canFish(s), false)
  s.gates.push('angler')
  assert.ok(buySecret(s, 1))
  assert.ok(canWear(s, 'beret'))
  for (let i = 0; i < 3; i++) nextDay(s)
  assert.equal(find(s, 'wagon').name, 'Звездочёт')
  assert.ok(buySecret(s, 2))
  assert.equal(buySecret(s, 3), false)
  s.kills = 2
  assert.ok(buySecret(s, 3))
  assert.equal(s.village.gold, 0)
  assert.ok(canWear(s, 'dusk'))
  nextDay(s)
  assert.equal(buySecret(s, 3), false)
  assert.ok(valid(s))
})
test('An encore never duplicates gold or the party hat. Sleeping cannot farm extra berries', () => {
  const s = town()
  assert.ok(build(s, 'bog', 0))
  assert.ok(build(s, 'garden', 1))
  assert.equal(finishParty(s, 5), false)
  assert.ok(finishParty(s, 6))
  assert.equal(finishParty(s, 8), false)
  assert.equal(finishParty(s, 9), false)
  assert.equal(s.village.gold, 1)
  assert.equal(s.village.best, 8)
  assert.ok(canWear(s, 'partyHat'))
  assert.ok(service(s, 'garden'))
  nextDay(s)
  assert.equal(service(s, 'garden'), false)
  nextDay(s, true)
  assert.ok(service(s, 'garden'))
  assert.equal(s.items.berry, 6)
  assert.ok(valid(s))
})
test('Bakery and observatory obey inventory limits and cooldowns', () => {
  const s = town()
  assert.ok(build(s, 'bakery', 0))
  assert.ok(build(s, 'observatory', 1))
  s.items.berry = 4
  for (let i = 0; i < 3; i++) assert.ok(service(s, 'bun'))
  assert.equal(service(s, 'bun'), false)
  assert.equal(s.items.berry, 1)
  assert.equal(service(s, 'observatory'), false)
  s.guild = {
    chapter: 1,
    rep: 1,
    voyages: 0,
    visited: [],
    ending: '',
    spots: { home: { used: 2, until: Date.now() + 60000 } },
  }
  assert.ok(service(s, 'observatory'))
  assert.deepEqual(s.guild.spots, {})
  s.guild.spots.home = { used: 2, until: Date.now() + 60000 }
  assert.equal(service(s, 'observatory'), false)
  assert.ok(valid(s))
})
test('Reject damaged town data and unavailable plot numbers', () => {
  for (const bad of [
    { houses: { bog: { plot: 2, level: 1 } } },
    { decor: [0] },
    { shelf: ['moon'] },
    { gold: -1 },
    { day: 0 },
    { stored: [3] },
    { meals: [{ id: 1, fish: 'stone' }] },
  ]) {
    const s = town()
    Object.assign(s.village, bad)
    assert.equal(valid(s), false)
  }
})

test('The original shore gains walkable boardwalks with persistent, replenishable supplies', () => {
  const s = town()
  s.village.gold = 2
  const g = new Game(s, mock)
  g.go('home')
  const walk = (x) => {
    if (x) g.p.y = 6 // Walk along the bank, north of the exit.
    for (let i = 0; i < 500; i++) g.tick(1 / 60, { x, y: 0, fire: false })
  }
  walk(-1)
  assert.equal(g.p.x, -8)
  g.go('meadow')
  build(s, 'land')
  g.go('home')
  walk(-1)
  assert.equal(g.p.x, -11)
  const west = g.objs.find((o) => o.type === 'reed' && o.x < 2)
  const reeds = s.items.reed
  g.towards(west)
  walk(0)
  assert.equal(s.items.reed, reeds + 2)
  assert.equal(
    objects(s).some((o) => o.key === west.key),
    false,
  )
  walk(1)
  assert.equal(g.p.x, 32)
  g.go('meadow')
  build(s, 'land')
  g.go('home')
  walk(1)
  assert.equal(g.p.x, 35)
  assert.ok(g.objs.some((o) => o.x > 22 && o.type === 'stone'))
  g.go('quarry')
  walk(1)
  assert.equal(g.p.x, 22)
  g.go('home')
  assert.ok(g.objs.some((o) => o.key === west.key))
  assert.ok(valid(s))
})
