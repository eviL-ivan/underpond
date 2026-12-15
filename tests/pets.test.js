import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../rules.js'
import { Game } from '../game.js'
import { valid } from '../save.js'
import { positionBuddy, bond } from '../companion.js'
import { pets, activePet, findEgg, choosePet, helpInBattle } from '../pets.js'
const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  sound() {},
  enter() {},
  toast() {},
  opts: {},
}
function setup(id, room = 2) {
  const s = fresh()
  bond(s, 'invite')
  s.gates.push('trail:honey', 'trail:reeds', 'trail:woods', 'starEgg')
  s.items.wand = 1
  s.hand = 'wand'
  choosePet(s, id)
  const g = new Game(s, ui)
  g.go('dungeon', 0, room)
  return g
}
test('Only unlocked pets can follow and old axolotl saves still work', () => {
  const s = fresh()
  assert.ok(!choosePet(s, 'duck'))
  assert.ok(!valid({ ...s, pet: 'dragon' }))
  assert.ok(!findEgg(s, false, () => 0.008))
  assert.ok(findEgg(s, true, () => 0.079))
  assert.ok(!findEgg(s, true, () => 0))
  choosePet(s, 'dragon')
  assert.ok(valid(s))
  bond(s, 'invite')
  assert.equal(activePet(s), 'bead')
  assert.equal(s.pet, undefined)
  choosePet(s, 'dragon')
  assert.equal(s.bead.follow, false)
  assert.ok(!valid({ ...s, bead: { ...s.bead, follow: true } }))
  assert.equal(activePet(structuredClone(s)), 'dragon')
  choosePet(s, null)
  assert.ok(!activePet(s))
})
test('Attack pets respect range, cooldown, shield and defeat rewards', () => {
  for (const id of ['duck', 'bee', 'dragon']) {
    const g = setup(id, 4),
      b = g.boss
    Object.assign(g.p, { x: 12, y: 6 })
    helpInBattle(g)
    assert.equal(b.hp, b.max)
    g.expose(4)
    helpInBattle(g)
    helpInBattle(g)
    assert.equal(b.hp, b.max - pets[id].damage)
    const f = setup(id)
    const e = f.enemies[0],
      coins = f.s.coins
    f.p.x = 2
    f.p.y = 17
    helpInBattle(f)
    assert.equal(e.hp, e.max)
    f.p.x = e.x
    f.p.y = e.y
    e.hp = 1
    f.tick(1 / 60, { x: 0, y: 0 })
    assert.ok(!f.enemies.includes(e))
    assert.equal(f.s.coins, coins + 2)
  }
})
test('Defensive companions heal only in battle, block a hit and share cooldown on swap', () => {
  const g = setup('bead')
  g.s.hp = 22
  helpInBattle(g)
  helpInBattle(g)
  assert.equal(g.s.hp, 25)
  choosePet(g.s, 'moth')
  g.buddy = positionBuddy(g)
  g.damage(4)
  assert.equal(g.s.hp, 21)
  g.immune = 0
  g.petWait = 0
  g.damage(4)
  assert.equal(g.s.hp, 21)
  assert.equal(g.petWait, 12)
  g.immune = 0
  g.damage(4)
  assert.equal(g.s.hp, 17)
  g.go('home')
  g.s.hp = 16
  choosePet(g.s, 'bead')
  g.buddy = positionBuddy(g)
  helpInBattle(g)
  assert.equal(g.s.hp, 16)
})
