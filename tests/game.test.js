import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import {
  fresh,
  craft,
  validPlot,
  place,
  trade,
  collect,
  canEnd,
  unlock,
  home,
  award,
  pick,
  hp,
} from '../rules.js'
import { objects, lockExit } from '../world.js'
import { valid } from '../save.js'
const mock = () => ({
  opts: {},
  sound() {},
  toast() {},
  enter() {},
  persist() {},
  victory() {},
  defeat() {},
  dialog() {},
  guide() {},
})
function step(g, seconds, fire = false) {
  for (let j = 0; j < Math.ceil(seconds * 60); j++) g.tick(1 / 60, { x: 0, y: 0, fire })
}
test('An unaffordable craft, cancelled trade or duplicate kit cannot consume anything', () => {
  let s = fresh()
  home(s)
  s.items = { reed: 4, stone: 2 }
  assert.ok(craft(s, 'kiln'))
  let copy = structuredClone(s)
  assert.equal(place(s, 'kiln', 11, 10, 0), false)
  assert.equal(trade(s, 'tad', 'bun', 2, true), false)
  assert.equal(trade(s, 'tad', 'copper', 1, false), false)
  assert.deepEqual(s, copy)
  assert.ok(place(s, 'kiln', 9, 8, 1))
  assert.ok(place(s, 'kiln', 14, 6, 0))
  assert.equal(craft(s, 'kiln'), false)
  assert.equal(s.items.kiln, 0)
})
test('Spending all copper still allows every pick and the final kit without buying ore', () => {
  const s = fresh()
  home(s)
  function mine(zone, d, ore) {
    s.zone = zone
    s.d = d
    s.room = 0
    let nodes = objects(s).filter((o) => o.type === ore && !o.hidden)
    assert.equal(nodes.length, 2)
    for (let node of nodes) {
      collect(s, node)
      assert.equal(collect(s, node), '')
    }
    home(s)
  }
  for (let o of objects(s)) if (['reed', 'stone'].includes(o.type)) collect(s, o)
  assert.ok(craft(s, 'kiln'))
  assert.ok(place(s, 'kiln', 8, 8, 0))
  const make = (...items) => items.forEach((k) => assert.ok(craft(s, k), k))
  mine('quarry', 0, 'copper')
  make('cBar', 'cBar', 'cBar', 'wand', 'coat')
  assert.equal(s.items.cBar, 0)
  assert.ok(unlock(s, 0))
  assert.equal(unlock(s, 0), false)
  mine('quarry', 0, 'copper')
  make('cBar', 'cBar', 'pick1')
  assert.equal(pick(s), 1)
  mine('dungeon', 1, 'iron')
  assert.ok(unlock(s, 1))
  make('iBar', 'iBar', 'pick2')
  assert.equal(pick(s), 2)
  mine('dungeon', 2, 'moon')
  s.plans.push('choir')
  make('mBar', 'mBar', 'choir')
  assert.ok(place(s, 'choir', 16, 6, 0))
  unlock(s, 2)
  assert.equal(canEnd(s, 2), false)
  assert.ok(canEnd(s, 0))
  assert.ok(canEnd(s, 1))
  s.built.post = { x: 18, y: 13 }
  s.built.ferry = { x: 4, y: 13 }
  assert.ok(canEnd(s, 2))
  s.end = 2
  assert.equal(canEnd(s, 0), false)
  assert.equal(s.coins, 85)
})
test('The three puzzles are solvable without skill points and remain solved on reload', () => {
  for (let d = 0; d < 3; d++) {
    const s = fresh(),
      g = new Game(s, mock())
    g.go('dungeon', d, 3)
    assert.ok(lockExit(g))
    g.towards(g.objs.find((o) => o.type === 'pad'))
    step(g, 1.8)
    if (d === 1) g.towards(g.objs.find((o) => o.type === 'clue'))
    if (d === 2) g.towards(g.objs.filter((o) => o.type === 'pad')[1])
    step(g, 4)
    assert.equal(lockExit(g), '')
    assert.equal(lockExit(new Game(JSON.parse(JSON.stringify(s)), mock())), '')
  }
})
test('All bosses can be beaten with starter gear by solving their mechanics', () => {
  for (let d = 0; d < 3; d++) {
    const s = fresh()
    s.kills = d
    s.hand = 'wand'
    s.items.wand = 1
    const g = new Game(s, mock())
    g.go('dungeon', d, 4)
    // Walk to safe casting range after each puzzle. Do not edit HP or boss state.
    function walk(x, y) {
      g.towards({ x, y })
      for (let i = 0; i < 180 && g.goal && g.boss; i++) step(g, 1 / 60)
    }
    for (let turn = 0; turn < 8 && g.boss; turn++) {
      if (d === 0) {
        walk(9, 8)
        g.croak()
        walk(13, 9)
      }
      if (d === 1) {
        for (let j = 0; j < 240 && g.boss.stage !== 'books'; j++) step(g, 1 / 60)
        walk(7 + 5 * g.boss.page, 8)
        g.croak()
        walk(13, 8)
      }
      if (d === 2) {
        for (let j = 0; j < 200 && g.boss.stage !== 'notes'; j++) step(g, 1 / 60)
        g.croak()
        for (let note = 1; note <= 3; note++) {
          while (g.boss.note < note) step(g, 1 / 60)
          walk(g.p.x < 12 ? 14 : 10, 9)
        }
      }
      for (let i = 0; i < 240 && !g.boss?.open && g.boss; i++) step(g, 1 / 60)
      while (g.boss?.open) step(g, 1 / 60, true)
    }
    assert.equal(s.kills, d + 1, 'boss ' + d)
    assert.equal(s.zone, 'home')
  }
})
test('Death retains committed pickups and does not restore cleared enemies', () => {
  const s = fresh()
  s.items.wand = 1
  s.hand = 'wand'
  const g = new Game(s, mock())
  g.go('dungeon', 0, 2)
  g.hit(g.enemies[0], 100)
  g.damage(100)
  assert.equal(g.enemies.length, 3)
  assert.equal(s.hp, hp(s))
  assert.equal(s.coins, 12)
  assert.ok(valid(s))
  assert.equal(valid({ ...s, pin: 'unknown' }), false)
  assert.equal(valid({ ...s, hand: '' }), false)
  assert.equal(valid({ ...s, level: Infinity }), false)
})
