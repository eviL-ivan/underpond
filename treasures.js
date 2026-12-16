// The same cell represents each discovery in the world, crafting list and backpack.
const art = {
  croakers: ['temple', 'portal', 'statue', 'ghost', 'chorister', 'king', 'shade', 'eye', 'queen'],
  airway: ['airport', 'plane', 'skyTower', 'ramenBar', 'tech', 'boutiqueSky', 'ramen', 'battery', 'goggles'],
  veins: [
    'palladium',
    'mercury',
    'gold',
    'mithril',
    'titanium',
    'orichalcum',
    'obsidian',
    'minecart',
    'compass',
    'hourglass',
    'plume',
    'ember',
    'aegis',
    'signet',
    'sunpin',
    'shard',
  ],
  harvest: [
    'copper',
    'iron',
    'moon',
    'stone',
    'reed',
    'berry',
    'kiln',
    'rushes',
    'cBar',
    'iBar',
    'mBar',
    'shell',
    'bun',
    'soup',
    'pie',
    'cache',
  ],
  regalia: [
    'wand',
    'chime',
    'kite',
    'mantle',
    'coat',
    'rain',
    'stars',
    'shroud',
    'pick1',
    'pick2',
    'rod',
    'boat',
    'hat',
    'letter',
    'note',
    'pearl',
  ],
  buildings: ['ferry', 'post', 'choir'],
}
const sheets = {},
  indices = new Map()
for (const [sheet, ids] of Object.entries(art)) {
  const columns = sheet === 'buildings' ? 2 : ['croakers', 'airway'].includes(sheet) ? 3 : 4
  if (typeof Image !== 'undefined') {
    const img = (sheets[sheet] = new Image())
    img.src = './assets/' + sheet + '.webp'
  }
  ids.forEach((id, i) => indices.set(id, { sheet, x: i % columns, y: Math.floor(i / columns), columns }))
}
export function itemArt(id) {
  const tile = indices.get(id)
  if (!tile) return ''
  const { sheet, x, y, columns: n } = tile
  return (
    '<i class="tileArt" aria-hidden="true" style="background-image:url(assets/' +
    sheet +
    '.webp);background-size:' +
    100 * n +
    '%;background-position:' +
    (x * 100) / (n - 1) +
    '% ' +
    (y * 100) / (n - 1) +
    '%"></i>'
  )
}
export function stamp(c, key, w, x = 0, y = 0) {
  const tile = indices.get(key)
  if (!tile) return false
  const img = sheets[tile.sheet]
  if (!img?.naturalWidth) return false
  const cell = img.naturalWidth / tile.columns
  c.save()
  c.imageSmoothingEnabled = true
  const xs = tile.sheet === 'croakers' ? [0, 0.332, 0.647, 1] : null
  const left = xs ? xs[tile.x] * img.naturalWidth : tile.x * cell
  const cw = xs ? xs[tile.x + 1] * img.naturalWidth - left : cell
  const ys =
    tile.sheet === 'croakers' ? [0, 0.315, 0.645, 1] : tile.sheet === 'airway' ? [0, 0.315, 0.655, 1] : null
  const top = ys ? ys[tile.y] * img.naturalHeight : tile.y * cell
  const h = ys ? ys[tile.y + 1] * img.naturalHeight - top : cell
  c.drawImage(img, left, top, cw, h, x - w / 2, y - w * 0.88, w, w)
  c.restore()
  return true
}
const spans = {
  gold: 40,
  mercury: 41,
  palladium: 42,
  titanium: 44,
  orichalcum: 42,
  obsidian: 45,
  mithril: 43,
  minecart: 52,
  copper: 37,
  iron: 40,
  moon: 41,
  stone: 35,
  reed: 40,
  berry: 37,
  rushes: 47,
  hat: 32,
  letter: 31,
  note: 35,
  fishing: 33,
}
export const resourceWidth = (k) => spans[k]
export function drawFind(c, k, t, work) {
  const w = spans[k]
  if (!w && k !== 'pie') return false
  c.save()
  c.fillStyle = '#182a3359'
  c.beginPath()
  c.ellipse(0, 0, (w || 46) * 0.37, 4, 0, 0, Math.PI * 2)
  c.fill()
  if (k === 'pie') {
    const ok = stamp(c, 'pie', 27, -9, -3) && stamp(c, 'pie', 26, 9, 0)
    c.restore()
    return ok
  }
  if (k === 'reed' || k === 'rushes') c.transform(1, 0, 0.065 * Math.sin(t * 2.7), 1, 0, 0)
  const ore = [
    'copper',
    'iron',
    'moon',
    'gold',
    'palladium',
    'mercury',
    'mithril',
    'titanium',
    'orichalcum',
    'obsidian',
  ].indexOf(k)
  if (work) {
    const impact = Math.max(0, 1 - work.t / 0.22)
    c.translate(2 * impact * Math.sin(t * 62), 0)
    c.scale(1 - work.n * 0.085, 1 - work.n * 0.12)
  }
  const done = stamp(
    c,
    k === 'fishing' ? 'rod' : k,
    w,
    0,
    ['hat', 'letter', 'note'].includes(k) ? -4 + Math.sin(t * 3) * 2 : 0,
  )
  if (ore >= 0) {
    const phase = (t * 0.65 + ore * 0.23) % 1
    c.globalAlpha = Math.pow(Math.sin(Math.PI * phase), 6)
    c.fillStyle = '#ffffe5'
    c.fillRect(-6, -w * 0.58, 9, 1.3)
    c.fillRect(-2, -w * 0.58 - 4, 1.3, 9)
  }
  if (k === 'rushes')
    for (let j = 0; j < 7; j++) {
      c.fillStyle = '#fff9a6'
      c.fillRect(17 * Math.sin(j + t), -25 + 13 * Math.cos(j + t * 2), 2, 2)
    }
  c.restore()
  return done
}
export function furnace(c, w, t) {
  if (!stamp(c, 'kiln', w)) return false
  c.save()
  const y = -w * 0.19
  const glow = c.createRadialGradient(0, y, 1, 0, y, w * 0.31)
  glow.addColorStop(0, '#fffa8eef')
  glow.addColorStop(0.4, '#ff9b2b95')
  glow.addColorStop(1, '#ff6a0900')
  c.globalAlpha = 0.7 + 0.18 * Math.sin(t * 11) + 0.09 * Math.sin(t * 17)
  c.fillStyle = glow
  c.fillRect(-w * 0.35, y - w * 0.36, w * 0.7, w * 0.7)
  for (let i = 0; i < 5; i++) {
    const a = (t * 0.63 + i * 0.2) % 1
    c.globalAlpha = Math.sin(a * Math.PI)
    c.fillStyle = i % 2 ? '#ffcd52' : '#fff4c4'
    c.fillRect(Math.sin(i + t * 2) * w * 0.15 + 1, -w * (0.74 + a * 0.33), 1.6, 1.6)
  }
  c.restore()
  return true
}
