import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pins, projection, navigate } from '../minimap.js'
import { Game } from '../game.js'
import { fresh } from '../rules.js'
import { dist } from '../world.js'
import { terrain, onLand } from '../biomes.js'
const ui = { persist() {}, sound() {}, enter() {}, toast() {} }
test('Map conceals undiscovered caches and routes to the specific deposit selected', () => {
  const g = new Game({ ...fresh(), zone: 'quarry' }, ui)
  const hidden = g.objs.find((o) => o.hidden)
  assert.ok(hidden)
  assert.ok(!pins(g).some((v) => v.o === hidden))
  assert.ok(!navigate(g, hidden))
  const second = pins(g, 3).filter((v) => v.o.type === 'copper')[1].o
  assert.ok(navigate(g, second))
  assert.equal(g.goal.object, second)
  assert.equal(g.focus, second)
  g.go('home')
  assert.ok(!navigate(g, second))
})
test('All pins fit the map including both long trails and irregular streets', () => {
  for (const zone of [
    'home',
    'festival',
    'fern',
    'stream',
    'woods',
    'glade',
    'beach',
    'meadow',
    'quarry',
    ...Object.keys(terrain),
  ]) {
    const g = new Game({ ...fresh(), zone: 'home' }, ui)
    if (zone === 'tokyo') {
      Object.assign(g.p, { x: -1, y: 0 })
      g.fly()
    } else if (zone === 'owl' || zone === 'spring') {
      g.go('woods')
      g.go(zone)
    } else if (zone === 'chimes') {
      g.go('honey')
      g.s.gates.push('echoRide')
      g.go(zone)
    } else g.go(zone)
    assert.equal(g.s.zone, zone)
    const project = projection(g.s, 208, 118)
    for (const { o } of pins(g)) {
      const [x, y] = project(o)
      assert.ok(x > 0 && x < 208 && y > 0 && y < 118, zone + ' ' + o.name)
      if (terrain[zone]) assert.ok(dist(o, onLand(g.s, o)) < 1e-6, o.key)
    }
  }
})
