import { crystals, mineOpen } from './chimes.js'
import { sketched } from './sketches.js'
import { kite } from './wind.js'
import { image } from './cottage-art.js'

export const windSizes = {
  sketch: 39,
  echoCart: 52,
  echoArch: 63,
  organ: 52,
  skiff: 60,
  sleepy: 39,
  violetVein: 38,
  amberVein: 40,
  lagoonVein: 39,
  balloon: 76,
  ridge: 66,
  launch: 57,
  klepa: 46,
  spool: 36,
}
const tau = 2 * Math.PI
export function sticker(c, i, x, y, w) {
  const img = image('breeze')
  if (!img?.naturalWidth) return
  const tile = img.naturalWidth / 4
  c.drawImage(
    img,
    (i % 4) * tile + 3,
    Math.floor(i / 4) * tile + 3,
    tile - 6,
    tile - 6,
    x - w / 2,
    y - w,
    w,
    w,
  )
}
function line(c, points, color, w = 1) {
  c.beginPath()
  for (const p of points) c.lineTo(...p)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function oval(c, x, y, w, h, fill) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, tau)
  c.fillStyle = fill
  c.fill()
}
export function flying(c, t, tint) {
  const x = 13 * Math.sin(t * 1.6) + 8,
    y = -27 - 6 * Math.cos(t * 2)
  line(
    c,
    [
      [0, 0],
      [x * 0.5 + 3, y * 0.4],
      [x, y - 8],
    ],
    '#67374c',
    1.8,
  )
  for (let i = 0; i < 3; i++) {
    const u = (i + 1) / 4
    const dx = x * u + 3 * Math.sin(u * Math.PI)
    line(
      c,
      [
        [dx - 4, u * y - 2],
        [dx, u * y],
        [dx + 5, u * y - 3],
      ],
      tint,
      3,
    )
  }
  c.translate(x, y)
  c.rotate(Math.sin(t * 1.6) * 0.2)
  sticker(c, 1, 0, 1, 40)
}
export function windItem(c, o, s, t) {
  const k = o.type,
    w = windSizes[k]
  if (!w) return false
  c.save()
  oval(c, 0, 0, w * 0.35, w * 0.09, '#301e4e45')
  const i = crystals.findIndex((v) => v.id === k)
  if (i >= 0) {
    sticker(c, 8 + i, 0, 2, w)
    const r = 3 + 2 * Math.sin(t * 3 + i)
    c.fillStyle = '#fffcc5'
    c.fillRect(-r, -27, r * 2, 1.5)
    c.fillRect(-0.75, -27 - r, 1.5, r * 2)
  } else if (k === 'sketch') gust(c, s.zone, t, !sketched(s))
  else if (k === 'echoCart') sticker(c, 4, 0, 6, w)
  else if (k === 'echoArch') {
    sticker(c, 5, 0, 4, w)
    if (mineOpen(s))
      for (let j = 0; j < 9; j++) {
        const u = (t * 0.47 + j / 9) % 1
        oval(c, Math.sin(j * 3.1 + t * 0.7) * 11, -32 * u, 1.15, 1.7, '#ffeaa2')
      }
  } else if (k === 'organ') {
    c.rotate(Math.sin(t * 3) * 0.035)
    sticker(c, 6, 0, 1, w)
  } else if (k === 'skiff') sticker(c, 7, 0, Math.sin(t * 2) * 2, w)
  else if (k === 'sleepy') {
    c.scale(1, 1 + Math.sin(t * 3) * 0.045)
    sticker(c, 11, 0, 2, w)
    c.fillStyle = '#fff3c9'
    c.font = '900 10px Nunito'
    c.fillText('z', 10, -37 + 3 * Math.sin(t * 2))
  } else if (k === 'balloon') {
    c.translate(0, -6 + 4 * Math.sin(t * 2))
    c.rotate(Math.sin(t * 1.4) * 0.06)
    sticker(c, 0, 0, 0, w)
  } else if (k === 'spool') {
    c.rotate(-0.43)
    c.fillStyle = '#70412c'
    c.fillRect(-10, -25, 20, 25)
    c.fillStyle = '#fa7363'
    for (let i = 0; i < 5; i++) c.fillRect(-8, -21 + i * 4, 16, 3)
    for (const y of [-27, -4]) {
      c.fillStyle = '#622e32'
      c.fillRect(-14, y, 28, 6)
      c.fillStyle = '#ffcb71'
      c.fillRect(-12, y + 1, 24, 3)
    }
    line(
      c,
      [
        [0, -12],
        [10, -13],
        [19, -6],
        [24, -10],
      ],
      '#ff6352',
      2,
    )
  } else if (k === 'ridge') {
    sticker(c, 2, 0, 3, w)
    sticker(c, 3, -23 + 7 * Math.sin(t * 2.7), -15 + Math.cos(t * 3) * 6, 22)
  } else if (k === 'launch') {
    if (kite(s)) flying(c, t, kite(s).tint)
    else sticker(c, 1, 0, 1, 43)
  }
  c.restore()
  return true
}
function pennants(c, x, y, n, t) {
  const cord = []
  for (let i = 0; i <= n; i++) {
    const h = y + 11 * Math.sin((i / n) * Math.PI)
    cord.push([x + i * 16, h])
    if (!i || i === n) continue
    const dx = x + i * 16
    c.beginPath()
    c.moveTo(dx - 6, h)
    c.lineTo(dx + 5, h)
    c.lineTo(dx + 4 + 3 * Math.cos(t * 3 + i), h + 13)
    c.fillStyle = ['#e55764', '#35b6b9', '#ffce64', '#fff9de'][i % 4]
    c.fill()
  }
  line(c, cord, '#7c3c4b', 2)
}
export function sky(c, cx, cy, W, H, t, queue) {
  c.save()
  c.scale(1.2, 1.2)
  for (const [x, y, length] of [
    [315, 463, 140],
    [1430, 510, 174],
    [529, 310, 100],
    [1151, 676, 57],
  ]) {
    for (let i = 0; i < 21; i++) {
      const rise = (t * 86 + 17 * i) % length
      c.fillStyle = i % 2 ? '#fdfaffba' : '#a2edffc4'
      c.fillRect(x + Math.sin(i * 12) * 9, y + rise, 1.5, 4 + (i % 9))
    }
  }
  for (let i = 0; i < 135; i++) {
    const x = ((t * (21 + (i % 11)) + i * 197) % 1812) - 18,
      y = 36 + ((i * 59) % 772) + 21 * Math.sin(t * 1.8 + i * 12)
    if (x * 1.2 + cx < -20 || x * 1.2 + cx > W + 20 || y * 1.2 + cy < 0 || y * 1.2 + cy > H) continue
    const color = i % 3 ? '#fff9ce' : '#ffb4d7'
    c.save()
    c.translate(x, y)
    c.rotate(Math.sin(i + t * 2))
    oval(c, 0, 0, 1.5 + Math.cos(t * 4 + i), 3.7, color)
    c.restore()
  }
  for (let i = 0; i < 5; i++) {
    const x = 540 + ((t * 30 + i * 46) % 560),
      y = 454 + Math.sin(i + t * 0.7) * 42 + i * 10
    const beat = 4 * Math.sin(i + t * 5)
    line(
      c,
      [
        [x - 9, y + beat],
        [x - 3, y],
        [x, y + 3],
        [x + 5, y],
        [x + 10, y + beat],
      ],
      '#705681ae',
      3,
    )
    line(
      c,
      [
        [x - 9, y + beat - 1],
        [x - 3, y - 1],
        [x, y + 2],
        [x + 5, y - 1],
        [x + 10, y + beat - 1],
      ],
      '#fff9ed',
      2,
    )
  }
  c.restore()
  // Strings and the near rail are foreground layers. The player can pass behind them.
  for (const [x, y, n] of [
    [720, 235, 6],
    [820, 235, 6],
    [328, 675, 4],
    [1167, 557, 4],
  ]) {
    queue(
      y * 1.2,
      () => {
        c.save()
        c.scale(1.2, 1.2)
        pennants(c, x, y - 27, n, t)
        c.restore()
      },
      (x + 8 * n) * 1.2,
      n * 20,
    )
  }
}

