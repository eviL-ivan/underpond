import { groveExit } from './grove.js'
import { porch } from './rooms.js'
import { vertical, destination, wide } from './trails.js'
import { walkBounds } from './village.js'
import { isHike, progress, hikes } from './hikes.js'
import { terrain } from './biomes.js'
import { stamp } from './treasures.js'
import { plant } from './scenery.js'
export const docks = { home: [12, 5.85, 21.3], festival: [12, 2.4, 22.65], glade: [12, 1.95, 21.25] }
export function dockPoint(s, p) {
  const dock = docks[s.zone]
  if (!dock || p.y < 17) return null
  const [x, w, end] = dock
  if (Math.abs(x - p.x) > w) return null
  const top = s.zone === 'home' ? end - 3.1 * ((x - p.x) / w) ** 2 : end
  return { x: p.x, y: Math.min(top, p.y) }
}
// The gate is a landmark on a continuous path. Use the same opening to
// draw the hedges, detect taps and detect walking across either shoulder.
export function openPath(s, gate, y) {
  if (s.zone === 'glade') return y >= 1 && y <= 14
  if (s.zone === 'home' || s.zone === 'festival') return Math.abs(y - gate.y) <= 2.65
  if (s.zone === 'woods') return Math.abs(y - gate.y) < 2.05
  return Math.abs(y - gate.y) < (terrain[s.zone]?.width ?? 2.05)
}
// Side paths use the same gate positions for keyboard, touch and signposts.
// Long trails are measured along their spine, including the vertical stream.
export function through(s, p, dx, dy, objs) {
  if (!destination(s, 'trailWest')) return
  if (isHike(s)) {
    const u = progress(s, p),
      v = s.zone === 'stream' ? -dy : dx
    if ((v < 0 && u <= 0.35) || (v > 0 && u >= hikes[s.zone].length - 0.35))
      return v < 0 ? 'trailWest' : 'trailEast'
    return
  }
  if (s.zone === 'woods') {
    const exit = groveExit(p, dx, dy)
    if (exit) return exit
  }
  if (!dx) return
  const side = dx < 0 ? 'trailWest' : 'trailEast',
    gate = objs.find((o) => o.type === side)
  if (!gate || (p.x - gate.x) * Math.sign(dx) < 0.1) return
  if (openPath(s, gate, p.y)) return side
}
function oval(c, x, y, rx, ry, col) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}
// Render only the shoulders currently near the camera. Leave entrances open.
export function shoreline(c, g, cx, cy, W, H, t, queue) {
  const s = g.s,
    id = s.zone
  if (terrain[id] || isHike(s) || id === 'glade') return
  const [l, r] = walkBounds(s),
    [top, bottom] = vertical(s)
  const dock = docks[id],
    wild = wide(s),
    sand = id === 'beach' || id === 'nursery'
  const garden = wild || id === 'meadow'
  const palette =
    id === 'quarry'
      ? ['#592f2c', '#a95633', '#f09845']
      : id === 'chorus'
        ? ['#103737', '#4b8464', '#e0bc52']
        : id === 'hush'
          ? ['#131120', '#2c2844', '#a7aaaf']
          : id === 'dungeon'
            ? [
                ['#592c23', '#9e5e3b', '#ffc46b'],
                ['#211f49', '#494475', '#8ab7ce'],
                ['#442453', '#9e5192', '#e1bced'],
              ][s.d]
            : ['#142f48', '#38617c', '#7dd4c4']
  function edge(a, b, nx, ny, gap) {
    const size = Math.hypot(a[0] - b[0], a[1] - b[1]),
      count = Math.ceil(size * 1.35)
    for (let i = 0; i <= count; i++) {
      const u = i / count
      const x = a[0] + u * (b[0] - a[0]),
        y = a[1] + u * (b[1] - a[1])
      if (gap?.(x, y)) continue
      const X = Math.round(x * 24),
        Y = Math.round(y * 24)
      if (X + cx < -76 || X + cx > W + 76 || Y + cy < -48 || Y + cy > H + 94) continue
      const v = Math.sin(i * 37.18 + ny * 45 + nx * 73)
      const xx = X + nx * (10 + v * 3),
        yy = Y + ny * (10 + v * 3)
      if (sand || (dock && ny === 1)) {
        // Keep the illustrated waterfront visible through broken foam and plants.
        const sy = yy + Math.sin(t * 1.7 + x * 0.9) * 2
        oval(c, xx, sy, 19, 10, '#19585b4f')
        oval(c, xx - nx * 7, sy - ny * 7, 7 + v * 4, 1.4, '#e1fff2a1')
        if (i % 3 === 0) plant(c, sand ? 6 : 5, xx + nx * 8, yy + ny * 15, 33 + v * 7)
      } else if (garden) {
        const shade = id === 'orchid'
        oval(c, xx, yy, 18, 11, '#14393165')
        const index =
          i % 9 === 0 && id !== 'meadow' ? (shade ? 1 : 0) : v > 0.45 ? 4 : shade && v < -0.6 ? 3 : 2
        const w = index < 2 ? 110 + v * 22 : 39 + v * 10
        const foot = yy + (ny > 0 ? 13 : 7)
        queue(foot, () => plant(c, index, xx + nx * 8, foot, w), xx, w)
      } else {
        const [shadow, stone, light] = palette
        if (id === 'quarry' || id === 'hush') {
          oval(c, xx, yy, 14, 9, shadow + '82')
          const size = 29 + v * 7
          queue(yy + 10, () => stamp(c, 'stone', size, xx, yy + 10), xx, size)
        } else {
          c.save()
          c.globalAlpha = 0.62
          c.fillStyle = shadow
          c.fillRect(xx - 12, yy - 12, 24, 24)
          c.fillStyle = stone
          c.fillRect(xx - 11, yy - 12, 22, 18)
          c.fillStyle = light
          c.fillRect(xx - 10, yy - 12, 20, 2)
          c.restore()
        }
        if (i % 6 === 2 && id !== 'quarry') {
          c.fillStyle = shadow
          c.fillRect(xx - 5, yy - 28, 10, 23)
          c.fillStyle = light
          c.fillRect(xx - 3, yy - 26, 6, 9)
          oval(c, xx, yy - 21, 16, 16, light + '31')
        }
      }
    }
  }
  const gates = g.objs.filter((o) => o.type === 'trailWest' || o.type === 'trailEast')
  const door = (x, y) => gates.some((o) => Math.abs(o.x - x) < 2 && openPath(s, o, y))
  const south = (x) => dock && Math.abs(x - dock[0]) < dock[1] + 0.3
  edge(
    [l, top],
    [r, top],
    0,
    -1,
    (x) => (id === 'glade' && x >= 27) || porch[id]?.some(([, px]) => Math.abs(x - px) < 2.45),
  )
  edge([l, bottom], [r, bottom], 0, 1, south)
  if (id !== 'meadow' || l === 2) edge([l, top], [l, bottom], -1, 0, door)
  if (id !== 'meadow' || r === 22) edge([r, top], [r, bottom], 1, 0, door)
}
