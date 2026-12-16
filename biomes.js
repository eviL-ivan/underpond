import { regions, isRegion, seams } from './loot.js'
import { labels } from './content.js'
import { plant } from './scenery.js'
// Walkable ribbons define both the terrain artwork and the navigation graph.
// All nodes live in tile coordinates. A branch can rejoin the path at any node.
export const terrain = {
  tokyo: {
    width: 3.3,
    points: [
      [-1, 15],
      [3, 4],
      [14, 0],
      [27, 7],
      [19, 17],
      [4, 15],
      [11, 8],
      [20, 10],
    ],
    links: [
      [0, 1],
      [0, 5],
      [1, 2],
      [1, 6],
      [2, 3],
      [2, 6],
      [3, 7],
      [4, 7],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
    edge: '#ff90dc',
    ground: '#140c40',
  },
  terraces: {
    width: 2.55,
    points: [
      [12, 13.5],
      [12, 18],
      [-4, 18],
      [-4, 10],
      [23, 10],
      [26, 1],
      [2, 1],
      [27, 18],
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [1, 7],
      [0, 3],
      [0, 4],
    ],
    veins: [2, 4, 5, 6, 7, 3],
    ground: '#69432d',
    edge: '#ffba56',
    flora: 2,
  },
  mistfen: {
    width: 2.9,
    points: [
      [12, 13.5],
      [12, 20],
      [5, 8],
      [-4, 4],
      [-6, 14],
      [14, 2],
      [23, 8],
      [30, 1],
      [29, 18],
    ],
    links: [
      [0, 1],
      [0, 2],
      [2, 3],
      [2, 4],
      [2, 5],
      [0, 6],
      [6, 7],
      [6, 8],
    ],
    veins: [3, 4, 5, 7, 8, 6],
    ground: '#10264c',
    edge: '#93eddd',
    flora: 3,
  },
  glacier: {
    width: 3.1,
    points: [
      [12, 13.5],
      [12, 19],
      [4, 12],
      [-4, 19],
      [-5, 3],
      [7, 1],
      [19, 4],
      [30, 0],
      [28, 15],
      [16, 8],
    ],
    links: [
      [0, 1],
      [0, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [6, 9],
      [9, 0],
      [9, 8],
      [8, 1],
    ],
    veins: [4, 7, 8, 3, 6, 5],
    ground: '#356693',
    edge: '#ccffff',
    flora: 4,
  },
  caldera: {
    width: 3,
    points: [
      [12, 13.5],
      [13, 20],
      [2, 17],
      [-4, 8],
      [2, 0],
      [16, -1],
      [27, 3],
      [30, 13],
      [25, 19],
    ],
    links: [
      [0, 1],
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 1],
    ],
    veins: [3, 4, 5, 6, 7, 8],
    ground: '#500f25',
    edge: '#ff852d',
    flora: 4,
  },
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
for (const geo of Object.values(terrain)) {
  geo.nodes = geo.points.map(([x, y]) => ({ x, y }))
  geo.edges = geo.links.map(([i, j]) => [geo.nodes[i], geo.nodes[j]])
}
function nearest(geo, p) {
  let best = Infinity,
    foot,
    ends
  for (const pair of geo.edges) {
    const [a, b] = pair,
      x = b.x - a.x,
      y = b.y - a.y
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y)))
    const q = { x: a.x + x * t, y: a.y + y * t },
      d = distance(p, q)
    if (d < best) {
      best = d
      foot = q
      ends = pair
    }
  }
  return { d: best, foot, ends }
}
export function onLand(s, p) {
  const geo = terrain[s.zone],
    { d, foot } = nearest(geo, p)
  if (d <= geo.width) return { x: p.x, y: p.y }
  return { x: foot.x + ((p.x - foot.x) * geo.width) / d, y: foot.y + ((p.y - foot.y) * geo.width) / d }
}
export function routeTo(s, p, q) {
  const geo = terrain[s.zone],
    start = nearest(geo, p),
    finish = nearest(geo, q)
  if (start.ends === finish.ends) return []
  const cost = new Map(),
    prev = new Map(),
    pending = new Set(geo.nodes)
  for (const a of start.ends) cost.set(a, distance(p, a))
  while (pending.size) {
    const u = [...pending].sort((a, b) => (cost.get(a) ?? Infinity) - (cost.get(b) ?? Infinity))[0]
    pending.delete(u)
    for (const pair of geo.edges)
      if (pair.includes(u)) {
        const v = pair.find((x) => x !== u),
          d = cost.get(u) + distance(u, v)
        if (d < (cost.get(v) ?? Infinity)) {
          cost.set(v, d)
          prev.set(v, u)
        }
      }
  }
  const score = (v) => cost.get(v) + distance(v, q)
  let v = [...finish.ends].sort((a, b) => score(a) - score(b))[0]
  const path = []
  while (v) {
    path.unshift(v)
    v = prev.get(v)
  }
  if (distance(path.at(-1), q) < 0.1) path.pop()
  return path
}
export function regionObjects(s, add) {
  const id = s.zone,
    r = regions[id],
    t = terrain[id]
  const place = (k, i, name) => add(k, ...t.points[i], name)
  place('minecart', 1, 'Рудные тропы')
  place('back', 0, 'На причал')
  // Leave the spawn clear for the surveyor.
  const [x, y] = t.points[0]
  add('surveyor', x - 1.65, y - 1.45, r.npc)
  const minerals = Object.keys(r.want)
  t.veins.forEach((v, i) => place(minerals[i % minerals.length], v))
}
export function regionGoal(s, a, target) {
  const id = s.zone,
    r = regions[id]
  if (s.gates.includes('prospect:' + id)) return target('За новой рудой', 'minecart')
  if (!s.gates.includes('asked:' + id)) return target('Поговори · ' + r.npc, 'surveyor')
  const k = Object.keys(r.want).find((k) => (s.items[k] || 0) < r.want[k])
  if (!k) return target('Вернись · ' + r.npc, 'surveyor')
  if (!a.some((o) => o.type === k)) return target('Вернись за новой сменой', 'back')
  const level = seams[k][1]
  if (level && !s.items['pick' + level] && !s.items.pick2)
    return target('Нужна ' + labels['pick' + level], 'back')
  return target(labels[k] + ' · ' + (s.items[k] || 0) + '/' + r.want[k], k)
}
let layer
export function drawTerrain(c, s, t) {
  const geo = terrain[s.zone]
  if (!isRegion(s)) return
  if (layer?.id !== s.zone) {
    const canvas = document.createElement('canvas')
    canvas.width = 1320
    canvas.height = 1020
    const ctx = canvas.getContext('2d')
    ctx.translate(360, 288)
    ctx.fillStyle = geo.ground + 'b5'
    ctx.fillRect(-360, -288, 1320, 1020)
    const path = new Path2D()
    for (const [a, b] of geo.edges) {
      path.moveTo(a.x * 24, a.y * 24)
      path.lineTo(b.x * 24, b.y * 24)
    }
    ctx.lineCap = 'round'
    function stroke(color, w) {
      ctx.strokeStyle = color
      ctx.lineWidth = w
      ctx.stroke(path)
    }
    stroke(geo.edge + '77', geo.width * 48 + 9)
    ctx.globalCompositeOperation = 'destination-out'
    stroke('#fff', geo.width * 48 + 1)
    ctx.globalCompositeOperation = 'source-over'
    stroke(geo.edge + '22', 39)
    ctx.setLineDash([2, 10])
    stroke('#ffffff88', 2)
    layer = { id: s.zone, canvas }
  }
  c.drawImage(layer.canvas, -360, -288)
  for (let i = 0; i < 38; i++) {
    const x = ((i * 137) % 43) - 9,
      y = ((i * 91) % 31) - 6
    if (nearest(geo, { x, y }).d < geo.width + 1.6) continue
    if (i % 3 === 0) plant(c, geo.flora, x * 24, y * 24, 58 + (i % 4) * 10)
    c.fillStyle = geo.edge + 'a8'
    c.fillRect(x * 24 + Math.sin(t + i) * 4, y * 24 + Math.cos(t + i) * 10, 3, 4)
  }
  if (s.zone === 'caldera') {
    const glow = c.createRadialGradient(276, 148, 5, 276, 148, 111)
    glow.addColorStop(0, '#ffec81')
    glow.addColorStop(0.4, '#ff6c16')
    glow.addColorStop(1, '#ff451200')
    c.fillStyle = glow
    c.fillRect(162, 37, 228, 222)
    for (let i = 0; i < 13; i++) {
      c.strokeStyle = '#ffeca582'
      c.beginPath()
      c.ellipse(
        276 + Math.sin(i * 12) * 63,
        150 + Math.cos(i) * 39,
        3 + ((i + t * 8) % 12),
        4,
        0,
        0,
        Math.PI * 2,
      )
      c.stroke()
    }
  }
}
