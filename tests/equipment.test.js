import { test } from 'node:test'
import assert from 'node:assert/strict'
import { attributes, fitting } from '../loadout.js'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
const equipped = () => ({
  ...fresh(),
  zone: 'home',
  hand: 'wand',
  wear: 'coat',
  items: { coat: 1, wand: 1, chime: 1, stars: 1, signet: 1, aegis: 1, hourglass: 1 },
  charms: ['aegis', 'signet'],
})
test('Switch a full charm slot atomically. No previews mutate health, equipment or inventory', () => {
  const s = equipped(),
    before = structuredClone(s)
  assert.deepEqual(attributes(s), [7, 2, 5.5, 0.6, 6, 2])
  for (const [i, id] of [
    [2, 'signet'],
    [0, 'kite'],
    [0, 'stars'],
    [3, 'wand'],
    [4, 'aegis'],
  ])
    assert.equal(fitting(s, i, id), undefined)
  const next = { ...s, ...fitting(s, 2, 'hourglass'), ...fitting(s, 0, 'chime'), ...fitting(s, 1, 'stars') }
  assert.deepEqual(attributes(next), [10, 3, 2.6, 0.9, 7, 1.5])
  assert.deepEqual(s, before)
  assert.ok(valid(next))
  assert.deepEqual(fitting(next, 2, null), { charms: ['signet'] })
})
test('The sheet reports actual damage, range, cooldowns and echo duration', () => {
  for (const hand of ['wand', 'chime']) {
    const s = equipped()
    s.hand = hand
    s.charms = ['hourglass', 'signet']
    const [damage, , range, delay, echo, voice] = attributes(s)
    const g = new Game(s, { sound() {}, persist() {} })
    const target = { x: g.p.x + range - 0.2, y: g.p.y }
    g.enemies = [target]
    assert.equal(g.target, target)
    let hit
    g.hit = (_e, n) => (hit = n)
    g.cast(target)
    assert.equal(hit, damage)
    assert.equal(g.castcd, delay)
    g.croak()
    assert.equal(g.echo.left, echo)
    assert.equal(g.cd, voice)
    target.x += 0.4
    assert.ok(!g.target)
  }
})
