import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../rules.js'
import { valid } from '../save.js'
import { Game } from '../game.js'
import { canWear } from '../companion.js'
import { createHero } from '../hero.js'
import { hikes, point, progress, constrain, radius, mailCount, extent, isHike } from '../hikes.js'
import { objective, dist } from '../world.js'
import { cameraFrame } from '../trails.js'
const ui = {
  persist(s) {
    assert.ok(valid(s))
  },
  sound() {},
  toast() {},
  enter() {},
  dialog() {},
}
function walk(g, key) {
  const o = g.objs.find((o) => o.type === key)
  assert.ok(o, key)
  g.towards(o)
  for (let i = 0; i < 1550 && g.goal; i++) {
    g.tick(1 / 60, { x: 0, y: 0 })
    if (isHike(g.s)) assert.ok(dist(g.p, constrain(g.s, g.p)) < 1e-6)
  }
  assert.equal(g.goal, null, key + ' must be reachable')
}
test('Both long routes bend, open into clearings and keep the camera inside the landscape', () => {
  for (const [zone, h] of Object.entries(hikes)) {
    const s = { zone }
    const [x, y, w, height] = extent(s)
    for (let u = 0; u <= h.length; u += 0.25) {
      const middle = point(s, u)
      for (const dir of [-1, 1]) {
        const edge = constrain(s, point(s, u, dir * 30))
        assert.ok(Math.abs(dist(edge, middle) - radius(s, u)) < 1e-7)
        const camera = cameraFrame(s, 648, 528, edge.x, edge.y)
        assert.ok(camera.x <= -x && camera.y <= -y && camera.x + w + x >= 648 && camera.y + height + y >= 528)
      }
    }
    assert.ok(radius(s, 12) < radius(s, h.stops[0][0]))
    const g = new Game({ ...fresh(), zone, shoreFrom: 'festival' }, ui)
    g.tap(-1000, -1000)
    assert.ok(dist(g.goal, constrain(s, g.goal)) < 1e-6)
    for (let i = 0; i < 300; i++) g.tick(1 / 60, zone === 'fern' ? { x: 1, y: 0 } : { x: 0, y: -1 })
    assert.ok(progress(s, g.p) > 33)
    walk(g, 'trailWest')
    assert.equal(g.s.zone, h.from)
  }
})
test('Follow a winding road, reload at a clearing, deliver each mailbag once and earn the cap', () => {
  const s = fresh()
  createHero(s)
  let g = new Game(s, ui)
  for (const [zone, h] of Object.entries(hikes)) {
    g.go(h.from)
    walk(g, 'hike')
    assert.equal(g.s.zone, zone)
    assert.ok(g.s.hero.places.includes(zone))
    for (const o of g.objs) assert.ok(dist(o, constrain(g.s, o)) < 1e-6, o.type)
    for (const i of [0, 1, 2]) {
      const key = 'letter' + i
      assert.equal(objective(g)[1].type, key)
      walk(g, key)
      g = new Game(structuredClone(g.s), ui)
      assert.equal(progress(g.s, g.p), h.stops[i][0])
    }
    const n = g.s.coins
    walk(g, 'snail')
    walk(g, 'snail')
    assert.equal(g.s.coins, n + 12)
    assert.equal(canWear(g.s, 'mailCap'), zone === 'stream')
    walk(g, 'trailEast')
    assert.equal(g.s.zone, h.to)
    assert.equal(g.s.shoreFrom, 'festival')
  }
  assert.equal(mailCount(g.s), 2)
  g.s.hat = 'mailCap'
  assert.ok(valid(g.s))
})
