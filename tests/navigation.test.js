import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { footprint, overlaps } from '../navigation.js'
import { dist } from '../world.js'
import { regions } from '../loot.js'
const ui = { sound() {}, toast() {}, persist() {}, enter() {} }
const idle = { x: 0, y: 0 }
test('Touch paths around solid bases from all sides keep every mineral, shop and exit accessible', () => {
  for (const zone of ['home', 'quarry', 'tokyo', 'glade', 'woods', 'beach', ...Object.keys(regions)]) {
    const g = new Game({ ...fresh(), zone, kills: 3, built: { kiln: { x: 8, y: 6, rotation: 0 } } }, ui)
    let interaction
    g.interact = (o) => (interaction = o)
    for (const o of g.objs.filter((o) => !o.hidden)) {
      interaction = null
      g.towards(o)
      for (let i = 0; i < 1800 && g.goal; i++) {
        g.tick(1 / 60, idle)
        assert.ok(!g.objs.some((b) => overlaps(g.p, b)), o.key)
      }
      assert.equal(interaction?.key, o.key, o.key + ' from ' + JSON.stringify(g.p))
      assert.ok(dist(g.p, o) < 1.7)
    }
  }
})
test('A hop and sustained joystick movement stop at the ore, then tap walks around, mining clears the tile', () => {
  const g = new Game({ ...fresh(), zone: 'quarry' }, ui),
    rock = g.objs.find((o) => o.type === 'copper')
  Object.assign(g.p, { x: rock.x - 1.6, y: rock.y, dx: 1, dy: 0 })
  g.hop()
  for (let n = 0; n < 75; n++) g.tick(1 / 60, { x: 1, y: 0 })
  assert.ok(g.p.x <= rock.x - footprint(rock).w)
  const end = { x: rock.x + 3, y: rock.y }
  g.tap(end.x, end.y)
  for (let n = 0; n < 220 && g.goal; n++) g.tick(1 / 60, idle)
  assert.ok(dist(end, g.p) < 0.2)
  g.tap(rock.x, rock.y)
  for (let n = 0; n < 100 && !g.mining; n++) g.tick(1 / 60, idle)
  assert.ok(g.mining)
  assert.ok(Math.abs(g.p.x - rock.x) > 1.3)
  for (let n = 0; n < 250; n++) g.tick(1 / 60, idle)
  assert.ok(g.s.taken.includes(rock.key))
  g.tap(rock.x, rock.y)
  for (let n = 0; n < 50; n++) g.tick(1 / 60, idle)
  assert.ok(dist(rock, g.p) < 0.2)
})
