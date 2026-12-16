import { plant } from './scenery.js'
import { terrain } from './biomes.js'
import { point } from './hikes.js'

// Actor feet and the base of each object share a world-space depth coordinate.
// The cutaway follows the hero instead of toggling the entire object on contact.
export function cover(player, x, y, w) {
  if (!w || y <= player.y * 24) return 1
  const dx = Math.abs(x - player.x * 24),
    dy = y - player.y * 24
  const overlap = Math.min((w * 0.46 + 15 - dx) / 17, (w * 0.86 + 8 - dy) / 15, dy / 7)
  return 1 - 0.64 * Math.max(0, Math.min(1, overlap))
}
export function depthQueue(c, player) {
  const stack = []
  function add(y, draw, x, w) {
    stack.push({ y, draw, x, w })
  }
  add.flush = () => {
    stack.sort((a, b) => a.y - b.y)
    for (const { x, y, w, draw } of stack) {
      c.save()
      c.globalAlpha = cover(player, x, y, w)
      draw()
      c.restore()
    }
  }
  return add
}
const groves = {
  festival: [
    [0, 2, 9, 119],
    [0, 20, 7, 93],
    [2, 4, 15, 51],
    [0, 24, 15, 122],
    [2, 9, 2, 53],
    [2, 16, 12, 35],
  ],
  home: [
    [1, 2.1, 14, 123],
    [0, 22.7, 7, 135],
    [0, 10, 5, 85],
    [1, 28, 12, 128],
    [4, -4, 9, 73],
    [2, 17, 3.8, 53],
    [2, 6, 16.8, 41],
  ],
  woods: [
    [1, -9, 12, 177],
    [1, 5, 6, 153],
    [0, 18, 8, 186],
    [3, 12, -0.9, 77],
    [3, 7, 11, 54],
    [1, 26, 17, 145],
    [0, 32, 2, 111],
    [3, 19, 17, 83],
    [1, -1, 18, 186],
    [0, 15, 20, 113],
    [4, 2, 3, 69],
  ],
  glade: [
    [1, 4, 8, 149],
    [1, 19, 13, 157],
    [6, 14, 15, 42],
    [5, 4, 16, 69],
    [7, 21, -1, 107],
    [2, 2, 9.5, 55],
    [1, 25, 9, 121],
    [5, 13, -2, 61],
  ],
  honey: [
    [0, 1, 11, 169],
    [0, 11, 5, 142],
    [2, 20, 16, 88],
    [0, 27, 11, 172],
    [2, 2, 16, 69],
    [0, 15, 19, 97],
    [2, 8, 3, 65],
  ],
  reeds: [
    [7, 0, 9, 122],
    [5, 7, 19, 66],
    [6, 17, 9, 71],
    [5, 22, 10, 72],
    [5, 14, 3, 43],
    [6, 7, 13, 46],
    [7, 32, 6, 112],
    [5, 19, 19, 57],
  ],
  orchid: [
    [1, 2, 12, 155],
    [0, 19, 8, 173],
    [1, 26, 14, 175],
    [1, -4, 9, 177],
    [2, 8, 16, 60],
    [2, 14, 17, 43],
    [6, 11, 8, 55],
  ],
  mistfen: [
    [3, 3, 16, 114],
    [3, 12, 7, 90],
    [3, 19, 12, 82],
    [3, 26, 2, 129],
    [3, -4, 10, 96],
    [3, 26, 16, 85],
  ],
  terraces: [
    [0, 1, 14, 122],
    [2, 6, 5, 81],
    [0, 21, 6, 97],
    [2, 24, 15, 51],
    [2, -3, 15, 62],
  ],
  quarry: [
    [4, 5, 5, 57],
    [4, 18, 16, 66],
    [4, 11, 12, 41],
  ],
  nursery: [
    [7, 5, 11, 102],
    [6, 11, 12, 70],
    [5, 19, 8, 77],
  ],
  meadow: [
    [0, 5, 12, 105],
    [2, 15, 11, 39],
    [1, 20, 10, 134],
  ],
}
function cable(c, x, y, width, t, style) {
  const party = style === 'festival' || style === 'home'
  c.save()
  c.translate(x, y)
  for (const end of [0, width]) {
    c.fillStyle = '#322336'
    c.fillRect(end - 3, -6, 6, 46)
    c.fillStyle = party ? '#e0955a' : '#aa6456'
    c.fillRect(end - 2, -4, 2, 43)
    c.fillStyle = '#ffe189'
    c.fillRect(end - 3, -5, 6, 4)
  }
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(width / 2, 36, width, 0)
  c.lineWidth = 2
  c.strokeStyle = '#312632'
  c.stroke()
  for (let i = 1; i < width / 25; i++) {
    const k = (i * 25) / width
    c.save()
    c.translate(i * 25, 72 * k * (1 - k))
    c.rotate(Math.sin(i + t * 2) * 0.12)
    if (party) {
      c.fillStyle = ['#ffe27c', '#ff7163', '#66cfa3', '#f69ecc'][i % 4]
      c.beginPath()
      c.moveTo(-7, 1)
      c.lineTo(7, 1)
      c.lineTo(-1, 15)
      c.fill()
      c.fillStyle = '#fff9cf'
      c.fillRect(-2, 3, 4, 4)
    } else {
      c.fillStyle = '#32253e'
      c.fillRect(-3, -1, 6, 20)
      c.fillStyle = style === 'woods' ? '#ff8b38' : style === 'hush' ? '#999' : '#bf4237'
      c.fillRect(-6, 4, 12, 11)
      c.fillStyle = '#ffe793'
      c.fillRect(-3, 4, 6, 10)
      c.fillStyle = '#fff6b8'
      c.fillRect(-2, 6, 3, 6)
      const glow = c.createRadialGradient(0, 9, 1, 0, 9, 19)
      glow.addColorStop(0, '#ffb44c80')
      glow.addColorStop(1, '#ffbc4600')
      c.fillStyle = glow
      c.fillRect(-19, -11, 38, 39)
    }
    c.restore()
  }
  c.restore()
}
const ropes = {
  festival: [
    [4, 7, 13],
    [15, 11, 7],
  ],
  home: [[5, 3.8, 6]],
  woods: [
    [-2, 5, 7],
    [5, 5, 12],
  ],
  honey: [[18, 3, 9]],
  chorus: [
    [1, 4, 8],
    [15, 4, 8],
  ],
  tokyo: [
    [1, 6, 6],
    [19, 12, 8],
  ],
  hush: [
    [1, 4, 5],
    [17, 4, 6],
  ],
}
function overpass(c, t, p) {
  c.save()
  c.translate(300, 218)
  c.rotate(-0.27)
  c.fillStyle = '#11093162'
  c.fillRect(-412, 12, 827, 28)
  const dy = p.y * 24 - 218 + (p.x * 24 - 300) * 0.277
  c.globalAlpha = 0.34 + 0.66 * Math.min(1, Math.max(0, (Math.abs(dy - 3) - 15) / 40))
  c.fillStyle = '#181539'
  c.fillRect(-435, -18, 870, 24)
  c.fillStyle = '#4b4981'
  c.fillRect(-435, -14, 870, 11)
  c.fillStyle = '#a49ceb'
  c.fillRect(-435, -15, 870, 2)
  for (let x = -430; x < 432; x += 24) {
    c.fillStyle = '#70ebfc'
    c.fillRect(x, -10, 12, 3)
    c.fillStyle = '#211c54'
    c.fillRect(x + 16, -13, 4, 9)
  }
  const offset = ((t * 82) % 1390) - 695
  for (let j = 0; j < 3; j++) {
    const x = offset - j * 84
    if (Math.abs(x) > 490) continue
    c.fillStyle = '#221d48'
    c.fillRect(x, -48, 85, 31)
    c.fillStyle = '#adb0ed'
    c.fillRect(x + 2, -47, 80, 26)
    c.fillStyle = '#fa649f'
    c.fillRect(x + 2, -27, 80, 4)
    for (let i = 0; i < 5; i++) {
      c.fillStyle = '#473070'
      c.fillRect(x + 5 + i * 15, -44, 12, 15)
      c.fillStyle = '#ffe69e'
      c.fillRect(x + 6 + i * 15, -43, 10, 11)
      if ((i + j) % 3 !== 0) {
        c.fillStyle = '#67954e'
        c.fillRect(x + 7 + i * 15, -38, 8, 7)
        c.fillRect(x + 7 + i * 15, -40, 3, 3)
        c.fillRect(x + 12 + i * 15, -40, 3, 3)
      }
    }
  }
  c.restore()
}
function cityCurb(c) {
  const border = terrain.tokyo.border
  c.save()
  c.beginPath()
  for (const [a] of border) c.lineTo(a.x * 24, a.y * 24)
  c.closePath()
  c.strokeStyle = '#231538'
  c.lineWidth = 9
  c.stroke()
  c.strokeStyle = '#7361a4'
  c.lineWidth = 6
  c.stroke()
  c.strokeStyle = '#f6a0db'
  c.setLineDash([12, 6])
  c.lineWidth = 2
  c.stroke()
  c.rect(-300, -330, 1300, 980)
  c.fillStyle = '#28154a45'
  c.fill('evenodd')
  c.restore()
}
export function stage(c, g, cx, cy, W, H, t, queue) {
  mineralScenery(c, g.s, t, queue)
  const id = g.s.zone
  function tree(i, x, y, w) {
    if (x + cx < -w || y + cy < -w * 0.3 || x + cx > W + w || y + cy > H + w) return
    c.fillStyle = '#132e383b'
    c.beginPath()
    c.ellipse(x, y - 2, w * 0.34, w * 0.082, 0, 0, 2 * Math.PI)
    c.fill()
    queue(y, () => plant(c, i, x, y, w), x, w)
  }
  for (const [i, x, y, w] of groves[id] || []) tree(i, x * 24, y * 24, w)
  if (id === 'fern' || id === 'stream')
    for (const [u, sign] of [
      [11, 1],
      [29, -1],
      [49, 1],
      [66, -1],
      [82, 1],
      [93, -1],
    ]) {
      const o = point(g.s, u, id === 'fern' ? 3 : sign * 3.6)
      tree(id === 'fern' ? (sign < 0 ? 1 : 0) : 5, o.x * 24, o.y * 24, id === 'fern' ? 146 : 68)
    }
  for (const [x, y, width] of ropes[id] || [])
    queue(Infinity, () => {
      c.globalAlpha = 0.4 + 0.6 * Math.min(1, Math.abs((g.p.y - y) * 24 - 28) / 34)
      cable(c, x * 24, y * 24, width * 24, t, id)
    })
  if (id === 'tokyo') {
    cityCurb(c)
    queue(Infinity, () => overpass(c, t, g.p))
  }
}

