import { image } from './cottage-art.js'
import { grovePoint, groveRect } from './grove.js'

// Individual silhouettes on glimmers.webp. Trim the clear margins once,
// then reuse the downsampled cutouts instead of decoding the atlas each frame.
const crop = [
  [26, 5, 275, 302],
  [347, 14, 252, 297],
  [648, 8, 279, 302],
  [945, 6, 301, 302],
  [4, 330, 303, 278],
  [357, 350, 230, 242],
  [628, 367, 293, 225],
  [945, 318, 307, 292],
  [5, 622, 302, 306],
  [315, 675, 305, 220],
  [630, 684, 307, 207],
  [971, 635, 261, 288],
  [5, 955, 306, 272],
  [318, 945, 291, 291],
  [620, 937, 316, 301],
  [941, 939, 313, 302],
]
const cache = new Map()
export function sprig(c, i, x, y, w, flip = false) {
  tile(c, 'glimmers', crop[i], i, x, y, w, flip)
}
export function tile(c, name, frame, i, x, y, w, flip = false) {
  const sheet = image(name)
  if (!sheet?.naturalWidth) return
  const [sx, sy, sw, sh] = frame
  const res = w > 90 ? 264 : w > 50 ? 150 : 96
  const key = name + '-' + i + '-' + res
  if (!cache.has(key)) {
    const tile = document.createElement('canvas')
    tile.width = res
    tile.height = Math.round((sh * res) / sw)
    const ctx = tile.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(sheet, sx, sy, sw, sh, 0, 0, tile.width, tile.height)
    cache.set(key, tile)
  }
  c.save()
  c.imageSmoothingEnabled = true
  c.translate(x, y)
  if (flip) c.scale(-1, 1)
  const h = (w * sh) / sw
  c.drawImage(cache.get(key), -w / 2, -h, w, h)
  c.restore()
}
export function haze(c, x, y, r, tint) {
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, tint)
  light.addColorStop(1, tint.slice(0, 7) + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function ground(c, x, y, w) {
  c.save()
  c.translate(x, y)
  c.scale(1, 0.27)
  haze(c, 0, 0, w * 0.63, '#12292adc')
  c.restore()
}
export function fieldProp(c, i, t, w) {
  ground(c, 0, 0, w)
  if (i === 1 || i === 6 || i === 11) haze(c, 0, -13, 22 + 3 * Math.sin(t * 3), '#ffdf67b4')
  const dy = i === 5 ? Math.abs(Math.sin(t * 4)) * 3 : 0
  sprig(c, i, 0, 3 - dy, w)
  if (i === 0 || i === 1 || i === 8) {
    haze(
      c,
      i === 0 ? w * 0.28 : 0,
      -w * (i === 0 ? 0.58 : 0.42),
      w * (0.47 + Math.sin(t * 2) * 0.06),
      '#ffb32f85',
    )
  }
}
export function woodland(c, cx, cy, W, H, t, still, queue) {
  const [l, top, w, h] = groveRect
  const bottom = top + h
  // The path continues under a canopied exit. Fill the space below the
  // painting with distant leaves, then draw the nearest boughs in front.
  if (bottom + cy < H + 72) {
    c.save()
    const fade = c.createLinearGradient(0, bottom - 40, 0, bottom + 45)
    fade.addColorStop(0, '#08342d00')
    fade.addColorStop(1, '#0d3335')
    c.fillStyle = fade
    c.fillRect(l, bottom - 40, w, 265)
    for (let row = 2; row >= 0; row--) {
      for (let j = 0; j < 20; j++) {
        const x = l + j * 90 - row * 30 + Math.sin(j * 51 + row) * 24
        if (x + cx < -130 || x + cx > W + 130) continue
        const u = still ? 0 : (x + cx - W * 0.5) * 0.09 * row
        const y = bottom + 94 + row * 65 + Math.cos(j * 11) * 11
        sprig(c, (j * 7 + row * 13) % 5 ? 14 : 15, x + u, y, 149 + Math.sin(j * 18 + row) * 25, j % 2 === 0)
        if (!row && j % 3 === 0) haze(c, x + u, y - 54, 52, '#93b44033')
      }
    }
    const shade = c.createLinearGradient(0, bottom - 30, 0, bottom + 157)
    shade.addColorStop(0, '#10213300')
    shade.addColorStop(1, '#0c182fcd')
    c.fillStyle = shade
    c.fillRect(l, bottom - 30, w, 260)
    c.restore()
  }
  for (const [px, py] of [
    [48, 496],
    [917, 486],
    [130, 586],
    [824, 599],
    [213, 618],
    [889, 628],
  ]) {
    const pt = grovePoint(px, py)
    const x = pt.x * 24,
      y = pt.y * 24
    if (x + cx < -52 || y + cy < -46 || x + cx > W + 52 || y + cy > H + 53) continue
    for (let j = 0; j < 11; j++) {
      const a = t * 2.7 + j * 3
      c.fillStyle = j % 3 ? '#fffbd9b8' : '#87feefab'
      c.fillRect(
        x + Math.sin(a * 0.5) * 25,
        y + Math.cos(j * 7) * 10 + Math.sin(a) * 2,
        4 + Math.cos(a) * 3,
        1.35,
      )
    }
  }
  // The boughs are not tied to the hero's depth. Their different apparent
  // travel speed comes from the distance to the viewport centre.
  for (const [x, y, size, i] of [
    [-13, -5, 172, 14],
    [1, -7, 141, 15],
    [23, -7.2, 116, 14],
    [35, 0, 152, 15],
    [40, 14, 149, 14],
    [25, 26, 174, 15],
    [-1, 27, 168, 14],
    [-16, 15, 160, 15],
  ]) {
    const u = x * 24,
      v = y * 24
    if (u + cx < -size || v + cy < 0 || u + cx > W + size || v + cy > H + size) continue
    const dx = still ? 0 : (u + cx - W / 2) * 0.085 + Math.sin(t + x) * 2
    const dy = still ? 0 : (v + cy - H / 2) * 0.06
    queue(v, () => sprig(c, i, u + dx, v + dy, size), u + dx, size)
  }
}
