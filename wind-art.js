import { kite } from './wind.js'
import { image } from './cottage-art.js'

export const windSizes = { balloon: 76, ridge: 66, launch: 57, klepa: 46, spool: 36 }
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
  if (k === 'balloon') {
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
