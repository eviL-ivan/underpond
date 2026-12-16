import { pieces, atSquare } from './cottage.js'

const images = new Map()
export function image(id) {
  if (!images.has(id) && typeof Image !== 'undefined') {
    const img = new Image()
    img.src = './assets/' + id + '.webp'
    images.set(id, img)
  }
  return images.get(id)
}
const sprites = Object.keys(pieces)
export function spritePos(i, n) {
  return ((i % n) * 100) / (n - 1) + '% ' + (Math.floor(i / n) * 100) / (n - 1) + '%'
}
function tile(c, im, i, n, size) {
  if (!im?.naturalWidth) return
  const side = im.naturalWidth / n
  c.drawImage(
    im,
    (i % n) * side + 3,
    Math.floor(i / n) * side + 3,
    side - 6,
    side - 6,
    -size / 2,
    -size,
    size,
    size,
  )
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}
function glint(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, '#ffb93d00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
export function facade(c, front, t) {
  ellipse(c, 0, -6, 39, 9, '#301e425c')
  tile(c, image('homestead'), front, 2, 88)
  for (let i = 0; i < 5; i++) {
    const a = i * 13.8 + t * 1.1,
      x = 36 * Math.cos(a * 0.5),
      y = -41 + Math.sin(a * 0.7) * 26
    glint(c, x, y, 7, '#ffdc87ac')
    ellipse(c, x, y, 0.9, 0.9, '#fff6b8')
  }
}
export function drawPiece(c, id, t, on = true) {
  ellipse(c, 0, -4, 20, 5, '#301e4252')
  tile(c, image('keepsakes'), sprites.indexOf(id), 4, 54)
  if (id === 'tea' || id === 'ramen' || id === 'tank') {
    const water = id === 'tank'
    for (let i = 0; i < 4; i++) {
      const k = (i * 0.25 + t * 0.46) % 1
      const x = (i % 2 ? 7 : -9) + 2 * Math.cos(k * 7 + i)
      ellipse(
        c,
        x,
        (water ? -14 : -32) - k * 20,
        0.6 + k,
        water ? 0.8 + k : 1 + 2 * k,
        water ? '#dbffffb5' : '#fffce192',
      )
    }
  }
  if (on && (id === 'fire' || id === 'moon'))
    glint(c, 0, -24, 36 + 3 * Math.sin(t * 7), id === 'fire' ? '#ff8b29a6' : '#fff9bfd0')
  if (id === 'trophy' || id === 'scope' || id === 'box') {
    const k = (t * 0.41) % 1
    c.fillStyle = '#fffdce'
    const x = 9 * Math.cos(t * 2),
      y = -35 - k * 10,
      r = Math.sin(Math.PI * k) * 4
    c.fillRect(x - 1, y - r, 2, r * 2)
    c.fillRect(x - r, y - 1, r * 2, 2)
  }
}
export function carpet(c, i) {
  if (!i) return
  c.save()
  c.scale(1, 0.62)
  const [border, thread, base] = [
    null,
    ['#884221', '#ffdd8f', '#5b9c68'],
    ['#8c3549', '#ffdc99', '#e77677'],
    ['#44305d', '#f6bd65', '#333976'],
    ['#205368', '#ffe295', '#309497'],
  ][i]
  ellipse(c, 0, 3, 68, 65, '#31172e4a')
  for (const [j, color] of [border, thread, base].entries()) ellipse(c, 0, 0, 67 - j * 4, 63 - j * 4, color)
  c.save()
  for (let n = 0; n < 36; n++) {
    c.rotate(Math.PI / 18)
    ellipse(c, 0, 49, 1.9, 1.9, thread)
  }
  c.restore()
  if (i === 1) {
    for (let n = 0; n < 10; n++) {
      c.rotate(Math.PI / 5)
      ellipse(c, 0, 24, 7, 15, '#fff4cf')
    }
    ellipse(c, 0, 0, 13, 13, '#ffb53d')
  } else if (i === 2) {
    c.fillStyle = '#fff0c1'
    c.fill(new Path2D('M0 34L-28 6C-51 -19 -20 -42 0 -21C20 -42 51 -19 28 6Z'))
  } else if (i === 3) {
    c.beginPath()
    for (const [x, y] of [
      [-32, 15],
      [-22, -14],
      [-7, -5],
      [14, -26],
      [32, 0],
      [17, 25],
    ])
      c.lineTo(x, y)
    c.strokeStyle = thread
    c.lineWidth = 2
    c.stroke()
    for (const [x, y] of [
      [-32, 15],
      [-22, -14],
      [-7, -5],
      [14, -26],
      [32, 0],
      [17, 25],
    ])
      ellipse(c, x, y, 4, 4, '#ffffcb')
  } else {
    for (const color of ['#ff9149', '#fff1d2']) {
      c.rotate(Math.PI)
      c.fillStyle = color
      c.fill(new Path2D('M22 22 Q-2 2 6 -18 Q14 -39 28 -21 Q36 -8 19 10 L34 20 L24 19 L19 30Z'))
      ellipse(c, 17, -17, 2, 3, '#462533')
      ellipse(c, 18, -6, 6, 6, '#e45c36')
    }
  }
  c.restore()
}
// Both preview and world draw in the same 24-pixel tile coordinates.
export function trim(c, room, t) {
  const h = room.home
  const { x, y } = atSquare(7, h.wall)
  c.save()
  c.translate(x * 24, y * 24)
  carpet(c, h.rug)
  c.restore()
  if (!h.lights) return
  const [l, top, w, height] = room.floor.rect
  c.save()
  c.beginPath()
  for (let i = 0; i <= 24; i++)
    c.lineTo(l + (w * i) / 24, top + height * (0.085 + 0.074 * Math.abs(Math.sin((Math.PI * i) / 12))))
  c.strokeStyle = '#553142'
  c.lineWidth = 3
  c.stroke()
  for (let i = 1; i < 24; i += 2) {
    const px = l + (w * i) / 24,
      py = top + height * (0.085 + 0.074 * Math.abs(Math.sin((Math.PI * i) / 12))) + 5
    glint(c, px, py, 22 + 5 * Math.sin(i + t * 2), '#ffd456d9')
    ellipse(c, px, py, 4, 6, i % 4 === 1 ? '#fff5b1' : '#ffb891')
  }
  c.restore()
}
