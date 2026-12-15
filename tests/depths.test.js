import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh, hp } from '../rules.js'
import { valid } from '../save.js'
import { blue, beginRun, chooseGift, rareDrop, expedition, guardian } from '../trials.js'
import { dist, objective } from '../world.js'
const home = (end) => {
  const s = {
    ...fresh(),
    zone: 'home',
    kills: 3,
    step: 3,
    end,
    hand: 'kite',
    wear: 'stars',
    level: 10,
    skills: [3, 3, 3],
    items: { kite: 1, stars: 1 },
  }
  s.hp = hp(s)
  return s
}
const ui = {
  opts: {},
  sound() {},
  toast() {},
  enter() {},
  after() {},
  defeat() {},
  persist(s) {
    assert.ok(valid(s))
  },
}
test('Only finished saves can open a circle. Gifts and ongoing fights survive the journey home', () => {
  const s = home(1)
  assert.equal(objective(new Game(s, ui))[0], 'Восемь зим')
  assert.ok(!beginRun({ ...s, end: -1 }, 0))
  assert.ok(beginRun(s, 2))
  const g = new Game(s, ui)
  g.go('arena')
  assert.ok(expedition(s))
  const boss = guardian(s)
  g.damage(200)
  assert.equal(guardian(s), boss)
  assert.equal(s.depths.cleared, 0)
  g.go('home')
  assert.ok(!chooseGift(s, 1))
  g.go('arena')
  assert.equal(guardian(s), boss)
  assert.ok(!valid({ ...s, depths: { ...s.depths, run: null } }))
})
test('Rare comet is permanent and the twin gets a charged jump', () => {
  const s = home(1),
    g = new Game(s, ui)
  assert.ok(!rareDrop(s, false, () => 0.006))
  assert.ok(rareDrop(s, true, () => 0.059))
  assert.ok(!rareDrop(s, true, () => 0))
  g.hop()
  assert.ok(g.bonus)
  assert.ok(blue(s))
  assert.ok(!blue(home(0)))
  assert.ok(blue({ ...home(2), blue: true }))
})
for (const mode of [0, 1, 2])
  test('Complete all four guardians on mode ' + mode + ' with movement, echo, jump and spells', () => {
    const s = home(1)
    beginRun(s, mode, () => 0.15)
    const g = new Game(s, ui)
    for (let leg = 0; leg < 4; leg++) {
      if (leg) {
        assert.ok(chooseGift(s, 0))
        assert.ok(!chooseGift(s, 1))
      }
      g.go('arena')
      const id = guardian(s)
      let hard = false
      for (let frame = 0; frame < 60 * 90 && g.boss; frame++) {
        const { p, boss: b, objs } = g
        if (b.phase === 2) hard = true
        let target = { x: 12, y: 10 }
        if (!b.open) {
          if (id === 1 && b.stage === 'wave' && b.wait < 0.22 && b.wait > 0) g.hop()
          if (id === 0 || id === 2) {
            const o = objs[b.mark]
            if (id === 0 && g.echo && dist(o, g.echo) < 1.25) target = { x: 12, y: 11 }
            else {
              target = o
              if (dist(p, o) < 1) g.croak()
            }
          }
          if (id === 3) {
            if (!g.echo || dist(g.echo, objs[0]) > 1.3) {
              target = objs[0]
              if (dist(p, target) < 1) g.croak()
            } else target = objs[1]
          }
        }
        if (id !== 1 && g.hazards.some((h) => h.t < 0.15 && dist(p, h) < h.r)) g.hop()
        const d = dist(p, target)
        g.tick(1 / 60, {
          x: d > 0.25 ? (target.x - p.x) / d : 0,
          y: d > 0.25 ? (target.y - p.y) / d : 0,
          fire: !!b.open,
        })
      }
      assert.equal(s.zone, 'home', 'Guardian ' + id + ' • ' + g.bossHint)
      assert.ok(hard)
      assert.equal(s.depths.cleared, leg + 1)
      assert.ok(valid(JSON.parse(JSON.stringify(s))))
    }
    assert.equal(s.depths.run, null)
    assert.equal(s.depths.wins, 1)
    assert.equal(s.depths.best, mode + 1)
  })
