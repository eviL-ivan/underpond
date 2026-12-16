import { fit } from './arenas.js'
import { walkmaps, footpath } from './walkmaps.js'
import { porch } from './rooms.js'
import { scenery } from './trails.js'
import { regions, seams } from './loot.js'
import { labels } from './content.js'
import { plant } from './scenery.js'
// Walkable ribbons define both the terrain artwork and the navigation graph.
// All nodes live in tile coordinates. A branch can rejoin the path at any node.
export const terrain = {
  honey: {
    width: 3.18,
    ground: '#234124',
    edge: '#ffca5c',
    flora: 2,
    points: [
      [12, 13.5],
      [12, 20],
      [4, 15],
      [-3, 18],
      [-5, 10],
      [-13, 9],
      [-7, -1],
      [-9, -3],
      [5, 1],
      [12, 10.3],
      [21, 4],
      [33, 1],
      [37, 9],
      [31, 15],
      [23, 18],
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [4, 6],
      [6, 7],
      [6, 8],
      [8, 9],
      [9, 0],
      [9, 10],
      [10, 11],
      [11, 12],
      [12, 13],
      [13, 14],
      [14, 1],
    ],
  },
  reeds: {
    width: 2.55,
    ground: '#045568',
    edge: '#b1f9da',
    flora: 3,
    points: [
      [12, 13.5],
      [12, 20],
      [4, 15],
      [-6, 16],
      [-5, 10],
      [-13, 9],
      [-9, -3],
      [7, -3],
      [12, 10.3],
      [21, 4],
      [28, 4],
      [37, 9],
      [16.2, 15.7],
      [4, 4],
      [28, 15],
      [35, 15],
    ],
    links: [
      [0, 1],
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [4, 6],
      [4, 13],
      [13, 7],
      [7, 9],
      [9, 10],
      [10, 11],
      [8, 13],
      [8, 0],
      [0, 12],
      [12, 14],
      [14, 15],
      [15, 11],
    ],
  },
  tokyo: {
    plaza: [
      [-4, 17],
      [-1, 1],
      [14, -3],
      [30, 3],
      [30, 11],
      [21, 20],
      [6, 20],
    ],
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
// Join each doorstep to its nearest branch, using the same vertices as movement.
for (const [id, anchors] of Object.entries({ honey: [7, 8, 10, 11], reeds: [6, 7, 9, 10] })) {
  const geo = terrain[id]
  porch[id].forEach(([, x, y], i) => {
    geo.links.push([anchors[i], geo.points.length])
    geo.points.push([x, y])
  })
}
for (const geo of Object.values(terrain)) {
  geo.nodes = geo.points.map(([x, y]) => ({ x, y }))
  if (geo.plaza) {
    const corners = geo.plaza.map(([x, y]) => ({ x, y }))
    geo.border = corners.map((p, i) => [p, corners[(i + 1) % corners.length]])
  }
  geo.edges = geo.links.map(([i, j]) => [geo.nodes[i], geo.nodes[j]])
}
Object.assign(terrain, walkmaps)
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
  const geo = terrain[s.zone]
  if (geo.rings) return fit(geo, p)
  if (geo.border) {
    const inside = geo.border.every(([a, b]) => (b.x - a.x) * (p.y - a.y) >= (p.x - a.x) * (b.y - a.y))
    return inside ? { x: p.x, y: p.y } : nearest({ edges: geo.border }, p).foot
  }
  const { d, foot } = nearest(geo, p)
  if (d <= geo.width) return { x: p.x, y: p.y }
  return { x: foot.x + ((p.x - foot.x) * geo.width) / d, y: foot.y + ((p.y - foot.y) * geo.width) / d }
}
export function routeTo(s, p, q) {
  if (walkmaps[s.zone]) return footpath(walkmaps[s.zone], p, q)
  if (terrain[s.zone].plaza) return []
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
export function drawTerrain(c, s, t, bg) {
  const geo = terrain[s.zone]
  if (!geo || geo.rings || s.zone === 'tokyo') return
  const [x0, y0, width, height] = scenery(s)
  if (layer?.id !== s.zone || (!layer.ready && bg.naturalWidth)) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.translate(-x0, -y0)
    ctx.fillStyle = geo.ground + 'b5'
    ctx.fillRect(x0, y0, width, height)
    const village = s.zone === 'honey' || s.zone === 'reeds'
    if (village) {
      const wash = ctx.createRadialGradient(284, 197, 95, 284, 197, 735)
      wash.addColorStop(0, geo.ground + 'ff')
      wash.addColorStop(0.7, geo.ground + 'db')
      wash.addColorStop(1, geo.ground + '00')
      ctx.fillStyle = wash
      ctx.fillRect(x0, y0, width, height)
    }
    let seed = 217
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 5300; i++) {
      ctx.fillStyle = i % 2 ? geo.edge + '24' : geo.ground + '42'
      ctx.fillRect(x0 + rand() * width, y0 + rand() * height, 4 + rand() * 18, 3)
    }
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
    if (village && bg.naturalWidth) {
      // A continuous grass surface under the new paths hides the old crossroads.
      const tile = document.createElement('canvas'),
        texture = tile.getContext('2d')
      tile.width = 304
      tile.height = 204
      for (const i of [0, 1])
        for (const j of [0, 1]) {
          texture.setTransform(i ? -1 : 1, 0, 0, j ? -1 : 1, i * 304, j * 204)
          texture.drawImage(
            bg,
            bg.naturalWidth * 0.3,
            bg.naturalHeight * 0.34,
            bg.naturalWidth * 0.111,
            bg.naturalHeight * 0.073,
            0,
            0,
            152,
            102,
          )
        }
      stroke(ctx.createPattern(tile, 'repeat'), geo.width * 48 + 2)
      if (s.zone === 'honey') stroke('#efb451a9', 36)
    }
    // Vary the shoulders without moving nodes used for navigation.
    for (const [a, b] of geo.edges) {
      const length = distance(a, b) * 24,
        angle = Math.atan2(b.y - a.y, b.x - a.x)
      ctx.save()
      ctx.translate(a.x * 24, a.y * 24)
      ctx.rotate(angle)
      for (let u = 0; u < length; u += 6) {
        const y = 6 * Math.sin(u / 27) * Math.sin((u * Math.PI) / length)
        if (s.zone === 'reeds') {
          ctx.fillStyle = '#422f24be'
          ctx.fillRect(u, -20, 7, 40)
          ctx.fillStyle = u % 12 ? '#dca867' : '#d19157'
          ctx.fillRect(u, -19 + rand() * 2, 5, 37)
          ctx.fillStyle = '#6b472f'
          ctx.fillRect(u + 1, 13, 2, 2)
          ctx.fillRect(u + 1, -14, 2, 2)
        } else {
          ctx.fillStyle = geo.edge + '21'
          ctx.beginPath()
          ctx.ellipse(u, y, 10, 12 + rand() * 10, 0, 0, Math.PI * 2)
          ctx.fill()
          for (let n = 0; n < 5; n++) {
            ctx.fillStyle = n % 2 ? '#ffffff4d' : geo.ground + '55'
            ctx.fillRect(u + rand() * 7, y + rand() * 41 - 20, 1 + rand() * 6, 1 + rand() * 3)
          }
        }
        for (const side of [-1, 1]) {
          const tx = u / 24,
            ty = side * (geo.width + 0.08)
          const d = nearest(geo, {
            x: a.x + tx * Math.cos(angle) - ty * Math.sin(angle),
            y: a.y + tx * Math.sin(angle) + ty * Math.cos(angle),
          }).d
          if (d < geo.width - 0.1) continue
          const v = ty * 24
          ctx.fillStyle = geo.ground + '90'
          ctx.beginPath()
          ctx.ellipse(u, v, 8 + rand() * 6, 3 + rand() * 6, 0, 0, 2 * Math.PI)
          ctx.fill()
          ctx.fillStyle = geo.edge + 'bd'
          ctx.fillRect(u, v - side * 6, rand() * 8 + 2, 2 + rand() * 3)
          if (s.zone === 'honey' || s.zone === 'terraces') {
            ctx.fillStyle = rand() < 0.4 ? '#fff5b9' : '#ffb634'
            ctx.fillRect(u + 2, v + rand() * 7, 4, 4)
          }
        }
      }
      ctx.restore()
    }
    if (village) {
      const blend = ctx.createLinearGradient(0, -242, 0, -153)
      blend.addColorStop(0, '#000')
      blend.addColorStop(1, '#0000')
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = blend
      ctx.fillRect(x0, y0, width, height)
    }
    layer = { id: s.zone, canvas, ready: !!bg.naturalWidth }
  }
  c.drawImage(layer.canvas, x0, y0)
  for (let i = 0; i < 38; i++) {
    const x = ((i * 137) % 43) - 9,
      y = ((i * 91) % 31) - 6
    if (nearest(geo, { x, y }).d < geo.width + 1.6) continue
    if (i % 3 === 0 && !['caldera', 'glacier'].includes(s.zone))
      plant(c, geo.flora, x * 24, y * 24, 58 + (i % 4) * 10)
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
