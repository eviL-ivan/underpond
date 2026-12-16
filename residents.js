import { plan, slide } from './navigation.js'
import { terrain, onLand } from './biomes.js'

// Work stops, carried items and idle times. The final stop is the resident's
// original quest position. This state never goes into the save file.
const routes = {
  festival: {
    granny: [
      [16, 6.6, 'pie'],
      [12.9, 6.1, 'note'],
      [13.8, 9.7, 'pie'],
    ],
    dot: [
      [6.5, 8.5, 'berry'],
      [8.3, 11.4, 'pie'],
      [10.4, 6.2, 'note'],
    ],
  },
  home: {
    tad: [
      [7.8, 13.2, 'berry'],
      [9.5, 11.9, 'letter'],
      [8, 9.3, 'reed'],
    ],
    smith: [
      [21.1, 4.7, 'copper'],
      [25.3, 1.4, 'iBar'],
      [20.3, 5.1, 'letter'],
    ],
    moss: [
      [15.7, 13.9, 'note'],
      [18.5, 14.4, 'berry'],
      [18.9, 10.6, 'note'],
    ],
  },
  glade: {
    angler: [
      [13.4, 13.6, 'rod'],
      [10.7, 14.9, 'rod'],
      [13, 10.8, 'reed'],
    ],
  },
  beach: {
    crab: [
      [7.5, 10.5, 'shell'],
      [8.1, 13.8, 'shell'],
      [12.3, 12.5, 'berry'],
    ],
  },
  woods: {
    keeper: [
      [9, 8, 'note'],
      [8.3, 11.9, 'berry'],
    ],
    shurik: [
      [18.4, 14.3, 'berry'],
      [15.5, 12.3, 'reed'],
    ],
  },
  reeds: {
    keeper: [
      [9.5, 8.6, 'reed'],
      [11, 11.4, 'berry'],
    ],
  },
  honey: {
    keeper: [
      [9, 6.7, 'berry'],
      [13.9, 9, 'bun'],
    ],
  },
  tokyo: {
    pilot: [
      [2, 13, 'letter'],
      [2, 15.8, 'plane'],
      [6.1, 14.4, 'letter'],
    ],
  },
}
const wares = {
  ramenBar: 'ramen',
  airport: 'plane',
  tech: 'battery',
  boutiqueSky: 'goggles',
  smithHouse: 'iBar',
  anglerHut: 'rod',
  tavern: 'soup',
  bakery: 'bun',
  grannyHouse: 'pie',
  chart: 'letter',
  studio: 'note',
  letters: 'letter',
  observatory: 'moon',
  tadHouse: 'berry',
  choir: 'note',
}
function start(g, o) {
  let stops = routes[g.s.zone]?.[o.type]
  if (o.type === 'host' && o.kind !== 'bead') {
    const [a, b] = g.objs.slice(1, 3)
    const spot = (p, item) => [p.x + Math.sign(12 - p.x) * 1.58, p.y + 0.3, item]
    stops = [spot(a, wares[g.inside.id] || 'berry'), spot(b, 'note')]
  }
  if (o.type === 'surveyor')
    stops = [
      [11.2, 15.5, 'letter'],
      [13, 14.6, 'stone'],
    ]
  if (!stops) return null
  const seed = Math.abs(Math.floor(o.x * 7 + o.y * 31)) % 13
  return {
    stops: [...stops, [o.x, o.y, stops[0][2]]],
    index: 0,
    seed,
    wait: 0.35 + seed * 0.16,
    dir: 1,
    pace: 1.04 + seed * 0.044,
    step: 0,
  }
}
export function live(g, dt) {
  for (const o of g.objs) {
    if (o.routine === undefined) o.routine = start(g, o)
    const r = o.routine
    if (!r) continue
    r.walk = false
    const near = Math.hypot(g.p.x - o.x, g.p.y - o.y) < 1.9
    if (g.ui.opts?.calm || near || g.goal?.object === o) {
      if (near && Math.abs(g.p.x - o.x) > 0.16) r.dir = Math.sign(g.p.x - o.x)
      continue
    }
    if ((r.wait -= dt) > 0) continue
    if (!r.path) {
      const [x, y, item] = r.stops[r.index]
      const q = plan(g.view, o, { x, y }, g.objs)
      r.path = [...q.path, { x: q.x, y: q.y }]
      r.item = item
    }
    const next = r.path[0],
      dx = next.x - o.x,
      dy = next.y - o.y,
      d = Math.hypot(dx, dy)
    if (d < 0.09) {
      r.path.shift()
      if (!r.path.length) {
        r.index = (r.index + 1) % r.stops.length
        r.wait = 2.2 + ((r.index + r.seed) % 4)
        r.path = null
        if (r.item === 'note' || o.type === 'moss') g.fx('music', o, 1.4)
        else if (r.item === 'rod') g.fx('pulse', o, 0.5, '#c7fcff')
        else g.fx('spark', o, 0.46)
      }
      continue
    }
    const distance = Math.min(dt * r.pace, d),
      x = o.x,
      y = o.y
    const p = { x: x + (dx * distance) / d, y: y + (dy * distance) / d }
    Object.assign(o, terrain[g.view.zone] ? onLand(g.view, p) : p)
    slide(o, { x, y }, g.objs)
    const moved = Math.hypot(o.x - x, o.y - y)
    if (moved < 0.0001) {
      r.path = null
      r.wait = 1
      r.index = (r.index + 1) % r.stops.length
      continue
    }
    r.walk = true
    if (Math.abs(dx) > 0.03) r.dir = Math.sign(dx)
    r.step += moved * 5
  }
}
