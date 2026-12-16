import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { objective, dist } from '../world.js'
import { bestDepth } from '../abyss.js'
import { exchange } from '../tokyo.js'
import { toggleCharm } from '../loot.js'
const ui = {
  opts: {},
  sound() {},
  toast() {},
  enter() {},
  persist(s) {
    assert.ok(valid(s))
  },
  defeat() {
    assert.fail('Unanticipated defeat')
  },
}
const create = () =>
  new Game(
    {
      ...fresh(),
      zone: 'home',
      kills: 3,
      level: 8,
      hand: 'kite',
      wear: 'stars',
      items: { kite: 1, stars: 1 },
    },
    ui,
  )
function tick(g, seconds = 1 / 60, fire = false) {
  for (let i = 0; i < Math.round(60 * seconds); i++) g.tick(1 / 60, { x: 0, y: 0, fire })
}
function walk(g, o) {
  g.towards(o)
  for (let i = 0; i < 300 && g.goal; i++) tick(g)
  assert.equal(g.goal, null)
}
function fight(g) {
  let cycles = 0
  while (g.boss && cycles++ < 20) {
    const b = g.boss
    if (b.open) {
      // Move into casting range, always stepping off the projected hazard.
      if (dist(b, g.p) > 5.25) walk(g, { x: 12, y: 8.7 })
      for (let i = 0; i < 360 && g.boss && b.open; i++) tick(g, 1 / 60, true)
    } else if (b.stage === 'echo') {
      walk(g, { x: 12, y: 7.55 })
    } else {
      const o = objective(g)[1]
      walk(g, o)
      if (!b.open && b.stage === 'listen' && b.mark === Number(o.type.at(-1))) {
        tick(g, g.cd + 0.02)
        g.croak()
      }
    }
  }
  assert.equal(g.s.room, 2)
}
test('Only the right refrain summons the King. A shielded king resists damage and rewards one signet', () => {
  const g = create(),
    s = g.s
  g.go('hush')
  assert.equal(s.zone, 'home')
  g.go('chorus')
  walk(
    g,
    g.objs.find((o) => o.type === 'statue2'),
  )
  assert.equal(g.phrase, 0)
  g.go('chorus', 0, 1)
  assert.equal(s.room, 0)
  for (let i = 0; i < 3; i++) {
    tick(g, 2.1)
    walk(g, objective(g)[1])
  }
  assert.ok(s.gates.includes('voices'))
  g.go('chorus', 0, 1)
  g.hit(g.boss, 1000)
  assert.equal(g.boss.hp, g.boss.max)
  fight(g)
  assert.equal(s.items.signet, 1)
  assert.equal(s.coins, 26)
  assert.equal(s.kills, 3)
  assert.ok(valid(s))
  g.go('home')
  g.go('chorus')
  g.go('chorus', 0, 1)
  fight(g)
  assert.equal(s.coins, 26)
})
test('Portal ranks require the previous victory and ending. Actual movement breaks the echo shield on all three.', () => {
  const g = create(),
    s = g.s
  s.gates.push('king', 'voices')
  for (const d of [0, 1, 2, 2, 2]) {
    g.go('chorus', 0, 2)
    if (d === 0) {
      g.go('hush', 1)
      assert.equal(s.zone, 'chorus')
    }
    if (d === 1) {
      g.go('hush', 1)
      assert.equal(s.zone, 'chorus')
      s.end = 2
      g.go('hush', 2)
      assert.equal(s.zone, 'chorus')
    }
    g.go('hush', d)
    assert.equal(g.enemies.length, 3 + d)
    for (const e of [...g.enemies]) g.hit(e, 200)
    assert.equal(g.boss.sprite, 'queen')
    assert.ok(valid(structuredClone(g.s)))
    fight(g)
    assert.equal(s.items.pearl, 1)
    g.go('home')
  }
  assert.equal(bestDepth(s), 3)
  assert.equal(s.coins, 82)
  assert.equal(s.items.shard, 9)
  assert.ok(!exchange(s, 'shroud'))
  walk(g, { x: -1, y: 0 })
  g.fly()
  assert.ok(exchange(s, 'shroud'))
  assert.ok(!exchange(s, 'shroud'))
  assert.equal(s.items.shard, 4)
  assert.ok(valid(s))
})
test('Pearl rescues once, switching slots cannot reset it. Old saves still load.', () => {
  const g = create(),
    s = g.s
  s.items.pearl = 1
  toggleCharm(s, 'pearl')
  g.damage(100)
  assert.equal(s.hp, 8)
  toggleCharm(s, 'pearl')
  toggleCharm(s, 'pearl')
  assert.equal(g.pearlUsed, true)
  assert.ok(valid(fresh()))
  assert.ok(!valid({ ...s, zone: 'hush' }))
  assert.ok(!valid({ ...s, zone: 'chorus', room: 2 }))
})