// Separate foregrounds and landmarks that respond to the local errands.
function mineralScenery(c, s, t, queue) {
  const id = s.zone
  if (id === 'terraces') {
    const x = 5 * 24,
      y = 12 * 24
    queue(
      y,
      () => {
        c.translate(x, y)
        const flowing = s.gates.includes('prospect:terraces')
        plant(c, 7, -31, 6, 84)
        c.fillStyle = '#1538356b'
        c.beginPath()
        c.ellipse(0, 4, 43, 9, 0, 0, 2 * Math.PI)
        c.fill()
        for (let i = 0; i < 5; i++) {
          c.fillStyle = i % 2 ? '#965130' : '#673230'
          c.fillRect(-41, -7 + i * 4, 82, 4)
        }
        c.fillStyle = flowing ? '#42b9c9' : '#466635'
        c.fillRect(-37, -6, 74, 14)
        for (let i = 0; i < 13; i++) {
          c.fillStyle = flowing ? '#ccffec' : '#d4a449'
          c.fillRect(((i * 17 + (flowing ? t * 13 : 0)) % 65) - 36, ((i * 7) % 12) - 6, 6, 2)
        }
        plant(c, 5, 39, 12, 43)
        c.fillStyle = '#45283a'
        c.fillRect(-6, -46, 12, 52)
        c.translate(0, -38)
        c.rotate(flowing ? t * 0.64 : -0.1)
        for (let i = 0; i < 10; i++) {
          c.rotate(Math.PI / 5)
          c.fillStyle = '#572935'
          c.fillRect(-4, 0, 9, 38)
          c.fillStyle = '#df8e3f'
          c.fillRect(-2, 0, 5, 37)
          c.fillStyle = '#713434'
          c.fillRect(-9, 33, 20, 9)
          c.fillStyle = '#ffcb59'
          c.fillRect(-8, 34, 17, 4)
        }
        for (const [r, tone, weight] of [
          [30, '#562d39', 9],
          [30, '#cc6b39', 6],
          [32, '#ffec88', 2],
          [7, '#562d39', 9],
          [6, '#ffd574', 5],
        ]) {
          c.beginPath()
          c.arc(0, 0, r, 0, Math.PI * 2)
          c.strokeStyle = tone
          c.lineWidth = weight
          c.stroke()
        }
      },
      x,
      90,
    )
  }
  if (id === 'mistfen') {
    for (let j = 0; j < 20; j++) {
      const x = ((j * 439 + t * 12) % 1190) - 260,
        y = ((j * 131) % 580) - 30
      c.fillStyle = '#b8f5ff1a'
      c.beginPath()
      c.ellipse(x, y, 78, 6 + 3 * Math.sin(t + j), 0, 0, 2 * Math.PI)
      c.fill()
    }
  }
  if (id !== 'caldera' && id !== 'glacier') return
  const cold = id === 'glacier',
    geo = terrain[id]
  const colors = cold
    ? ['#163b73', '#367db5', '#81ebff', '#f2ffff']
    : ['#240e29', '#542033', '#e35629', '#ffcc57']
  for (const [j, [a, b]] of geo.edges.entries()) {
    const length = Math.hypot(b.x - a.x, b.y - a.y)
    const side = j % 2 ? 1 : -1
    const x = 24 * ((a.x + b.x) * 0.5 + ((a.y - b.y) / length) * side * (geo.width + 0.7))
    const y = 24 * ((a.y + b.y) * 0.5 + ((b.x - a.x) / length) * side * (geo.width + 0.7))
    if (geo.nodes.some((n) => Math.hypot(n.x * 24 - x, n.y * 24 - y) < 68)) continue
    queue(
      y,
      () => {
        c.translate(x, y)
        const glow = c.createRadialGradient(0, -10, 1, 0, -10, 53)
        glow.addColorStop(0, colors[2] + 'a9')
        glow.addColorStop(1, colors[2] + '00')
        c.fillStyle = glow
        c.fillRect(-56, -64, 112, 112)
        for (const i of [-1, 1, 0]) {
          c.save()
          c.translate(i * 12, 0)
          c.rotate(0.42 * i)
          const h = (i === 0 ? 59 : 30) + 10 * Math.sin(i + j * 43)
          function facet(color, ...coords) {
            c.fillStyle = color
            c.beginPath()
            for (const [px, py] of coords) c.lineTo(px, py)
            c.closePath()
            c.fill()
          }
          facet(colors[0], [-13, 0], [-11, 13 - h], [1, -h - 3], [12, 17 - h], [14, 0])
          facet(colors[1], [-10, -2], [-8, 14 - h], [0, -h], [3, -4])
          facet(colors[2], [0, -h], [9, 17 - h], [11, -4], [3, -6])
          facet(colors[3], [0, -h], [9, 17 - h], [4, 21 - h], [-8, 14 - h])
          c.fillStyle = colors[3]
          c.fillRect(6, 23 - h, 2, Math.max(3, h * 0.24))
          c.restore()
        }
        for (let k = 0; k < 8; k++) {
          const u = (t * 0.47 + k / 8) % 1
          c.fillStyle = colors[(k % 2) + 2]
          c.fillRect(27 * Math.sin(k * 21 + u), -u * 68, 2, 2)
        }
      },
      x,
      68,
    )
  }
}
