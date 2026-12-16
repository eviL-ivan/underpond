import { stacks, healing, strength, useItem } from '../inventory.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh, craft, guard, collect, award } from '../rules.js'
import { valid } from '../save.js'
import { regions, prospect, toggleCharm, seams, charmPlans } from '../loot.js'
import { onLand } from '../biomes.js'
import { dist } from '../world.js'
const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  sound() {},
  toast() {},
  enter() {},
}
test('Follow every fork and loop to all 24 deposits and deliver each order exactly once', () => {
  const s = {
    ...fresh(),
    zone: 'home',
    kills: 2,
    items: { pick2: 1 },
    built: { kiln: { x: 8, y: 6, rotation: 0 } },
  }
  const g = new Game(s, ui)
  for (const id of Object.keys(regions)) {
    g.go(id)
    assert.equal(prospect(s), false)
    for (const o of [...g.objs].filter((o) => seams[o.type])) {
      g.towards(o)
      for (let i = 0; i < 1900 && (g.goal || g.mining); i++) {
        g.tick(1 / 60, { x: 0, y: 0 })
        assert.ok(dist(onLand(s, g.p), g.p) < 1e-6)
      }
      assert.ok(s.taken.includes(o.key), o.key)
    }
    assert.equal(prospect(s), true)
    award(s, 18)
    assert.equal(prospect(s), false)
  }
  assert.equal(s.items.sunpin, 1)
  assert.equal(s.coins, 58)
  assert.equal(s.known.length, 24)
  assert.deepEqual([s.level, s.xp], [5, 4])
  g.go('home')
  const prev = s.xp
  g.go('terraces')
  collect(
    s,
    g.objs.find((o) => o.type === 'gold'),
  )
  assert.equal(s.xp, prev)
  g.go('home')
  assert.ok(craft(s, 'compass'))
  assert.ok(!craft(s, 'compass'))
})
test('Recipes, tier gates and two distinct owned relics only across reloads', () => {
  const s = { ...fresh(), zone: 'home', built: { kiln: { x: 8, y: 6, rotation: 0 } } }
  assert.match(collect(s, { type: 'titanium', key: 'ice' }), /Нужна/)
  assert.equal(s.taken.length, 0)
  for (const [id, cost, level] of charmPlans) {
    Object.assign(s.items, cost)
    s.kills = 0
    if (level > 0) assert.ok(!craft(s, id))
    s.kills = level
    assert.ok(craft(s, id))
  }
  assert.ok(toggleCharm(s, 'aegis'))
  assert.ok(toggleCharm(s, 'compass'))
  assert.equal(guard(s), 1)
  collect(s, { type: 'gold', key: 'gold' })
  assert.equal(s.items.gold, 3)
  assert.ok(!toggleCharm(s, 'plume'))
  assert.ok(valid(structuredClone(s)))
  for (const charms of [['aegis', 'aegis'], ['pearl'], ['aegis', 'compass', 'plume'], ['constructor']])
    assert.ok(!valid({ ...s, charms }))
  assert.ok(toggleCharm(s, 'aegis'))
  assert.equal(guard(s), 0)
  assert.ok(toggleCharm(s, 'plume'))
})

test('The backpack uses its displayed power and healing. Full health never consumes a meal.', () => {
  const s = {
    ...fresh(),
    hand: 'kite',
    items: { berry: 2, kite: 1, bun: 2, ramen: 1, pearl: 1, ember: 1, signet: 1, coat: 1, reed: 0 },
  }
  assert.equal(stacks(s, 2).length, 3)
  assert.ok(!stacks(s).includes('reed'))
  assert.ok(!useItem(s, 'ramen'))
  assert.ok(useItem(s, 'signet'))
  assert.equal(strength(s), 9)
  assert.ok(useItem(s, 'ember'))
  assert.ok(!useItem(s, 'pearl'))
  assert.ok(useItem(s, 'coat'))
  s.hp = 2
  assert.equal(healing(s, 'ramen'), 22)
  assert.ok(useItem(s, 'ramen'))
  assert.equal(s.hp, 24)
  assert.ok(!useItem(s, 'ramen'))
  assert.ok(useItem(s, 'bun'))
  assert.equal(s.hp, 30)
  assert.ok(!useItem(s, 'bun'))
  assert.equal(s.items.bun, 1)
  assert.ok(valid(s))
})
