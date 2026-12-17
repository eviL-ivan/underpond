import { fieldProp, ground } from './glimmers.js'
import { eveningSizes } from './evening-art.js'
import { windSizes } from './wind-art.js'
import { porch } from './rooms.js'
import { isRegion } from './loot.js'
import { abyssSprites } from './abyss.js'
import { landmarks } from './tokyo.js'
import { furnace, resourceWidth, stamp } from './treasures.js'
import { destination, isWild } from './trails.js'
// The same landmark represents a destination on the map, in the world and on arrival.
const atlas = {
  quarry: 0,
  bridge: 1,
  home: 2,
  ferry: 9,
  post: 10,
  choir: 11,
  kiln: 12,
  boat: 2,
  door: 2,
  mill: 3,
  archive: 4,
  tower: 5,
  festival: 6,
  glade: 7,
  beach: 8,
  tavern: 13,
  boutique: 14,
  bog: 15,
  garden: 16,
  observatory: 17,
  bakery: 18,
  meadow: 19,
  wagon: 20,
  board: 21,
  fern: 23,
  stream: 24,
  nest: 22,
  woods: 23,
  reeds: 24,
  honey: 25,
  shelter: 26,
  moonDoor: 27,
  cache: 28,
  sign: 29,
  glasshouse: 30,
}
const colours = [
  '#ffaf58',
  '#68ffde',
  '#ffed95',
  '#ffbd5b',
  '#68f5ff',
  '#e1b0ff',
  '#ffe787',
  '#e9ff82',
  '#ffbeab',
]
const cache = []
const sheet = typeof Image === 'undefined' ? null : new Image()
const wild = typeof Image === 'undefined' ? null : new Image()
if (wild) wild.src = './assets/wild.webp'
const shops = typeof Image === 'undefined' ? null : new Image()
if (shops) shops.src = './assets/town.webp'
const houses = typeof Image === 'undefined' ? null : new Image()
if (houses) houses.src = './assets/buildings.webp'
if (sheet) sheet.src = './assets/entrances.webp'
export function entrance(s, k) {
  const road = destination(s, k)
  if (road) return atlas[road]
  if (k === 'exit') return 3 + s.d
  if (k === 'back') {
    if (isRegion(s) || s.zone === 'quarry') return atlas.quarry
    if (s.zone === 'dungeon') return 3 + s.d
    if (s.zone === 'chorus' || s.zone === 'hush') return atlas.moonDoor
  }
  if (k === 'back' && isWild(s)) return atlas.sign
  if (k === 'back' && s.zone === 'meadow') return s.villageFrom === 'festival' ? 6 : 2
  if (k === 'back') return s.shoreFrom === 'festival' ? 6 : 2
  return Object.hasOwn(atlas, k) ? atlas[k] : -1
}
export function entranceSize(s, k) {
  if (k === 'cache') return 34
  if (k === 'glasshouse' || k === 'shelter') return 66
  if (k === 'nest') return 61
  if (k === 'board') return 39
  if (k === 'wagon') return 49
  if (atlas[k] >= 13 && atlas[k] <= 18) return 64
  if (k === 'post') return 37
  if (k === 'choir' || k === 'ferry') return 55
  if (k === 'kiln') return 57
  if (k === 'door') return 25
  if (k === 'back' || k === 'boat') return 42
  if (k === 'exit' && s.room === 3) return 61
  return 53
}
export function onEntrance(s, o, x, y) {
  if (o.type === 'ranger') return Math.abs(o.x - x) < 1.9 && y < o.y + 0.9 && y > o.y - 4.9
  const size = windSizes[o.type] || eveningSizes[o.type]
  if (size) return Math.abs(o.x - x) < size / 44 && y > o.y - size / 20 && y < o.y + 0.3
  if (o.type === 'cottage') return Math.abs(o.x - x) < 2 && y > o.y - 4 && y < o.y + 0.4
  if (o.piece) return Math.abs(o.x - x) < 1.24 && y > o.y - 2.52 && y < o.y + 0.3
  if (o.sprite !== undefined || o.type === 'smithHouse' || porch[s.zone]?.some(([k]) => k === o.type))
    return (
      Math.abs(o.x - x) < (o.sprite !== undefined ? 1.25 : 1.9) &&
      y > o.y - (o.sprite !== undefined ? 2.45 : 5) &&
      y < o.y + 0.4
    )
  if (o.type === 'host' || o.type === 'guest') return Math.abs(o.x - x) < 0.9 && y < o.y && y > o.y - 1.6
  if (abyssSprites[o.type])
    return (
      Math.abs(o.x - x) < abyssSprites[o.type] / 45 && y > o.y - abyssSprites[o.type] / 24 && y < o.y + 0.3
    )
  if (landmarks[o.type])
    return Math.abs(o.x - x) < landmarks[o.type] / 43 && y > o.y - landmarks[o.type] / 25 && y < o.y + 0.35
  if (resourceWidth(o.type))
    return Math.abs(x - o.x) < 0.84 && y <= o.y && y > o.y - resourceWidth(o.type) * 0.041
  if (o.type === 'snail') return Math.abs(o.x - x) < 1.6 && y > o.y - 3.1 && y < o.y + 0.3
  if (entrance(s, o.type) < 0) return false
  const w = (entranceSize(s, o.type) * 1.21) / 24
  return Math.abs(x - o.x) < w * 0.5 && y >= o.y - w * 0.9 && y < o.y + 0.3
}
function sprite(i) {
  const source = i >= 22 ? wild : i >= 13 ? shops : i >= 9 ? houses : sheet
  if (!source?.naturalWidth) return null
  if (cache[i]) return cache[i]
  const columns = i >= 13 ? 3 : i >= 9 ? 2 : 3,
    num = i >= 22 ? i - 22 : i >= 13 ? i - 13 : i >= 9 ? i - 9 : i,
    n = source.naturalWidth / columns
  const tile = document.createElement('canvas')
  tile.width = tile.height = n
  const ctx = tile.getContext('2d')
  if (i >= 13) {
    // The arch is a little wider than its neighbours.
    const w = source.naturalWidth,
      h = source.naturalHeight
    const row = Math.floor(num / 3),
      col = num % 3
    const xs = i >= 22 ? [0, 0.343, 0.669, 1] : row === 2 ? [0, 0.363, 0.667, 1] : [0, 0.334, 0.666, 1]
    const ys = i >= 22 ? [0, 0.324, 0.647, 1] : [0, 0.323, 0.654, 0.983]
    ctx.drawImage(
      source,
      xs[col] * w,
      ys[row] * h,
      (xs[col + 1] - xs[col]) * w,
      (ys[row + 1] - ys[row]) * h,
      0,
      0,
      n,
      n,
    )
  } else ctx.drawImage(source, (num % columns) * n, Math.floor(num / columns) * n, n, n, 0, 0, n, n)
  if (i >= 9) {
    cache[i] = tile
    return tile
  }
  // Key the pale, translucent packing matte around the dark pixel outlines.
  // Enclosed highlights in the portals must remain visible.
  const frame = ctx.getImageData(0, 0, n, n),
    rgba = frame.data
  const pending = [],
    seen = new Uint8Array(n * n)
  function visit(pixel) {
    const k = pixel * 4,
      a = rgba[k + 3]
    if (seen[pixel]) return
    seen[pixel] = 1
    if (a < 215 || Math.min(rgba[k], rgba[k + 1], rgba[k + 2]) > 173) {
      rgba[k + 3] = 0
      pending.push(pixel)
    }
  }
  for (let x = 0; x < n; x++) {
    visit(x)
    visit((n - 1) * n + x)
    visit(x * n)
    visit(x * n + n - 1)
  }
  while (pending.length) {
    const p = pending.pop()
    if (p % n) visit(p - 1)
    if (p % n < n - 1) visit(p + 1)
    if (p >= n) visit(p - n)
    if (p < n * (n - 1)) visit(p + n)
  }
  ctx.putImageData(frame, 0, 0)
  cache[i] = tile
  return tile
}
export function drawEntrance(c, s, k, t, near, locked, calm) {
  if (k === 'back' && isWild(s)) {
    fieldProp(c, 2, t, 40)
    return true
  }
  if (k === 'back' && s.zone === 'chorus' && stamp(c, 'temple', 43)) return true
  if (k === 'back' && s.zone === 'hush' && stamp(c, 'portal', 40)) return true
  if (k === 'kiln' && furnace(c, entranceSize(s, k), t)) return true
  const i = entrance(s, k),
    img = sprite(i),
    w = entranceSize(s, k)
  if (!img) return false
  c.save()
  const x = -w / 2,
    y = -w + 6,
    col = colours[i] || '#ffcb69'
  if ((i === 2 || i === 9) && !calm) c.translate(0, 1.3 * Math.sin(t * 2.7))
  c.globalAlpha *= locked ? 0.76 : 1
  c.imageSmoothingEnabled = true
  ground(c, 0, 2, w * 0.87)
  c.drawImage(img, x, y, w, w)
  c.imageSmoothingEnabled = false
  c.globalAlpha = 1
  if (locked) {
    c.fillStyle = '#192137'
    c.fillRect(-6, -19, 12, 10)
    c.strokeStyle = '#192137'
    c.lineWidth = 5
    c.beginPath()
    c.arc(0, -18, 3.5, Math.PI, 0)
    c.stroke()
    c.lineWidth = 2
    c.strokeStyle = '#ffda91'
    c.stroke()
    c.fillStyle = '#ffb564'
    c.fillRect(-5, -18, 10, 8)
    c.fillStyle = '#693738'
    c.fillRect(-1, -16, 2, 4)
  } else if (i === 10 && s.letters > 0) {
    c.fillStyle = '#ffde68'
    c.fillRect(6, -32, 9, 7)
    c.fillStyle = '#722e28'
    c.fillRect(9, -31, 2, 4)
  } else if (k !== 'door' && (i < 9 || i >= 22 || near || i === 12)) {
    const glow = c.createRadialGradient(0, -w * 0.31, 0, 0, -w * 0.31, w * 0.41)
    glow.addColorStop(0, col + (near ? '95' : '46'))
    glow.addColorStop(1, col + '00')
    c.fillStyle = glow
    c.fillRect(x, y, w, w + 4)
    for (let j = 0; j < (near ? 8 : 3); j++) {
      const a = (t * 0.42 + j * 0.381) % 1
      const px = Math.round(Math.sin(j * 23 + t * 0.9) * w * 0.29),
        py = -Math.round((a * 0.63 + 0.11) * w)
      c.globalAlpha = Math.sin(a * Math.PI)
      c.fillStyle = col
      c.fillRect(px - 1, py, 3, 1)
      c.fillRect(px, py - 1, 1, 3)
    }
  }
  c.restore()
  return true
}
