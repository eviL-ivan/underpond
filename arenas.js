import { guardian } from './trials.js'

// Geometry in tiles. The moving actor, the map and the painted lip of the
// platform are all measured against this same contour.
const tau = Math.PI * 2
const oval = (x, y, w, h, n = 36, phase = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (tau * i) / n
    return [x + w * Math.cos(a), y + h * Math.sin(a)]
  })
const shapes = {
  mill: [
    [
      [5, 5],
      [16, 2],
      [20, 8],
      [14, 18],
      [10, 18],
      [5, 13],
    ],
    [
      [3, 7],
      [9, 2],
      [19, 3],
      [20, 8],
      [14, 18],
      [9, 18],
      [3, 12],
    ],
    oval(12, 10, 10.8, 8.35, 12),
    [
      [6, 4],
      [14, 2],
      [16, 12],
      [13, 19],
      [9, 18],
      [5, 10],
    ],
    oval(11.5, 10, 7.25, 7.65),
  ],
  archive: [
    [
      [2, 9],
      [8, 3],
      [18, 3],
      [21, 10],
      [14, 18],
      [10, 18],
    ],
    [
      [4, 3],
      [21, 2],
      [20, 12],
      [15, 17.4],
      [9, 17.4],
      [5, 12],
    ],
    [
      [1, 6],
      [12, 1],
      [22, 4],
      [24, 12],
      [14, 18],
      [10, 18],
      [2, 14],
    ],
    [
      [4, 10],
      [11, 2],
      [20, 5],
      [19, 12],
      [12, 19],
    ],
    [
      [-2, 6],
      [2, 3],
      [21, 3],
      [26, 6],
      [24, 11],
      [14, 17.5],
      [10, 17.5],
      [0, 11],
    ],
  ],
  tower: [
    [
      [5, 12],
      [7, 1],
      [14, 1],
      [18, 4],
      [18, 12],
      [12, 19],
    ],
    [
      [3, 6],
      [18, 1],
      [21, 6],
      [19, 13],
      [12, 19],
      [5, 17],
    ],
    oval(12, 9.5, 8.65, 10, 9, -Math.PI / 2),
    [
      [4, 7],
      [12, 3],
      [20, 7],
      [18, 14],
      [12, 18],
      [6, 14],
    ],
    [
      [12, -3],
      [17, 2],
      [19, 9],
      [16, 17],
      [12, 21],
      [8, 17],
      [5, 9],
      [7, 2],
    ],
  ],
  chorus: [
    oval(12, 10, 7.7, 8.5, 8),
    [
      [4, 2],
      [20, 2],
      [24, 6],
      [21, 15],
      [17, 19],
      [7, 19],
      [3, 15],
      [0, 6],
    ],
    oval(12, 11, 6.6, 6.5),
  ],
  hush: [
    [
      [4, 3],
      [18, 2],
      [22, 8],
      [18, 16],
      [11, 18],
      [3, 15],
    ],
    [
      [2, 7],
      [6, 2],
      [18, 4],
      [22, 11],
      [13, 18],
      [4, 15],
    ],
    oval(12, 10, 8.3, 8.65, 6, Math.PI / 6),
    [
      [3, 6],
      [12, 0],
      [21, 6],
      [19, 11],
      [13, 18],
      [10, 18],
      [5, 14],
    ],
    [
      [7, 2],
      [21, 4],
      [20, 10],
      [15, 17.5],
      [9, 17.5],
      [1, 8],
    ],
    [
      [12, 1],
      [19, 7],
      [17, 13],
      [12, 18],
      [7, 13],
      [5, 7],
    ],
  ],
  trial: [
    [
      [1, 5],
      [23, 5],
      [21, 12],
      [12, 17],
      [3, 12],
    ],
    oval(12, 9.4, 6.2, 6.25, 8, Math.PI / 8),
    oval(12, 9.5, 10.5, 6.5),
    [
      [12, 2],
      [25, 10],
      [12, 18],
      [-1, 10],
    ],
  ],
}
const dyes = {
  mill: ['#351e2b', '#a84e33', '#ffcd63'],
  archive: ['#141b3e', '#416399', '#96eaff'],
  tower: ['#2d1941', '#aa519d', '#ffcae5'],
  chorus: ['#122f35', '#398876', '#ffe082'],
  hush: ['#100f17', '#5e586a', '#e8e5f2'],
  brass: ['#3b2227', '#ac5c40', '#ffdb71'],
  frost: ['#162153', '#629ddc', '#cdffff'],
  lotus: ['#0c3a45', '#40a69d', '#ffd6e5'],
  mirror: ['#211c43', '#866dcc', '#ffe58c'],
}
function floor(kind, index, points) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys)
  const w = Math.max(720, Math.ceil((right - left + 8) * 24)),
    h = Math.max(590, Math.ceil((bottom - top + 12) * 24))
  const rect = [(left + right) * 12 - w / 2, (top + bottom) * 12 - h / 2, w, h]
  const vertices = points.map(([x, y]) => ({ x, y }))
  const edges = vertices.map((a, i) => [a, vertices[(i + 1) % vertices.length]])
  const theme = kind === 'trial' ? ['brass', 'frost', 'lotus', 'mirror'][index] : kind
  return { theme, colors: dyes[theme], vertices, edges, rect }
}
for (const [kind, row] of Object.entries(shapes)) shapes[kind] = row.map((v, i) => floor(kind, i, v))
export function hall(s) {
  switch (s.zone) {
    case 'indoors':
      return s.floor
    case 'dungeon':
      return shapes[['mill', 'archive', 'tower'][s.d]][s.room]
    case 'arena':
      return shapes.trial[guardian(s)]
    case 'chorus':
      return shapes.chorus[s.room]
    case 'hush':
      return shapes.hush[s.room === 1 ? 3 + s.d : s.room]
  }
}
export function fit(room, p) {
  let inside = false,
    best = Infinity,
    x,
    y
  for (const [a, b] of room.edges) {
    if (a.y > p.y !== b.y > p.y && p.x < a.x + ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) inside = !inside
    const dx = b.x - a.x,
      dy = b.y - a.y
    const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
    const qx = a.x + dx * u,
      qy = a.y + dy * u
    const d = (qx - p.x) ** 2 + (qy - p.y) ** 2
    if (d < best) {
      best = d
      x = qx
      y = qy
    }
  }
  return inside || best < 1e-12 ? { x: p.x, y: p.y } : { x, y }
}
export function contour(c, room, project = (p) => [24 * p.x, 24 * p.y]) {
  c.beginPath()
  for (const v of room.vertices) c.lineTo(...project(v))
  c.closePath()
}
function rosette(c, n, r, color, rot, petals) {
  c.save()
  c.rotate(rot)
  c.strokeStyle = color
  for (let j = 0; j < n; j++) {
    c.rotate(tau / n)
    c.beginPath()
    if (petals) {
      c.moveTo(0, 0)
      c.bezierCurveTo(-r * 0.21, -r * 0.45, -r * 0.22, -r * 0.72, 0, -r)
      c.bezierCurveTo(r * 0.22, -r * 0.72, r * 0.21, -r * 0.45, 0, 0)
    } else {
      c.moveTo(0, 0)
      c.lineTo(0, -r)
      c.moveTo(-10, -r * 0.79)
      c.lineTo(0, -r * 0.63)
      c.lineTo(10, -r * 0.79)
    }
    c.stroke()
  }
  c.restore()
}
function inlay(c, theme, light, t) {
  c.save()
  c.translate(288, 228)
  c.lineWidth = 2
  c.globalAlpha = 0.47
  c.strokeStyle = light
  c.fillStyle = light
  if (theme === 'mill') {
    for (const [x, y, r, d] of [
      [-67, 14, 64, 1],
      [57, 46, 57, -1],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(t * 0.08 * d)
      for (const size of [r, r - 6, r * 0.4]) {
        c.beginPath()
        c.arc(0, 0, size, 0, tau)
        c.stroke()
      }
      for (let i = 0; i < 16; i++) {
        c.rotate(tau / 16)
        c.fillRect(-6, -r - 9, 12, 9)
        if (i % 2 === 0) c.fillRect(-3, -r + 6, 6, r * 0.6 - 6)
      }
      c.restore()
    }
  } else if (theme === 'archive') {
    c.fillStyle = '#192e61'
    c.fillRect(-330, -62, 660, 94)
    c.fillStyle = light
    for (const y of [-60, 30]) {
      c.fillRect(-330, y, 660, 2)
      for (let i = -16; i <= 16; i++) {
        c.save()
        c.translate(i * 21, y + (y < 0 ? 8 : -8))
        c.rotate(Math.PI / 4)
        c.strokeRect(-2, -2, 5, 5)
        c.restore()
      }
    }
  } else if (theme === 'tower') {
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      for (let y = -320; y < 320; y += 6) c.lineTo(j * 8 - 16 + Math.sin(y * 0.025) * 59, y)
      c.stroke()
    }
    for (let i = -4; i <= 4; i++) {
      const y = i * 49,
        x = Math.sin(y * 0.025) * 59 + (i % 3) * 8
      c.beginPath()
      c.ellipse(x, y, 7, 5, -0.4, 0, tau)
      c.fill()
      c.fillRect(x + 5, y - 23, 2, 23)
    }
  } else if (theme === 'hush' || theme === 'mirror') {
    for (let j = 0; j < 11; j++) {
      c.rotate(tau / 11)
      c.beginPath()
      c.moveTo(0, 244)
      c.lineTo(15, 107)
      c.lineTo(-2, 117)
      c.lineTo(7, 25 + (j % 3) * 26)
      c.stroke()
    }
  } else if (theme === 'brass') {
    for (let i = -13; i <= 13; i++) {
      c.fillStyle = i % 2 ? '#864629' : '#6c3823'
      c.fillRect(i * 22, -185, 21, 390)
      c.fillStyle = light
      for (const y of [-70, 70]) c.fillRect(i * 22 + 9, y, 3, 3)
    }
    rosette(c, 8, 105, light, 0, true)
  } else {
    if (theme === 'lotus') {
      for (const x of [-85, 85]) {
        c.save()
        c.translate(x, 32)
        rosette(c, 7, 64, light, x, true)
        c.restore()
      }
    } else
      rosette(
        c,
        theme === 'frost' ? 6 : 12,
        theme === 'chorus' ? 152 : 117,
        light,
        t * 0.04,
        theme !== 'frost',
      )
  }
  c.restore()
}
export function paintHall(c, room, t) {
  const [dark, mid, light] = room.colors
  c.save()
  contour(c, room)
  c.clip()
  if (room.theme === 'frost' || room.theme === 'mirror' || room.theme === 'lotus') {
    c.fillStyle = mid + '70'
    c.fillRect(...room.rect)
  }
  inlay(c, room.theme, light, t)
  c.restore()
  c.save()
  // Dark relief beyond the playable floor, interrupted by glowing marker stones.
  const [x, y, w, h] = room.rect
  contour(c, room)
  c.rect(x, y, w, h)
  c.fillStyle = dark + 'b5'
  c.fill('evenodd')
  c.clip('evenodd')
  contour(c, room)
  c.lineJoin = 'round'
  for (const [color, width] of [
    [dark, 34],
    [mid, 26],
    [dark, 13],
    [light, 7],
  ]) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  c.setLineDash([3, 16])
  c.strokeStyle = light
  c.lineWidth = 21
  c.stroke()
  c.restore()
  c.save()
  for (const [j, v] of room.vertices.entries()) {
    if (j % Math.ceil(room.vertices.length / 9)) continue
    const a = Math.atan2(v.y - 10, v.x - 12)
    c.save()
    c.translate(v.x * 24 + 12 * Math.cos(a), v.y * 24 + 12 * Math.sin(a))
    const glow = c.createRadialGradient(0, 0, 2, 0, 0, 24 + 3 * Math.sin(t * 2 + j))
    glow.addColorStop(0, light + 'bb')
    glow.addColorStop(1, light + '00')
    c.fillStyle = glow
    c.fillRect(-29, -29, 58, 58)
    c.rotate(Math.PI / 4)
    c.fillStyle = dark
    c.fillRect(-7, -7, 14, 14)
    c.fillStyle = light
    c.fillRect(-5, -5, 10, 10)
    c.fillStyle = '#fff'
    c.fillRect(-3, -3, 4, 4)
    c.restore()
  }
  c.restore()
}
