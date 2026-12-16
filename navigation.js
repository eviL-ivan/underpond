import { crystals } from './chimes.js'
import { hall, fit } from './arenas.js'
import { onLand, terrain, routeTo } from './biomes.js'
import { dockPoint } from './edges.js'
import { deposits } from './content.js'
import { vertical } from './trails.js'
import { walkBounds } from './village.js'

// Feet collide with the foundation. The upper storey and canopy stay in the depth queue.
const footprints = new Map()
function group(keys, w, back, front) {
  for (const key of keys) footprints.set(key, { w, back, front })
}
const mineable = ['stone', ...deposits, ...crystals.map((v) => v.id)]
group(mineable, 0.74, 0.82, 0.25)
group(['quarry', 'bridge', 'kiln', 'minecart', 'choir', 'ferry', 'nest', 'wagon'], 1.04, 0.94, 0.36)
group(['cottage'], 1.52, 1.52, 0.41)
group(['temple', 'smithHouse'], 1.3, 1.5, 0.4)
group(['post'], 0.59, 0.7, 0.23)
group(
  [
    'tavern',
    'bakery',
    'boutique',
    'garden',
    'observatory',
    'shelter',
    'glasshouse',
    'airport',
    'tech',
    'ramenBar',
    'boutiqueSky',
    'skyTower',
  ],
  1.18,
  1.24,
  0.38,
)
export function footprint(o) {
  return o.hidden ? null : o.base || footprints.get(o.type)
}
export function overlaps(p, o, margin = 0) {
  const box = footprint(o)
  return (
    box &&
    Math.abs(p.x - o.x) < box.w + margin &&
    p.y > o.y - box.back - margin &&
    p.y < o.y + box.front + margin
  )
}
export function slide(p, from, objects) {
  // Permit escape if a new kiln is placed, or a secret vein appears, underfoot.
  const hits = (q) => objects.some((o) => overlaps(q, o) && !overlaps(from, o))
  if (!hits(p)) return
  const to = { x: p.x, y: p.y }
  p.y = from.y
  if (p.x !== from.x && !hits(p)) return
  p.x = from.x
  p.y = to.y
  if (hits(p)) p.y = from.y
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function clear(a, b, walls) {
  // Clip the line segment to each footprint on both axes.
  for (const o of walls) {
    if (overlaps(a, o)) continue
    const { w, back, front } = footprint(o)
    const dx = b.x - a.x || 1e-10,
      dy = b.y - a.y || 1e-10
    const x = (o.x - a.x - w) / dx,
      X = (o.x - a.x + w) / dx
    const y = (o.y - a.y - back) / dy,
      Y = (o.y - a.y + front) / dy
    if (Math.max(0, Math.min(x, X), Math.min(y, Y)) < Math.min(1, Math.max(x, X), Math.max(y, Y)))
      return false
  }
  return true
}
function onMap(s, p) {
  if (hall(s)) return dist(fit(hall(s), p), p) < 0.001
  if (terrain[s.zone]) return dist(onLand(s, p), p) < 0.001
  const [l, r] = walkBounds(s),
    [t, b] = vertical(s)
  return p.x >= l && p.x <= r && p.y >= t && (p.y <= b || dockPoint(s, p)?.y === p.y)
}
// Keep the hand-authored mine routes. Find visible corners only if a stretch is obstructed.
function detour(s, a, b, walls) {
  if (clear(a, b, walls)) return []
  const pending = new Set([a, b]),
    cost = new Map([[a, 0]]),
    prev = new Map()
  for (const o of walls) {
    const { w, back, front } = footprint(o)
    for (const dx of [-w - 0.21, w + 0.21])
      for (const dy of [-back - 0.21, front + 0.21]) {
        const v = { x: o.x + dx, y: o.y + dy }
        if (onMap(s, v) && !walls.some((m) => overlaps(v, m, 0.04))) pending.add(v)
      }
  }
  while (pending.size) {
    let u,
      best = Infinity
    for (const v of pending) {
      const score = cost.get(v) + dist(v, b)
      if (score < best) {
        best = score
        u = v
      }
    }
    if (!u) break
    if (u === b) {
      const via = []
      while (prev.get(u) !== a) via.unshift((u = prev.get(u)))
      return via
    }
    pending.delete(u)
    for (const v of pending) {
      const d = cost.get(u) + dist(u, v)
      if (d >= (cost.get(v) ?? Infinity) || !clear(u, v, walls)) continue
      if (terrain[s.zone] && !terrain[s.zone].plaza) {
        let ok = true
        for (let i = 1, n = Math.ceil(dist(u, v) * 2); i < n; i++)
          if (!onMap(s, { x: u.x + ((v.x - u.x) * i) / n, y: u.y + ((v.y - u.y) * i) / n })) {
            ok = false
            break
          }
        if (!ok) continue
      }
      cost.set(v, d)
      prev.set(v, u)
    }
  }
  return []
}
export function plan(s, from, target, objects) {
  const walls = objects.filter(footprint)
  const mining = mineable.includes(target.type)
  function approach(v) {
    const o = walls.find((w) => overlaps(v, w))
    if (!o) return { x: v.x, y: v.y }
    const { w, back, front } = footprint(o)
    const pads = [
      { x: o.x, y: o.y + front + 0.28 },
      { x: o.x, y: o.y - back - 0.22 },
      { x: o.x - w - 0.22, y: o.y },
      { x: o.x + w + 0.22, y: o.y },
    ]
    if (mining && target === o) {
      // A side stance keeps the pick, crystal and progress meter separately visible.
      const offset = from.x >= o.x ? 1.49 : -1.49
      pads.unshift({ x: o.x + offset, y: o.y + 0.12 }, { x: o.x - offset, y: o.y + 0.12 })
    }
    return pads.find((p) => onMap(s, p) && !walls.some((m) => overlaps(p, m))) || v
  }
  const dest = approach(hall(s) ? fit(hall(s), target) : terrain[s.zone] ? onLand(s, target) : target)
  const via = terrain[s.zone]
    ? routeTo(s, from, dest)
    : dockPoint(s, from) && from.y > 17 && !dockPoint(s, dest)
      ? [{ x: 12, y: 16.5 }]
      : []
  const path = []
  for (const v of [...via.map(approach), dest]) {
    path.push(...detour(s, path.at(-1) || from, v, walls), v)
  }
  path.pop()
  return {
    x: dest.x,
    y: dest.y,
    object: target.type ? target : null,
    path,
    exact: mining || target.type === 'pad',
  }
}
