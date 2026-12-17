import { ground, haze, tile } from './glimmers.js'
import { fishSpots, bubbles } from './ramble.js'

const frames = [
  [29, 10, 363, 396],
  [463, 10, 343, 394],
  [834, 39, 416, 348],
  [13, 427, 385, 400],
  [430, 429, 393, 397],
  [852, 420, 386, 397],
  [11, 884, 391, 320],
  [415, 876, 419, 337],
  [847, 861, 365, 364],
]
export function eveningTile(c, i, x, y, w, flip) {
  tile(c, 'evening', frames[i], i, x, y, w, flip)
}
export const eveningSizes = {
  springGate: 69,
  owlGate: 68,
  toWoods: 57,
  ugu: 50,
  lotusKeeper: 39,
  koiFirst: 32,
  koiSecond: 32,
  koiThird: 32,
  starLens: 96,
}
function ellipse(c, x, y, rx, ry, col) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.strokeStyle = col
  c.stroke()
}
function glint(c, x, y, a) {
  c.fillStyle = '#ffed9b'
  c.fillRect(x - a, y - 1, a * 2, 2)
  c.fillStyle = '#ffffe5'
  c.fillRect(x - 1, y - a, 2, a * 2)
}
export function eveningItem(c, o, s, t) {
  const k = o.type,
    w = eveningSizes[k],
    pulse = Math.sin(t * 2.7 + o.x)
  // The brass telescope is already part of the observatory painting.
  if (k === 'starLens') {
    haze(c, 22, -54, 18, '#73bcff99')
    glint(c, 22, -54, 4 + 2 * pulse)
    return
  }
  ground(c, 0, 0, w)
  if (k.startsWith('koi')) {
    c.save()
    c.translate(0, -18 + 3 * pulse)
    haze(c, 0, 0, 20, '#ffecadae')
    c.lineWidth = 1.5
    ellipse(c, 0, 0, 16, 16, '#bcfffa')
    ellipse(c, 0, -1, 14, 14, '#ffc4df')
    c.rotate(pulse * 0.16)
    eveningTile(c, 2, 0, 9, 23, o.x > 35)
    glint(c, -10, -11, 3)
    c.restore()
    return
  }
  const cell = {
    ugu: 0,
    lotusKeeper: 1,
    owlGate: 3,
    springGate: 4,
    toWoods: s.zone === 'owl' ? 3 : 4,
  }[k]
  const npc = cell < 2
  c.save()
  if (npc) {
    c.rotate(0.036 * pulse)
    c.scale(1 - 0.018 * pulse, 1 + 0.03 * pulse)
  }
  eveningTile(c, cell, 0, 2, w)
  if (npc) {
    if (cell === 0) glint(c, -15, -31, 2 + pulse)
    else haze(c, -5, -36, 10, '#ffe26089')
  } else if (cell === 4) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.75 + i / 3) % 1
      ellipse(c, 0, -w * 0.16 + 6 * u, w * u * 0.26, 1 + 2 * u, 'rgba(188,255,255,' + (1 - u) + ')')
    }
  } else {
    haze(c, 0, -w * 0.55, w * 0.32, '#87b1ff87')
    glint(c, 0, -w * 0.55, 4 + pulse * 2)
  }
  c.restore()
}
export function souvenirs(c, room, y, t) {
  y -= 40
  if (room.lotus) {
    haze(c, 215, y - 8, 28, '#ff916a99')
    eveningTile(c, 7, 215, y, 33)
  }
  if (room.moonCharm) {
    c.save()
    c.translate(355, y - 55)
    c.rotate(0.095 * Math.sin(t * 1.6))
    c.fillStyle = '#ffdd8a'
    c.fillRect(0, 0, 1.4, 25)
    eveningTile(c, 8, 0, 49, 28)
    glint(c, 4, 36, 2 + Math.sin(t * 3))
    c.restore()
  }
}
function school(c, g, t, still) {
  for (let i = 0; i < 3; i++) {
    if (!g.s.gates.includes(bubbles[i])) continue
    const a = t * 0.52 + i * 2.094
    const u = still || g.release?.id !== i ? 1 : Math.min(1, (t - g.release.at) * 0.68)
    const [sx, sy] = fishSpots[i]
    const x = sx * 1.2 * (1 - u) + (895 + 292 * Math.cos(a)) * u
    const y = sy * 1.2 * (1 - u) + (649 + 95 * Math.sin(a * 2)) * u
    c.save()
    c.translate(x, y - 95 * Math.sin(Math.PI * u))
    c.rotate(Math.sin(2 * a) * 0.28 + (u < 1 ? -0.3 + u * 0.6 : 0))
    c.globalAlpha = 0.88
    eveningTile(c, 2, 0, 13, 39, u < 1 ? sx > 760 : Math.sin(a) > 0)
    c.restore()
    if (u === 1) ellipse(c, x, y + 4, 25 + 5 * Math.sin(t * 4 + i), 6, '#ffe6b4af')
  }
}
// Petals drift past the far bank faster than the camera. The two cloud layers
// below the observatory lag behind the bridge by different amounts.
export function eveningAir(c, g, cx, cy, W, H, still) {
  const t = still ? 1 : g.t
  c.save()
  if (g.s.zone === 'spring') {
    school(c, g, t, still)
    for (let i = 0; i < 32; i++) {
      const a = t * 0.64 + i
      const x = 893 + Math.sin(i * 54) * 386,
        y = 641 + Math.sin(i * 24) * 135
      if (x + cx < -40 || x + cx > W + 40 || y + cy < -20 || y + cy > H + 20) continue
      c.globalAlpha = 0.4 + 0.37 * Math.sin(4 * a)
      c.fillStyle = '#ffebae'
      c.fillRect(x + Math.cos(a) * 20, y, 8 + (i % 17), 2)
    }
    for (let i = 0; i < 55; i++) {
      const a = t * 0.73 + i
      const x = ((i * 173 + t * 11) % 2070) - 136 + Math.sin(a) * 26 + (still ? 0 : cx * 0.08),
        y = ((i * 391 + t * 27) % 1400) - 108 + (still ? 0 : cy * 0.1)
      if (x + cx < -12 || x + cx > W + 12 || y + cy < -12 || y + cy > H + 12) continue
      c.save()
      c.translate(x, y)
      c.globalAlpha = 0.82
      c.rotate(a)
      c.fillStyle = i % 2 ? '#ff9bb4' : '#ffead0'
      c.fillRect(-3, -2, 7, 2 + Math.sin(a) * 1.6)
      c.fillRect(-2, 0, 4, 1.5)
      c.restore()
    }
  } else {
    const end = 1536 * 1.2
    if (end + cy < H + 70) {
      const fog = c.createLinearGradient(0, end - 74, 0, end + 215)
      fog.addColorStop(0, '#2a487700')
      fog.addColorStop(0.24, '#1b385d')
      fog.addColorStop(1, '#0b1936')
      c.fillStyle = fog
      c.fillRect(-cx, end - 74, W, 317)
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate(-cx + (i * W) / 7 + Math.sin(t * 0.3 + i) * 31, end + 20 + (i % 3) * 36)
        c.scale(1, 0.48)
        haze(c, 0, 0, 117, '#507dc973')
        c.restore()
      }
    }
    for (let i = 0; i < 19; i++) {
      const depth = i % 2 ? 0.1 : 0.045
      const x = ((i * 391 + 70 * Math.sin(t * 0.16 + i)) % 1330) - (still ? 0 : cx * depth)
      const y = 56 + ((i * 697) % 1680) - (still ? 0 : cy * depth)
      if (x + cx < -180 || x + cx > W + 180 || y + cy < -80 || y + cy > H + 80) continue
      c.save()
      c.translate(x, y)
      c.scale(1, 0.38)
      haze(c, 0, 0, 158, i % 2 ? '#80a1ff39' : '#e3ceff28')
      c.restore()
    }
    for (let i = 0; i < 90; i++) {
      const x = ((i * 677) % 1270) - (still ? 0 : cx * 0.04),
        y = ((i * 337) % 1830) - (still ? 0 : cy * 0.04)
      if (x + cx < 0 || x + cx > W || y + cy < 0 || y + cy > H) continue
      c.globalAlpha = 0.42 + 0.39 * Math.sin(i + t * 2)
      glint(c, x, y, i % 3 ? 1 : 3)
    }
    c.globalAlpha = 1
    const u = t % 9
    if (!still && u < 2) {
      // Visible in the sky between platforms, never down on the planks.
      const x = 340 + u * 241,
        y = 668 - u * 85
      if (x + cx > -28 && x + cx < W + 28 && y + cy > 0 && y + cy < H + 45) {
        c.globalAlpha = Math.sin(u * Math.PI * 0.5)
        eveningTile(c, 6, x, y, 53)
        c.globalAlpha = 1
      }
    }
    if (g.s.gates.includes('moonGift')) {
      c.strokeStyle = '#ffecacb5'
      c.lineWidth = 1.6
      c.beginPath()
      for (const [x, y] of [
        [529, 182],
        [565, 156],
        [612, 173],
        [650, 148],
        [681, 173],
        [644, 186],
        [612, 173],
      ]) {
        c.lineTo(x, y)
        glint(c, x, y, 4 + Math.sin(t * 2 + x))
      }
      c.stroke()
    }
  }
  c.restore()
}