export function skyMargin(c, cx, cy, W, H, height, t) {
  if (cy <= 0 && H <= cy + height) return
  const top = cy > 0
  c.save()
  c.translate(-cx, top ? 0 : height)
  if (top) c.scale(1, -1)
  const g = c.createLinearGradient(0, -29, 0, 150)
  g.addColorStop(0, '#ffd9e500')
  g.addColorStop(0.15, '#ffd9e5')
  g.addColorStop(1, top ? '#a0bdfc' : '#d5aeea')
  c.fillStyle = g
  c.fillRect(0, -29, W, 250)
  for (let j = 0; j < 20; j++) {
    const x = ((j * 237 + cx * 0.6 + t * (2 + (j % 3))) % (W + 260)) + 130
    oval(c, x, 34 + ((j * 32) % 144), 34 + (j % 6) * 15, 14, j % 2 ? '#fff5dc4d' : '#fffefa33')
  }
  c.restore()
}

export function underground(c, cx, cy, W, H, t, s) {
  c.save()
  c.scale(1.2, 1.2)
  // Light from the lamps reflected in the dark pool, plus ripples between the arms.
  for (const [x, y] of [
    [333, 551],
    [697, 770],
    [563, 270],
    [844, 879],
    [115, 516],
    [148, 989],
    [860, 1393],
    [349, 785],
  ]) {
    if (x * 1.2 + cx < -90 || x * 1.2 + cx > W + 90 || y * 1.2 + cy < -95 || y * 1.2 + cy > H + 95) continue
    for (let i = 0; i < 8; i++) {
      const k = i * 2.7 + y * 0.018 + t * 1.4
      c.globalAlpha = 0.3 + 0.28 * Math.sin(k * 2)
      oval(c, x + Math.cos(k + i) * 31, y + i * 7, 4 + Math.sin(k) * 3, 0.84, '#69d6fc')
    }
  }
  for (const [x, y] of [
    [410, 209],
    [117, 269],
    [647, 177],
    [893, 280],
    [560, 625],
    [765, 612],
    [236, 784],
    [274, 1094],
    [643, 1084],
    [370, 1305],
    [561, 1304],
  ]) {
    if (x * 1.2 + cx < -75 || x * 1.2 + cx > W + 75 || y * 1.2 + cy < -70 || y * 1.2 + cy > H + 70) continue
    c.globalAlpha = 0.8 + 0.14 * Math.sin(x + t * 6)
    const glow = c.createRadialGradient(x, y, 0, x, y, 53)
    glow.addColorStop(0, '#ffec82af')
    glow.addColorStop(1, '#ff9b2700')
    c.fillStyle = glow
    c.fillRect(x - 53, y - 53, 106, 106)
    for (let i = 0; i < 5; i++) {
      const v = (i * 0.2 + t * 0.47) % 1
      c.globalAlpha = 1 - v
      oval(c, x + 6 * Math.cos(x + i + v * 5), y - 6 - 40 * v, 1.5, 2, '#ffde70')
    }
  }
  for (const [i, v] of crystals.entries())
    if (s.gates.includes(v.id)) {
      c.globalAlpha = 0.95
      const x = v.x * 20,
        y = v.y * 20
      oval(c, x, y, 15, 7, '#3b1a3e75')
      sticker(c, 8 + i, x, y, 20)
      for (let j = 0; j < 4; j++)
        oval(c, x + Math.sin(t * 2 + j) * 10, y - ((j * 5 + t * 9) % 28), 1.4, 1.7, v.tint)
    }
  c.restore()
}
export function cartTrack(c) {
  c.save()
  c.translate(15.3 * 24, 19.35 * 24)
  c.rotate(-0.17)
  for (let x = 6; x < 84; x += 11) {
    c.fillStyle = '#774034'
    c.fillRect(x, -11, 6, 22)
    c.fillStyle = '#c37a42'
    c.fillRect(x, -10, 5, 17)
  }
  for (const y of [-7, 6]) {
    c.fillStyle = '#472f43'
    c.fillRect(0, y, 86, 5)
    c.fillStyle = '#dec8ae'
    c.fillRect(0, y + 1, 86, 2)
  }
  c.restore()
}

