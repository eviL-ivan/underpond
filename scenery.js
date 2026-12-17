import { hikes, point, radius, extent } from './hikes.js'
const atlas = typeof Image === 'undefined' ? null : new Image()
if (atlas) atlas.src = './assets/nature.webp'
export function plant(c, index, x, y, w) {
  if (!atlas?.naturalWidth) return
  const cell = atlas.naturalWidth / 3
  c.save()
  c.imageSmoothingEnabled = true
  c.drawImage(
    atlas,
    (index % 3) * cell,
    Math.floor(index / 3) * cell,
    cell,
    cell,
    x - w / 2,
    y - w * 0.88,
    w,
    w,
  )
  c.restore()
}
// Keep a single static landscape, regenerated when entering another route.
// The camera only blits the visible rectangle on each frame.
let cache
function landscape(s, grass) {
  const id = s.zone,
    water = id === 'stream',
    length = hikes[id].length
  const [x0, y0, w, h] = extent(s)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d', { alpha: false })
  c.translate(-x0, -y0)
  const at = (u, delta) => {
    const p = point(s, u, delta)
    return [p.x * 24, p.y * 24]
  }
  let seed = water ? 981 : 211
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function boundary(extra) {
    c.beginPath()
    for (let n = -18; n <= length + 18; n += 0.5)
      c.lineTo(...at(n, radius(s, n) + extra + 0.15 * Math.sin(n * 2)))
    for (let n = length + 18; n >= -18; n -= 0.5)
      c.lineTo(...at(n, -radius(s, n) - extra + 0.15 * Math.sin(n * 3)))
    c.closePath()
  }
  c.fillStyle = water ? '#0c6171' : '#154033'
  c.fillRect(x0, y0, w, h)
  if (water) {
    for (const [extra, color] of [
      [4.5, '#167f89'],
      [2.2, '#27a49b'],
      [1.2, '#78d8ac'],
      [0.76, '#e3f7ac'],
      [0.54, '#937143'],
    ]) {
      boundary(extra)
      c.fillStyle = color
      c.fill()
    }
  }
  if (water) {
    for (let i = 0; i < 15000; i++) {
      c.fillStyle = ['#7bfff131', '#00455d61', '#8ed8ac30'][i % 3]
      c.fillRect(x0 + rand() * w, y0 + rand() * h, rand() * 30 + 2, 1 + rand() * 3)
    }
    for (let i = 0; i < 510; i++) {
      const n = rand() * length
      const [x, y] = at(n, (i % 2 ? 1 : -1) * (radius(s, n) + 1 + rand() * 2))
      c.fillStyle = i % 3 ? '#ffe89a59' : '#083e524a'
      c.beginPath()
      c.ellipse(x, y, rand() * 6 + 2, rand() * 3 + 1, 0, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.save()
  boundary(0.4)
  c.clip()
  // Mirrored swatches from the location's grassy clearing keep the joins continuous.
  for (let i = 0; i * 360 < w; i++)
    for (let j = 0; j * 240 < h; j++) {
      c.save()
      c.translate(x0 + i * 360 + (i % 2) * 360, y0 + j * 240 + (j % 2) * 240)
      c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1)
      // Never sample the baked footpaths in the centre of the forest.
      if (water) c.drawImage(grass, 510, 246, 360, 195, 0, 0, 360, 240)
      else {
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 2; b++) {
            c.save()
            c.translate(120 * (a + (a % 2)), 120 * (b + (b % 2)))
            c.scale(a % 2 ? -1 : 1, b % 2 ? -1 : 1)
            c.drawImage(grass, 304, 285, 126, 126, 0, 0, 120, 120)
            c.restore()
          }
      }
      c.restore()
    }
  for (let i = -16; i <= length + 16; i += 0.17) {
    const width = 1.36 + 0.2 * Math.sin(i * 0.48)
    const p = at(i, Math.sin(i * 0.57) * 0.22)
    c.fillStyle = water ? '#dbb571aa' : '#d6a7579b'
    c.beginPath()
    c.arc(...p, width * 21 + rand() * 6, 0, Math.PI * 2)
    c.fill()
  }
  for (let i = 0; i < 5300; i++) {
    const u = rand() * (length + 28) - 14
    const [x, y] = at(u, (rand() - 0.5) * 3.2)
    c.fillStyle = ['#fff1a16e', '#bb74343d', '#82583045'][i % 3]
    c.fillRect(x, y, 2 + rand() * 6, 1 + rand() * 3)
  }
  c.restore()
  const plants = []
  function add(i, u, d, size) {
    const [x, y] = at(u, d)
    plants.push([i, x, y, size])
  }
  for (const sign of [-1, 1]) {
    if (!water) {
      for (let j = 0; j < 5; j++)
        for (let u = -16; u < length + 18; u += 2.9 + rand() * 1.7) {
          const edge = radius(s, u) + 1.4
          const v = sign * (edge + j * 4 + rand() * 1.2) + (sign > 0 ? 3.5 : 0)
          add(rand() < 0.38 ? 1 : 0, u, v, 135 + rand() * 80)
        }
    }
    for (let u = -14; u < length + 14; u += 1.2 + rand() * 1.7) {
      const edge = radius(s, u)
      if (water) {
        add(rand() < 0.6 ? 5 : 4, u, sign * (edge + 1.1), 34 + rand() * 30)
        if (rand() < 0.65) add(6, u, sign * (edge + 3.1 + rand() * 5), 28 + rand() * 35)
      } else {
        const i = [2, 2, 3, 4][Math.floor(rand() * 4)]
        add(i, u, sign * (edge + (sign > 0 ? 2.45 : 0.66)), 48 + rand() * 42)
      }
    }
  }
  if (water) for (const u of [7, 33, 61, 92]) add(7, u, (u % 3 ? 1 : -1) * (radius(s, u) + 3.6), 130)
  plants.sort((a, b) => a[2] - b[2]).forEach((args) => plant(c, ...args))
  return { id, canvas, ready: !!atlas.naturalWidth }
}
export function drawTrail(c, s, bg, cx, cy, w, h, t) {
  if (cache?.id !== s.zone || (!cache.ready && atlas.naturalWidth)) cache = landscape(s, bg)
  const [x, y] = extent(s)
  c.drawImage(cache.canvas, -cx - x, -cy - y, w, h, -cx, -cy, w, h)
  const water = s.zone === 'stream'
  if (water) {
    for (let i = 0; i < 40; i++) {
      const u = (i * 17.82 + t * (i % 2 ? 0.64 : 0.44)) % hikes.stream.length
      const p = point(s, u, (i % 2 ? 1 : -1) * (radius(s, u) + 2.4 + Math.sin(t + i) * 0.5))
      const xx = p.x * 24,
        yy = p.y * 24
      if (yy + cy < -16 || yy + cy > h + 16) continue
      c.fillStyle = '#06374a87'
      c.beginPath()
      c.ellipse(xx, yy, 2.4, 6, 0, 0, Math.PI * 2)
      c.fill()
      c.fillRect(xx + Math.sin(t * 7 + i) * 2 - 2, yy + 5, 4, 4)
      c.fillStyle = '#ffee807a'
      c.fillRect(xx - 1, yy - 3, 2, 4)
    }
  }
  for (let i = 0; i < 70; i++) {
    const xx = ((i * 383) % 1350) - 200,
      yy = ((i * 149) % 720) - 95
    const xx1 = water ? xx : (i * 631) % 3220,
      yy1 = water ? 450 - ((i * 443) % 2920) : yy
    const edge = Math.sin(i + t)
    c.globalAlpha = 0.5 + 0.4 * edge
    c.fillStyle = water ? '#b8fff6' : '#fff893'
    c.fillRect(xx1 + edge * 6, yy1 + Math.cos(i + 0.7 * t) * 5, water ? 8 : 3, 2)
  }
  c.globalAlpha = 1
}