// The same little gust poses for the album, in each landscape and (finally) at home.
export function gust(c, zone, t, fresh = false) {
  const edge = '#483255',
    white = '#fffde3',
    coral = '#ff7077'
  c.save()
  const bob = Math.sin(t * 2.7)
  c.translate(0, -14 + bob * 2)
  c.lineCap = c.lineJoin = 'round'
  function shape(d, fill) {
    const path = new Path2D(d)
    c.strokeStyle = edge
    c.lineWidth = 3.2
    c.stroke(path)
    c.fillStyle = fill
    c.fill(path)
  }
  if (zone === 'glade' || zone === 'chimes') {
    const light = c.createRadialGradient(0, 0, 2, 0, 0, 26 + bob * 2)
    light.addColorStop(0, zone === 'glade' ? '#fff46a' : '#6ff0ff')
    light.addColorStop(1, '#ffcee000')
    oval(c, 0, 0, 29, 29, light)
  }
  if (zone === 'beach') {
    shape('M-8 7Q-24 -6 -15 -10 Q-15 -18 -7 -15 Q0 -23 6 -16 Q14 -18 13 -10 Q21 -8 8 7Z', '#ff98ad')
    for (let i = -1; i <= 1; i++)
      line(
        c,
        [
          [0, 5],
          [i * 9, -11],
        ],
        '#ffd4bf',
        2,
      )
  } else if (zone === 'honey') sticker(c, 3, -13, 1 + 2 * Math.cos(t * 4), 24)
  else if (zone === 'windvale' || zone === 'home') {
    c.save()
    c.rotate(bob * 0.17)
    shape('M0 4 Q10 1 11 -7 L19 -11 L18 -5 L21 -3 Q12 6 0 7Z', coral)
    c.restore()
  } else if (zone === 'woods') {
    line(
      c,
      [
        [6, 7],
        [1, -14],
      ],
      edge,
      2.4,
    )
    shape('M-16 -9 Q-5 -24 7 -16 L16 -9 Q9 -12 1 -10 Q-6 -14 -16 -9Z', '#8bdc66')
    line(
      c,
      [
        [-8, -13],
        [1, -16],
        [7, -14],
      ],
      '#e4f678',
      1.8,
    )
  } else if (zone === 'glade') {
    for (const dir of [-1, 1]) {
      c.save()
      c.rotate(dir * (0.4 + Math.sin(t * 12) * 0.35))
      oval(c, dir * 8, -1, 4, 8, '#ffffe4da')
      c.restore()
    }
  }
  c.translate(zone === 'honey' ? 6 : 0, 0)
  c.rotate(Math.sin(t * 3) * 0.07)
  shape('M-9 2 Q-10 -6 -6 -7 Q-4 -11 -1 -7 Q3 -9 5 -10 Q9 -10 8 -5 Q12 6 3 8 Q-5 10 -12 5Z', white)
  oval(c, 0, 5, 7.4, 2.7, zone === 'glade' ? '#ffde47' : '#b1e6e5')
  if (zone === 'windvale' || zone === 'home') {
    line(
      c,
      [
        [-7, 4],
        [0, 6],
        [7, 4],
      ],
      coral,
      3,
    )
    oval(c, 4.2, 6, 1.9, 1.9, '#ffbd50')
  }
  for (const d of [-1, 1]) {
    const blink = zone === 'chimes' || Math.cos(t * 2.5) > 0.988
    oval(c, d * 4, -2, blink ? 1.9 : 1.3, blink ? 0.65 : 2, edge)
    oval(c, d * 6, 1, 1.8, 1, coral)
  }
  line(
    c,
    [
      [-1.3, 0.5],
      [0, 1.4],
      [1.3, 0.5],
    ],
    edge,
    1,
  )
  if (zone === 'beach') shape('M-12 5 Q0 8 11 4 Q11 9 0 11 Q-9 10 -12 5Z', '#ffbc9b')
  if (zone === 'chimes') {
    line(
      c,
      [
        [10, -9],
        [10, -15],
        [15, -14],
      ],
      white,
      1.8,
    )
    oval(c, 8, -9, 2.5, 1.8, white)
  }
  if (fresh) {
    for (let j = 0; j < 3; j++) {
      const radius = 2.8 + 1.6 * Math.cos(t * 3 + j * 2)
      const x = [-16, 13, 1][j],
        y = [-9, -16, -22][j] + bob * 2
      for (const [color, w] of [
        ['#a2464b', 3],
        ['#fffabb', 1.8],
      ]) {
        line(
          c,
          [
            [x - radius, y],
            [x + radius, y],
          ],
          color,
          w,
        )
        line(
          c,
          [
            [x, y - radius],
            [x, y + radius],
          ],
          color,
          w,
        )
      }
    }
  }
  c.restore()
}
