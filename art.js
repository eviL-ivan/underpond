import { eveningSizes, eveningTile, eveningItem, eveningAir } from './evening-art.js'
import { isRamble } from './ramble.js'
import { sprig, fieldProp, woodland } from './glimmers.js'
import { sticker, underground, cartTrack, sky, skyMargin, windSizes, windItem } from './wind-art.js'
import { hall, paintHall } from './arenas.js'
import { isVenue, drawDecor, roomBackdrop } from './rooms.js'
import { depthQueue, stage } from './layers.js'
import { shoreline } from './edges.js'
import { abyssSprites } from './abyss.js'
import { landmarks, drawSky, avenues } from './tokyo.js'
import { regions, isRegion } from './loot.js'
import { drawTerrain } from './biomes.js'
import { drawFind, resourceWidth, stamp } from './treasures.js'
import { plant, drawTrail } from './scenery.js'
import { isHike, hikes } from './hikes.js'
import { pets } from './pets.js'
import { cameraFrame, scenery, wide, destination, trips, wandering } from './trails.js'
// Pixel art drawn at a constant virtual resolution, independently of display density.
import { labelOffset, visibility, approach, clearance } from './captions.js'
import { skins, routes } from './hero.js'
import { banks } from './village.js'
import { blue, expedition, guardian } from './trials.js'
import { entrance, entranceSize, drawEntrance } from './passages.js'
import { lockExit, objective, clamp, dist, roomId } from './world.js'
import { labels, metals, relics, npcs, buildings } from './content.js'
import { validPlot, sites } from './rules.js'
let c
const U = 24,
  ink = '#172c37',
  gold = '#ffd46b',
  white = '#fff7d0',
  green = '#abe441'
function box(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(Math.round(x), Math.round(y), w, h)
}
function oval(x, y, w, h, col) {
  c.fillStyle = col
  for (let j = -Math.floor(h); j <= h; j++) {
    let l = Math.round(w * Math.sqrt(Math.max(0, 1 - (j * j) / (h * h + 0.01))))
    c.fillRect(Math.round(x) - l, Math.round(y) + j, l * 2 + 1, 1.22)
  }
}
function ring(x, y, r, col, w = 1) {
  c.strokeStyle = col
  c.lineWidth = w
  c.beginPath()
  c.ellipse(x, y, r, r * 0.65, 0, 0, Math.PI * 2)
  c.stroke()
}
function stand(x, y, scale, fn) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(scale, scale)
  fn()
  c.restore()
}
function print(txt, x, y, color = white, size = 8, bg = true) {
  c.save()
  c.font = '900 ' + size + 'px Nunito, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  let w = Math.ceil(c.measureText(txt).width / 2) + 4
  if (bg) {
    box(x - w, y - size / 2 - 2, w * 2, size + 5, '#132b38ec')
    box(x - w + 1, y + size / 2 + 3, w * 2 - 2, 1, '#0e202e')
  }
  c.fillStyle = color
  c.fillText(txt, Math.round(x), Math.round(y) + 1)
  c.restore()
}
function shadow(w) {
  oval(0, 0, w, Math.floor(w * 0.4), '#16213561')
}
function frog(kind, phase, dir = 1, coat = '', weapon = '', hat = '', profile, motion = {}) {
  const hero = kind === 'pip' || kind === 'twin'
  const skin =
    hero && profile
      ? skins[profile.skin][kind === 'twin' ? 2 : 1]
      : hero
        ? kind === 'twin'
          ? '#65e5cd'
          : '#acf240'
        : kind === 'klepa'
          ? '#ffcd72'
          : kind === 'dot'
            ? '#ffba87'
            : kind === 'tad'
              ? '#73ded5'
              : kind === 'smith'
                ? '#ffab60'
                : kind === 'moss'
                  ? '#9ae172'
                  : '#b7d2ab'
  const scarf =
    kind === 'twin' ? '#69bfff' : kind === 'granny' ? '#bb8bd8' : kind === 'tad' ? '#f77751' : '#ffb52e'
  c.save()
  c.scale(dir, 1)
  const {
    step = 0,
    walk = false,
    jump = 0,
    land = 0,
    inflate = 0,
    reach = 0,
    mine = 0,
    carry,
    look = 0,
  } = motion
  const stride = walk ? Math.sin(step) : 0
  const lift = walk ? Math.abs(stride) * 2 : 0
  const breath = Math.sin(phase)
  const bob = breath * 0.76 - lift * 0.45
  const shade = '#12434e48',
    shine = '#fffbd495'
  c.translate(0, -lift * 0.6)
  c.scale(1 + land * 0.13 - jump * 0.05, 1 - land * 0.16 + jump * 0.075)
  c.rotate((stride * 0.047 + reach * 0.12 + mine * 0.12) * (1 - jump))
  if (hero && hat === 'shroud') stamp(c, 'shroud', 39, 0, 3 + bob)
  if (hero && profile) pack(profile, bob, phase, motion)
  // Flippers and belly.
  for (let side of [-1, 1]) {
    const x = side * (7 + stride * 2.4 + jump * 3)
    c.save()
    c.translate(0, -Math.max(0, side * Math.cos(step)) * (walk ? 3 : 0) + jump * 2)
    oval(x, -4, 5, 4, ink)
    oval(x, -4, 4, 3, skin)
    box(x - 4, -2, 9, 2, ink)
    box(x - 3, -3, 7, 2, skin)
    box(x - 3, -2, 7, 1, shade)
    for (let toe = -1; toe <= 1; toe++) {
      box(x + toe * 3 - 1, -2, 2, 2, ink)
      box(x + toe * 3 - 1, -2, 2, 1, skin)
    }
    box(x + side * 2 - 1, -5, 2, 1, shine)
    c.restore()
  }
  oval(0, -7, 9, 7, ink)
  oval(0, -7, 8, 6, { coat: '#d98c55', stars: '#af91df', rain: '#f4a12d' }[coat] || skin)
  oval(1, -5, 6, 4, shade)
  oval(1, -6, 5, 4, coat ? gold : '#fff1ad')
  box(-2, -4, 6, 1, '#da782939')
  if (hero) {
    box(-10, -9, 6, 8, ink)
    box(-9, -8, 4, 6, '#a45a39')
    box(-8, -6, 2, 2, gold)
  }
  c.translate(0, bob)
  if (hero) {
    c.save()
    c.translate(-9, -11)
    c.rotate(0.24 * Math.sin(phase * 1.6) + stride * 0.45 + jump * 0.46)
    c.translate(9, 11)
    box(-15, -13, 9, 5, ink)
    box(-17, -14, 5, 5, ink)
    box(-16, -13, 5, 3, scarf)
    box(-14, -12, 6, 3, scarf)
    box(-16, -13, 4, 1, shine)
    box(-13, -10, 5, 1, shade)
    c.restore()
  }
  box(-9, -12, 18, 6, ink)
  box(-8, -11, 16, 4, scarf)
  box(-5, -8, 11, 1, '#ffeb99')
  const face = hero && profile?.face
  const { head = 0, blush = 0, smile = 0, eyes = 0 } = face || {}
  const width = [11, 14, 10, 13][head],
    eyeGap = [6, 8, 5, 7][head]
  if (head === 2) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const x = (10 - i * 0.65) * side
        box(x - 1 - i * 0.52, -28 + i, 2 + i, 1, ink)
        if (i > 1) box(x - i * 0.52, -28 + i, i, 1, skin)
      }
    }
  }
  oval(0, -16, width, head === 3 ? 8 : 7, ink)
  oval(0, -16, width - 1, head === 3 ? 7 : 6, skin)
  box(1 - width, -15, 2, 3, shade)
  box(width - 2, -15, 2, 3, shade)
  box(-3, -21, 5, 1, shine)
  box(-2, -20, 1, 1, shine)
  if (head === 3) {
    for (const side of [-1, 1]) {
      oval(10 * side, -14, 5, 4, ink)
      oval(10 * side, -14, 4, 3, skin)
      oval(8 * side, -15, 3, 4, skin)
    }
  }
  for (const x of [-eyeGap, eyeGap]) {
    oval(x, -20, 5, 6, ink)
    oval(x, -20, 4, 5, skin)
    box(x - 2, -24, 4, 1, shine)
    box(x - 3, -23, 1, 2, shine)
    box(x + 4, -21, 1, 4, shade)
  }
  oval(0, -13, width - 3, 3, shade)
  oval(0, -14, width - 3, 3, '#fff2b7')
  box(-4, -12, 9, 1, '#ffa64852')
  if (inflate > 0.1) {
    oval(1, -12, 4 + inflate * 3, 3 + inflate * 3, ink)
    oval(1, -12, 3 + inflate * 3, 2 + inflate * 3, '#fff6b8')
    oval(0, -14, 2, 1, '#ad4b46')
    box(3, -12, 2, 2, white)
  } else if (smile === 1) {
    oval(0, -14, 4, 2, ink)
    box(-4, -16, 9, 2, ink)
    box(-2, -13, 5, 1, '#ff7789')
  } else if (smile === 2) {
    for (const x of [-2, 2]) box(x - 1, -14, 3, 1, ink)
    for (const x of [-4, 0, 4]) box(x, -15, 1, 1, ink)
  } else if (smile === 3) {
    oval(0, -14, 2, 2, ink)
    box(0, -13, 1, 1, '#ff9094')
  } else {
    box(-1, -14, 4, 1, ink)
    box(-2, -15, 1, 1, ink)
    box(3, -15, 1, 1, ink)
  }
  for (const x of [-eyeGap, eyeGap]) {
    const lid = phase % 8.9
    if ((lid < 0.25 && phase > 0) || land > 0.85) {
      box(x - 2, -20, 5, 1, ink)
      box(x - 3, -19, 1, 1, ink)
      box(x + 3, -19, 1, 1, ink)
    } else {
      oval(x, -20, 3.55, 3.95, '#fffde8')
      c.save()
      c.translate(-0.25, look)
      oval(x + 1, -20, 2.4, 3.3, ['#30211f', '#18465a', '#572d73', '#342251', '#2e2859'][eyes])
      box(x, -19, 2, 2, ['#954523', '#54cdd7', '#e684db', gold, '#9677d7'][eyes])
      if (eyes === 4) {
        oval(x, -21, 2, 2, gold)
        oval(x + 1, -22, 2, 2, '#2e2859')
        box(x + 1, -22, 1, 1, white)
      } else if (eyes === 3) {
        box(x, -23, 1, 5, white)
        box(x - 2, -21, 5, 1, white)
      } else {
        box(x, -22, 2, 2, '#ffffff')
        box(x + 2, -19, 1, 1, '#ffecbd')
      }
      c.restore()
    }
    const cheek = x + Math.sign(x) * (head === 3 ? 3 : 1)
    if (blush === 4) {
      for (const d of [-1, 1]) {
        box(cheek + d * 2, -16, 1, 2, '#ff709f')
        box(cheek - 1, -15 + d * 2, 3, 1, '#ff709f')
      }
      box(cheek - 1, -16, 3, 3, '#ff90b8')
      box(cheek, -15, 1, 1, white)
    } else if (blush === 1) {
      for (const i of [-2, 1]) box(cheek + i, -16, 2, 2, '#ee546f')
      box(cheek - 1, -15, 3, 2, '#ee546f')
      box(cheek, -13, 1, 1, '#ee546f')
    } else if (blush === 2) {
      for (const i of [-2, 0, 2]) {
        box(cheek + i, -16, 1, 2, '#d74868')
        box(cheek + i - 1, -14, 1, 1, '#d74868')
      }
    } else if (!blush) box(cheek - 1, -16, 3, 2, '#ff9381')
    if (hero && profile) {
      const side = Math.sign(x)
      if (profile.skin === 1) {
        box(x + side * 3, -17, 2, 2, '#299071')
        box(x - side * 3, -18, 1, 1, '#299071')
      }
      if (profile.skin === 2) {
        box(x - 1, -16, 1, 1, '#994634')
        box(x + 1, -15, 1, 1, '#994634')
        box(x - 3, -16, 1, 1, '#994634')
      }
      if (profile.skin === 3) {
        box(x + side * 3, -18, 1, 4, '#9253b3')
        box(x + side * 2, -17, 1, 3, '#9253b3')
      }
    }
    if (kind === 'granny') ring(x, -20, 4, '#743e45')
  }
  if (kind === 'granny') {
    oval(-5, -25, 5, 3, ink)
    oval(-5, -25, 4, 2, '#fff4d8')
  }
  if (kind === 'tad') {
    box(-10, -24, 20, 2, ink)
    box(-8, -27, 15, 3, white)
  }
  if (kind === 'moss' || kind === 'dot') {
    flower(-7, -23)
  }
  if (kind === 'smith') {
    box(-11, -25, 21, 3, '#702f32')
    box(-8, -25, 13, 1, '#ff846a')
  }
  if (hero) {
    box(-9, -10, 18, 4, ink)
    box(-8, -10, 16, 3, scarf)
    box(-7, -10, 10, 1, '#ffef9b')
    box(-13, -11, 6, 4, ink)
    box(-12, -11, 5, 3, scarf)
    box(-12, -11, 4, 1, shine)
    box(-8, -8, 16, 1, shade)
    box(-4, -9, 3, 1, shine)
  }
  if (hero && profile) {
    box(4, -11, 5, 5, ink)
    box(5, -10, 3, 3, kind === 'twin' ? '#9ae8ff' : gold)
    if (kind === 'twin') box(6, -10, 2, 2, ink)
    if (!hat) {
      if (profile.role === 'scout') {
        oval(-5, -26, 5, 2, '#215943')
        oval(-6, -27, 4, 1, '#8bd948')
        box(-6, -27, 4, 1, '#c7ff77')
      }
      if (profile.role === 'maker') {
        box(10, -25, 2, 8, gold)
        box(10, -26, 2, 2, '#ff8480')
      }
      if (profile.role === 'singer') flower(-6, -25, '#ffc4e1')
    }
  }
  headwear(kind === 'angler' ? 'straw' : hat)
  if (kind === 'angler') {
    oval(0, -9, 6, 2, white)
    box(-2, -8, 5, 3, white)
  }
  if (coat === 'coat')
    for (let j = 0; j < 3; j++)
      for (let i = -1; i < 2; i++) {
        box(i * 3 - 1, -8 + j * 2, 3, 2, '#954528')
        box(i * 3 - 1, -8 + j * 2, 2, 1, '#ffd392')
      }
  if (coat === 'rain') {
    box(-6, -8, 12, 6, '#ffc635')
    box(-6, -3, 12, 1, '#dc7429')
    box(-5, -7, 2, 4, shine)
    box(4, -6, 2, 3, '#ec9026')
    box(-1, -8, 2, 6, '#c45b2a')
    box(1, -6, 2, 2, white)
  }
  if (coat === 'stars') {
    for (const x of [-4, 3]) {
      box(x, -8, 1, 5, white)
      box(x - 2, -6, 5, 1, gold)
    }
  }
  for (const side of [-1, 1]) {
    const x = side * (9 + jump * 3) + (side > 0 ? reach * 4 : 0)
    const y = -6 + stride * side * 1.8 - jump * 4 - (side > 0 ? (reach + mine) * 3 : 0)
    oval(x, y, 3, 2.6, ink)
    oval(x, y, 2, 1.6, skin)
    box(x - 1, y + 1, 3, 1, shade)
    box(x - 1, y, 1, 1, '#fff4bd')
  }
  if (carry) stamp(c, carry, carry === 'rod' ? 21 : 14, 10, -3 + stride * 2)
  c.save()
  c.translate(10 + reach * 3, -6 - reach * 3)
  c.rotate(motion.tool ? -0.8 + mine * 1.7 : reach * 0.74 + stride * 0.18 + Math.sin(phase + 0.5) * 0.045)
  c.translate(-10, 6)
  if (weapon && !stamp(c, weapon, weapon === 'kite' ? 21 : 18, 13, -1)) {
    box(10, -12, 2, 12, ink)
    box(11, -11, 1, 10, '#b3633a')
    oval(11, -11, 4, 4, ink)
    oval(11, -11, 3, 3, weapon === 'wand' ? '#64eee0' : weapon === 'chime' ? gold : '#e595ff')
    box(10, -13, 2, 2, white)
  }
  c.restore()
  c.restore()
}
function flower(x, y, col = '#ff95ae') {
  oval(x, y, 4, 2, col)
  oval(x, y, 2, 4, col)
  box(x - 1, y - 1, 3, 3, '#fff192')
  box(x - 1, y - 1, 1, 1, white)
}
function lily(x, y, r, bloom) {
  oval(x, y + 2, r + 1, r * 0.59, '#12505b')
  oval(x, y, r, r * 0.6, '#418760')
  oval(x, y - 2, r - 1, r * 0.54, '#88bf54')
  oval(x - 2, y - r * 0.27, r * 0.62, r * 0.21, '#b1da5d')
  box(x + 1, y, r, 1, '#216452')
  if (bloom) {
    flower(x - 2, y - 5)
    flower(x + 1, y - 7, '#ffdee7')
  }
}

function headwear(hat) {
  if (hat === 'goggles') {
    box(-10, -20, 20, 2, ink)
    for (const x of [-6, 6]) {
      oval(x, -19, 6, 6, ink)
      oval(x, -19, 5, 5, '#ffb4de')
      oval(x, -19, 4, 4, '#59228a')
      box(x - 3, -20, 6, 2, '#cb51cb')
      box(x - 2, -22, 2, 2, white)
      box(x, -18, 2, 2, '#51efff')
    }
  } else if (hat === 'mailCap') {
    oval(0, -29, 12, 6, ink)
    oval(0, -29, 11, 5, '#3985b5')
    box(-11, -28, 24, 3, ink)
    box(-2, -27, 18, 3, '#ec9046')
    box(-3, -34, 8, 6, gold)
    box(-2, -33, 6, 4, white)
    box(0, -31, 2, 1, '#c78150')
  } else if (hat === 'cone') {
    oval(0, -25, 10, 3, ink)
    for (const d of [-1, 1]) {
      oval(d * 6, -26, 5, 2, '#468238')
      box(d * 6 - 2, -27, 4, 1, '#c7e654')
    }
    oval(0, -31, 6, 8, '#492634')
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < [2, 3, 3, 2][j]; i++) {
        const x = (i - (j === 0 || j === 3 ? 0.5 : 1)) * 4 + (j === 2 ? 1 : 0)
        oval(x, -36 + j * 3, 2, 2, '#884327')
        box(x - 1, -37 + j * 3, 3, 2, '#e68c44')
        box(x - 1, -37 + j * 3, 2, 1, '#ffcb71')
      }
  } else if (hat === 'ribbon') {
    for (const d of [-1, 1]) {
      oval(5 + d * 5, -28, 6, 5, ink)
      oval(5 + d * 5, -28, 5, 4, '#ff5081')
      box(4 + d * 6, -30, 3, 2, '#ffb8cb')
    }
    oval(5, -28, 4, 4, ink)
    oval(5, -28, 3, 3, gold)
    box(4, -30, 2, 2, white)
  } else if (hat === 'partyHat') {
    for (let i = 0; i < 14; i++) {
      const w = Math.floor(i * 0.63)
      box(-w - 1, -38 + i, w * 2 + 3, 1, ink)
      box(-w, -38 + i, w * 2 + 1, 1, ['#ea567a', gold, '#4fc3be'][Math.floor(i / 4) % 3])
    }
    flower(0, -38, white)
  } else if (hat === 'beret') {
    oval(-3, -27, 13, 5, ink)
    oval(-3, -28, 12, 4, '#47ba89')
    box(-11, -25, 19, 3, '#12665f')
    flower(-8, -30, '#ffb2cb')
  } else if (hat === 'dusk') {
    oval(0, -25, 12, 3, ink)
    for (const i of [-9, -5, 0, 5, 9]) oval(i, -26, 3, i ? 3 : 6, i ? '#b798ec' : gold)
    box(-1, -30, 3, 6, white)
  } else if (hat === 'daisy') {
    oval(-9, -25, 6, 2, '#35713e')
    flower(-8, -26, '#fffbea')
    box(-9, -27, 3, 3, '#ffb335')
  } else if (hat === 'berry') {
    oval(0, -26, 11, 6, ink)
    oval(0, -26, 10, 5, '#ff5766')
    box(-9, -24, 19, 3, '#b52f50')
    for (let i = -1; i <= 1; i++) oval(i * 4, -31 - Math.abs(i), 3, 2, '#76bd3e')
    for (const x of [-7, -2, 3, 7]) box(x, -28 + (Math.abs(x) % 2) * 2, 1, 2, white)
  } else if (hat === 'straw') {
    oval(0, -26, 9, 6, ink)
    oval(0, -26, 8, 5, gold)
    box(-8, -27, 17, 3, '#ed5f54')
    oval(0, -24, 15, 2, ink)
    oval(0, -25, 14, 2, '#ebac49')
    box(-12, -26, 24, 1, white)
    for (let i = -10; i < 12; i += 4) box(i, -24, 2, 1, '#975339')
  } else if (hat === 'wizard') {
    for (let j = 0; j < 12; j++) {
      let x = Math.floor((j - 10) ** 2 / 17)
      box(x - j, -36 + j, 2 * j + 1, 1, ink)
      if (j > 1) box(x - j + 2, -36 + j, 2 * j - 3, 1, j < 9 ? '#7753a6' : '#b38de5')
    }
    oval(0, -24, 14, 2, ink)
    oval(0, -25, 13, 1, '#67488e')
    for (const x of [-3, 4, 7]) {
      let y = x === 7 ? -35 : -29
      box(x - 1, y, 3, 1, gold)
      box(x, y - 2, 1, 5, white)
    }
  } else if (['comet', 'mirror', 'blaze'].includes(hat)) {
    const col = { comet: '#db9bff', blaze: '#ff8443', mirror: '#7ae5fc' }[hat]
    for (const i of [-2, -1, 0, 1, 2]) {
      const x = 4 * i,
        y = -34 + Math.abs(i) * 2
      oval(x, y + 3, 3, 5, ink)
      oval(x, y + 3, 2, 4, col)
      box(x - 1, y, 2, 2, white)
      if (!i) {
        box(-4, y, 9, 1, white)
        box(0, y - 3, 1, 7, white)
      }
    }
    box(-10, -27, 21, 4, ink)
    box(-9, -26, 19, 2, gold)
  } else if (hat === 'captain') {
    oval(0, -29, 12, 5, ink)
    oval(0, -29, 11, 4, '#ffeac4')
    box(-10, -28, 21, 5, ink)
    box(-10, -27, 21, 2, '#427eac')
    oval(0, -28, 3, 3, gold)
    box(-1, -30, 2, 5, ink)
    box(-2, -28, 4, 1, ink)
  } else if (hat === 'pearl') {
    for (let i = -1; i <= 1; i++) {
      const x = i * 7,
        y = i === 0 ? -33 : -30
      box(x - 2, y, 5, -24 - y, ink)
      box(x - 1, y, 3, -24 - y, gold)
      oval(x, y, 3, 3, '#b7697f')
      oval(x, y, 2, 2, '#ffa8b3')
      box(x - 1, y - 1, 2, 2, white)
    }
    box(-10, -28, 21, 5, ink)
    box(-9, -27, 19, 3, gold)
    for (let i = -7; i < 8; i += 3) box(i, -27, 2, 2, white)
  } else if (hat === 'wreath') {
    oval(0, -26, 12, 3, '#31774a')
    for (let i = -2; i <= 2; i++)
      stand(i * 5, -28 + Math.abs(i) * 1.5, 0.8, () =>
        flower(0, 0, ['#f585b5', white, '#ff665c', '#afacff', white][i + 2]),
      )
  }
}
function heart(x, y) {
  for (const [j, row] of [
    '01100110',
    '12211221',
    '13222221',
    '12222221',
    '01222210',
    '00122100',
    '00011000',
  ].entries())
    for (let i = 0; i < row.length; i++)
      if (row[i] !== '0') box(x + i - 4, y + j - 4, 1, 1, ['', ink, '#ff608a', white][row[i]])
}
function axolotl(t, joy = false, dir = 1) {
  c.save()
  c.scale(dir, 1)
  const outline = '#743d52',
    skin = '#ffb9b3',
    coral = '#ff727c'
  for (let i = 0; i < 9; i++) {
    const y = -4 - (i * i) / 13 + Math.sin(t * 5 + i * 0.2) * i * 0.25
    oval(-7 - i, y, 2, 3, outline)
    oval(-7 - i, y, 1, 2, coral)
  }
  oval(0, -5, 9, 5, outline)
  oval(0, -5, 8, 4, skin)
  oval(0, -4, 5, 3, '#ffebc1')
  for (const d of [-1, 1]) {
    oval(d * 6, -2, 3, 2, outline)
    oval(d * 6, -2, 2, 1, '#ffdad0')
    for (let i = -1; i < 2; i++) {
      let y = -11 + i * 5 + Math.round(Math.sin(t * 4 + i))
      oval(d * 11, y, 4, 2, outline)
      oval(d * 11, y, 3, 1, coral)
      box(d * 14, y - 3, 1, 3, '#ff9b95')
    }
  }
  c.translate(0, Math.round(Math.sin(t * 3)))
  oval(0, -11, 11, 8, outline)
  oval(0, -11, 10, 7, skin)
  oval(0, -10, 9, 5, '#ffcfc3')
  oval(1, -16, 4, 1, '#ffe8da')
  for (const d of [-1, 1]) {
    let x = d * 5
    if (joy || t % 4 < 0.16) {
      box(x - 2, -11, 5, 1, outline)
      if (joy) box(x - 1, -12, 3, 1, outline)
    } else {
      oval(x, -11, 2, 3, '#502933')
      box(x - 1, -13, 2, 2, '#fff9e0')
      box(x, -10, 1, 1, gold)
    }
    oval(d * 7, -8, 2, 1, '#ff8e9b')
    box(d * 2 - 1, -8, 2, 1, outline)
  }
  box(0, -9, 1, 1, outline)
  stand(-7, -17, 0.75, () => flower(0, 0, '#ffaf31'))
  c.restore()
}
function petSprite(id, t, joy, dir = 1) {
  if (id === 'bead') return axolotl(t, joy, dir)
  if (id === 'duck') return duck(t, dir)
  c.save()
  c.scale(dir, 1)
  const flap = Math.sin(t * (id === 'bee' ? 29 : 11))
  c.translate(0, -5 + Math.sin(t * 5) * 2)
  if (id === 'bee') {
    for (const x of [-5, 1]) {
      const y = -15 + flap * 3
      oval(x, y, 5, 6, ink)
      oval(x, y, 4, 5, '#beffff')
      box(x - 1, y - 4, 2, 3, white)
    }
    oval(0, -7, 11, 8, ink)
    oval(0, -7, 10, 7, gold)
    box(-6, -13, 3, 12, '#713827')
    box(-1, -14, 2, 14, '#713827')
    box(6, -10, 2, 3, ink)
    box(4, -6, 3, 2, '#fd7978')
    box(-14, -8, 4, 2, ink)
  } else if (id === 'moth') {
    for (const d of [-1, 1]) {
      const u = d * (8 + flap * 3)
      oval(u, -8, 6, 7, ink)
      oval(u, -8, 5, 6, '#a782ed')
      oval(u, -16, 7 + 2 * flap, 9, ink)
      oval(u, -16, 6 + 2 * flap, 8, '#d7aeff')
      oval(u, -18, 3, 4, white)
      oval(u + d, -19, 3, 4, '#a584d6')
      box(d * 4, -21, 1, 7, ink)
      box(d * 5 - 1, -23, 3, 3, gold)
    }
    oval(0, -8, 5, 8, ink)
    oval(0, -8, 4, 7, '#9867bd')
    oval(0, -13, 6, 6, ink)
    oval(0, -13, 5, 5, '#fff2e4')
    for (const d of [-1, 1]) box(d * 2 - 1, -15, 2, 3, ink)
    flower(1, -6, gold)
  } else {
    for (let j = 0; j < 12; j++) {
      const y = -4 + Math.sin(t * 5 + j * 0.35) * 2 - j * j * 0.06
      oval(-4 - j, y, 3, 3, ink)
      oval(-4 - j, y, 2, 2, '#7c65d4')
    }
    for (const x of [-6, 0]) {
      const y = -15 + flap * 4
      oval(x - 2, y, 6, 7, ink)
      oval(x - 2, y, 5, 6, '#9cc6ff')
      box(x - 5, y - 3, 3, 2, white)
    }
    oval(-1, -6, 9, 7, ink)
    oval(-1, -6, 8, 6, '#8879e5')
    oval(3, -5, 4, 4, '#ffe898')
    for (const x of [1, 9]) {
      box(x - 1, -23, 4, 7, ink)
      box(x, -22, 2, 5, gold)
    }
    oval(5, -13, 8, 7, ink)
    oval(5, -13, 7, 6, '#b497ff')
    oval(10, -10, 5, 3, '#ffb8cb')
    box(7, -16, 3, 4, ink)
    box(8, -16, 1, 2, white)
    box(12, -11, 1, 1, ink)
    box(-16, -13, 3, 7, gold)
    box(-18, -11, 7, 3, gold)
  }
  if (joy) heart(2, -28)
  c.restore()
}
export function petPreview(canvas, id, t) {
  const old = c
  c = canvas.getContext('2d')
  c.clearRect(0, 0, 80, 80)
  stand(40, 61, 1.9, () => {
    shadow(12)
    petSprite(id, t, false)
  })
  c = old
}
function duck(t, dir = 1) {
  c.save()
  c.scale(dir, 1)
  oval(-8, -8, 3, 3, ink)
  oval(-8, -8, 2, 2, gold)
  oval(-2, -6, 9, 6, ink)
  oval(-2, -6, 8, 5, gold)
  oval(-4, -6 + Math.sin(t * 7), 4, 2, white)
  oval(3, -13, 7, 7, ink)
  oval(3, -13, 6, 6, '#ffe67b')
  box(0, -21, 3, 3, gold)
  box(5, -16, 2, 3, ink)
  box(2, -13, 3, 2, '#ff9877')
  box(7, -13, 6, 3, ink)
  box(7, -13, 5, 2, '#ff8b38')
  c.restore()
}
function trailScenery(id, t, dir) {
  c.scale(dir, 1)
  if (id === 'woods') return fieldProp(c, 0, t, 44)
  if (id === 'reeds') return fieldProp(c, 4, t, 49)
  fieldProp(c, 3, t, 45)
  for (let i = 0; i < 2; i++) {
    const a = t * 3 + i * 3,
      u = 19 * Math.sin(a),
      v = -31 + Math.cos(a * 2) * 6
    oval(u, v - 3, 3, 2, white)
    oval(u, v, 4, 2, ink)
    box(u - 1, v - 2, 2, 4, gold)
  }
}
function findSprite(id, t) {
  fieldProp(c, id === 'woods' ? 1 : id === 'reeds' ? 5 : 6, t, id === 'woods' ? 25 : 29)
}
function crab(t, done = false) {
  const red = '#fd7350'
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) box(d * (8 + i) - 2, -2 - i * 2 + Math.sin(t * 7 + d), 5, 2, '#96383b')
    const y = -13 + d * Math.sin(5 * t) * 2
    box(d * 11 - 1, y, 2, 9, ink)
    oval(d * 12, y, 5, 5, ink)
    oval(d * 12, y, 4, 4, red)
    box(d * 12 - 1, y - 5, 2, 4, ink)
  }
  oval(0, -7, 11, 7, ink)
  oval(0, -7, 10, 6, red)
  oval(0, -5, 7, 3, '#ffb374')
  for (const x of [-5, 5]) {
    oval(x, -13, 4, 5, ink)
    oval(x, -13, 3, 4, white)
    oval(x, -13, 2, 3, ink)
    box(x - 1, -15, 2, 2, white)
    box(x - 2, -8, 4, 2, '#ff9295')
  }
  box(-2, -6, 5, 1, ink)
  if (done) for (let i = -1; i <= 1; i++) stand(i * 6, -20 + Math.abs(i) * 2, 0.36, () => starfish(t))
}
function starfish(t) {
  c.save()
  c.rotate(0.1 * Math.sin(t * 3))
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j <= 9; j++) {
      const w = 2 + Math.floor(j / 3)
      box(-w, j - 11, 2 * w + 1, 2, '#973b57')
      box(-w + 1, j - 10, 2 * w - 1, 2, '#ff7786')
    }
    box(-1, -9, 2, 2, white)
    c.rotate((Math.PI * 2) / 5)
  }
  oval(0, 0, 6, 5, '#ff8992')
  for (let x of [-3, 3]) box(x, -2, 2, 3, ink)
  box(-1, 1, 3, 1, ink)
  c.restore()
}
// The same shapes repeat on doors, inlaid floors and alcoves in each wing.
const wingLight = ['#ffda78', '#8cfcff', '#f4beff']
function gear(t) {
  oval(0, 0, 15, 15, '#2d242d')
  oval(0, 0, 13, 13, '#c36335')
  oval(0, 0, 11, 11, '#ffb353')
  oval(0, 0, 9, 9, '#70382d')
  for (let i = 0; i < 8; i++) {
    const a = t * 0.22 + (i * Math.PI) / 4,
      x = Math.cos(a),
      y = Math.sin(a)
    box(15 * x - 3, 15 * y - 3, 6, 6, '#803721')
    box(15 * x - 2, 15 * y - 3, 4, 4, '#e99848')
    if (i % 2 === 0) for (let r = 3; r < 12; r++) box(x * r - 1, y * r - 1, 3, 3, '#ec9041')
  }
  oval(0, 0, 5, 5, '#612d21')
  oval(0, 0, 4, 4, gold)
  box(-2, -2, 4, 4, '#984226')
  box(-1, -2, 2, 2, white)
}
function bookshelf(seed) {
  box(-16, -28, 33, 30, ink)
  box(-14, -26, 29, 25, '#4e3241')
  for (let i = 0; i < 2; i++) {
    const y = -14 + i * 12
    box(-16, y, 33, 3, '#955337')
    box(-16, y, 33, 1, '#e4ad6c')
    for (let j = 0; j < 5; j++) {
      const n = (seed + i * 3 + j) % 5,
        x = -12 + 5 * j,
        h = 6 + (n % 4)
      box(x, y - h, 4, h, ['#bf6268', '#59969a', '#df9352', '#8a78ae', '#42737c'][n])
      box(x + 1, y - h + 1, 2, 1, white)
      box(x, y - 2, 4, 1, gold)
    }
  }
  box(-17, -29, 35, 3, '#edb974')
  box(-15, -26, 2, 24, '#c5754c')
  box(14, -26, 2, 24, '#c5754c')
  oval(7, -30, 10, 2, '#458268')
  for (let i = 0; i < 5; i++) oval(15 + (i % 2) * 2, -28 + i * 3, 2, 3, i % 2 ? '#659977' : '#96cd86')
}
function chime(t) {
  box(-17, -33, 34, 4, '#4b426f')
  box(-16, -32, 32, 1, '#e5c4ff')
  for (const x of [-10, 0, 10]) {
    const y = -13 + Math.abs(x) * -0.75 + Math.round(Math.sin(t * 2 + x) * 1.5)
    box(x, -30, 1, 31 + y, '#b3edff')
    oval(x, y + 3, 7, 9, '#ebcaff35')
    oval(x, y + 1, 4, 6, '#4c436d')
    oval(x, y, 3, 5, '#e0adf7')
    box(x - 1, y - 3, 1, 5, white)
    box(x - 5, y + 3, 11, 2, '#855599')
    box(x - 4, y + 3, 9, 1, white)
    box(x - 1, y + 5, 3, 2, gold)
  }
  for (const d of [-1, 1]) flower(d * 15, -31, '#bd90ee')
}
function landmark(d, t, seed) {
  shadow(18)
  if (d === 0) {
    box(-14, -6, 29, 6, '#70382d')
    box(-15, -7, 31, 2, '#dfa256')
    stand(0, -18, 1, () => gear(t + seed))
  } else if (d === 1) bookshelf(seed)
  else {
    for (const x of [-15, 15]) {
      box(x - 2, -30, 5, 30, '#504478')
      box(x - 1, -30, 2, 30, '#9b95d8')
      flower(x, -4, '#aadfff')
    }
    chime(t + seed)
  }
}
function wingDoor(s, t) {
  const light = wingLight[s.d],
    tone = ['#a85e42', '#287675', '#7968bc'][s.d]
  oval(0, -12, 18, 18, ink)
  oval(0, -12, 16, 16, tone)
  oval(0, -10, 12, 15, ink)
  box(-12, -10, 25, 11, ink)
  for (const x of [-15, 15]) {
    box(x - 2, -18, 5, 19, tone)
    box(x - 1, -18, 1, 17, light)
    for (const y of [-20, -5]) {
      box(x - 4, y, 9, 4, ink)
      box(x - 3, y, 7, 2, light)
    }
  }
  if (s.d === 0) stand(0, -26, 0.6, () => gear(t))
  else if (s.d === 1) {
    for (const x of [-5, 5]) {
      oval(x, -26, 6, 4, '#773c45')
      oval(x, -28, 5, 4, white)
      box(x - 3, -29, 7, 1, '#c18757')
      box(x - 3, -27, 6, 1, '#c18757')
    }
    box(-2, -26, 3, 6, '#e45059')
  } else stand(0, -17, 0.64, () => chime(t))
  print('↑', 0, -9, light, 11, false)
}
function mirrorGate(open, t) {
  // Mist and drifting petals part while the echo holds the pressure plate.
  const x = 13.45 * U
  for (let yy = 0; yy < 20; yy++) {
    if (yy >= 8 && yy <= 10) continue
    const y = yy * U
    oval(x, y, 10, 15, '#70ddff28')
    oval(x, y, 4, 13, '#c4f9ff55')
    for (let k = 0; k < 4; k++) box(x + 6 * Math.sin(t + yy + k), y + k * 6, 2, 3, '#beffff')
    if (yy % 2 === 0) {
      oval(x, y, 10, 5, '#544688')
      oval(x, y - 2, 9, 4, '#8085c7')
      flower(x, y - 5, '#bcf4ff')
    }
  }
  for (const y of [7.6 * U, 10.6 * U]) {
    stand(x, y, 1, () => {
      shadow(12)
      box(-6, -18, 13, 17, '#393665')
      box(-4, -18, 9, 17, '#7872b9')
      box(-2, -16, 3, 14, '#bba3ef')
      for (const h of [-18, -5]) {
        box(-8, h, 17, 4, '#52417a')
        box(-7, h, 15, 2, '#e8c1fd')
      }
      oval(0, -24, 11, 11, open ? '#96ffee55' : '#f698ee42')
      oval(0, -24, 6, 6, '#343c74')
      oval(0, -24, 5, 5, open ? '#63ffe0' : '#ff98db')
      box(-3, -27, 3, 3, white)
    })
  }
  if (!open) {
    box(x - 4, 164, 9, 73, '#de6dd565')
    for (let i = 0; i < 72; i++) box(x + Math.sin(i * 0.22 + t * 3) * 3, 165 + i, 2, 1, '#ffd7fa')
  } else {
    for (let i = 0; i < 4; i++)
      print('›', x - 24 + i * 12, 217 + Math.sin(t * 3 + i) * 2, '#adfff2', 16, false)
  }
}
// Flight paths stay in world space. A nearby croak scatters the dragonflies.
function insects(g, t, cx, cy, W, H, still) {
  const honey = g.s.zone === 'honey'
  for (let i = 0; i < 14; i++) {
    const a = t * (honey ? 0.92 : 0.63) + i * 4.29
    let x = ((i * 347) % 1170) - 219 + Math.sin(a) * (honey ? 42 : 78)
    let y = ((i * 131) % 476) - 70 + Math.sin(2 * a) * (honey ? 20 : 37)
    if (x + cx < -30 || x + cx > W + 30 || y + cy < -30 || y + cy > H + 90) continue
    if (!honey && !still && g.echo) {
      const d = Math.hypot(x - g.echo.x * 24, y - g.echo.y * 24)
      if (d < 145) y -= Math.sin(Math.PI * clamp((t - g.callTime) / 1.6, 0, 1)) * (145 - d) * 0.6
    }
    const flap = 1 + Math.sin(37 * t + i)
    stand(x, y, 1, () => {
      c.scale(Math.cos(a) > 0 ? 1 : -1, 1)
      if (honey) {
        oval(0, 0, 6, 4, '#532c29')
        oval(-1, 0, 4, 3, '#ffb326')
        box(-3, -2, 2, 5, '#773d23')
        box(1, -2, 1, 5, '#773d23')
        box(4, -1, 1, 1, white)
        oval(-2, -4 - flap, 3, 1 + flap, '#e1ffffde')
        box(-4, -6 - flap, 2, 1, white)
      } else {
        box(-10, 0, 14, 2, '#174644')
        box(-8, 0, 8, 1, '#93ffda')
        for (const side of [-1, 1]) {
          c.save()
          c.rotate(side * (0.3 + flap * 0.39))
          oval(-3, side, 5, 1, '#b3fbffe5')
          box(-7, side, 3, 1, white)
          c.restore()
        }
        oval(3, 0, 3, 2, '#24445c')
        box(3, -1, 2, 2, '#8efff1')
      }
    })
  }
}
function atmosphere(s, t, cx, cy, W, H) {
  const place = s.zone === 'dungeon' ? ['mill', 'archive', 'tower'][s.d] : s.zone
  c.save()
  const big = wide(s)
  for (let k = 0; k < (big ? 146 : 46); k++) {
    let x = ((k * 139) % 600) + Math.sin(k + t) * 5,
      y = ((k * 97) % 462) + Math.cos(k + t) * 8
    if (big) {
      x = ((k * 193) % 1360) - 390 + Math.sin(k + t) * 9
      y = ((k * 137) % 920) - 300 + Math.cos(k + t) * 11
    }
    if (x + cx < -30 || x + cx > W + 30 || (big && (y + cy < -110 || y + cy > H + 110))) continue
    c.globalAlpha = 0.54 + 0.42 * Math.sin(k + t * 2)
    if (place === 'reeds') {
      // Reed seeds turn slowly in crosswinds.
      const tilt = t * 0.9 + k
      x += Math.sin(tilt) * 23
      y += Math.cos(tilt) * 13
      if (k % 3) box(x, y, 2, 2, '#ffefbf')
      else
        stand(x, y, 1, () => {
          c.rotate(tilt)
          box(-4, 0, 8, 1, '#f8deb4')
          oval(-4, 0, 2, 1, '#b6793f')
          for (let j = -1; j < 2; j++) box(3, j * 2, 3, 1, '#fff5ce')
        })
    } else if (place === 'honey') {
      box(x, y, 2, 2, '#ffde42')
      if (k % 5 === 0) box(x - 1, y + 1, 4, 1, white)
    } else if (place === 'glade' || place === 'woods' || place === 'orchid') {
      oval(x, y, 6, 6, '#ffee7140')
      oval(x, y, 2, 2, place === 'orchid' ? '#caadff' : '#ffda56')
      box(x - 1, y - 1, 2, 2, white)
    } else if (place === 'glacier') {
      const a = y + ((t * 18 + k) % 48)
      box(x, a, 2, 2, white)
      if (k % 5 === 0) {
        box(x - 2, a, 6, 1, '#b4faff')
        box(x, a - 2, 1, 6, '#b4faff')
      }
    } else if (place === 'caldera') {
      box(
        x + Math.sin(k + t * 3) * 6,
        y - ((t * 32 + k * 7) % 105),
        2,
        (k % 3) + 2,
        k % 3 ? '#ffc347' : '#fff496',
      )
    } else if (place === 'hush' || place === 'mistfen') {
      oval(x, y, 3, 1, white)
      if (k % 3 === 0) oval(x + 7, y, 3, 1, white)
    } else if (place === 'tower') {
      box(x, (y + 480 - ((t * 58) % 480)) % 480, 1, 8, '#d7eaff')
    } else if (place === 'archive' || place === 'gate') {
      ring(x, (y + 480 - ((t * 13) % 480)) % 480, 1 + (k % 4), '#a0f4ff')
    } else if (place === 'beach') {
      if (k % 2 === 0) ring(x, k % 3 ? 410 + y * 0.14 : y * 0.16, 4 + ((t * 8 + k) % 13), white)
      else {
        box(x - 2, y, 5, 1, white)
        box(x, y - 2, 1, 5, white)
      }
    } else if (place === 'quarry' || place === 'mill') {
      box(x, (y + 480 - ((t * 17) % 480)) % 480, (k % 2) + 1, 3, k % 3 ? '#ffee96' : '#ffb044')
    } else {
      if (k % 3) box(x, y, 2, 2, white)
      else {
        x += Math.sin(t + k) * 16
        let w = 2 + Math.round(Math.sin(14 * t + k))
        for (let i of [-1, 1]) oval(x + i * 2, y, w, 2, k % 2 ? '#ff9bb4' : '#ffdb65')
        box(x, y - 1, 1, 4, ink)
      }
    }
  }
  c.restore()
}
const scenes = {}
export function sceneFor(s) {
  const name = isRegion(s)
    ? s.zone
    : {
        chorus: 'chorus',
        hush: 'hush',
        tokyo: 'kyoto',
        festival: 'village',
        meadow: 'meadow',
        home: 'dock',
        gate: 'mirror',
        quarry: 'quarry',
        glade: 'glade',
        fern: hikes.fern.ground,
        stream: hikes.stream.ground,
        woods: 'woods',
        spring: 'spring',
        owl: 'owl',
        honey: 'honey',
        windvale: 'windvale',
        chimes: 'chimes',
        reeds: 'reeds',
        orchid: 'meadow',
        beach: 'beach',
        nursery: 'nursery',
        arena: ['mill', 'arena', 'chorus', 'archive'][guardian(s)] || 'arena',
        dungeon: ['mill', 'archive', 'tower'][s.d],
      }[s.zone] || 'dock'
  if (!scenes[name]) {
    scenes[name] = new Image()
    scenes[name].src = './assets/' + name + '.webp'
  }
  return scenes[name]
}
sceneFor({ zone: 'festival' })
// Start the next map loading while the route is being selected.
export function warmMaps(s) {
  if (s.zone === 'woods') for (const zone of ['owl', 'spring']) sceneFor({ zone })
  for (const k of ['trailWest', 'trailEast']) {
    const zone = destination(s, k)
    if (zone) sceneFor({ zone })
  }
  if (['home', 'festival'].includes(s.zone)) {
    for (const zone of ['gate', 'glade', 'beach', 'quarry', 'meadow', 'windvale']) sceneFor({ zone })
  }
  if (s.zone === 'home') for (const d of [0, 1, 2]) sceneFor({ zone: 'dungeon', d })
  if (s.zone === 'gate' || s.zone === 'quarry') sceneFor({ zone: 'home' })
}
function resident(o, t, s, still) {
  const r = o.routine,
    walk = r.walk && !still
  const motion = { walk, step: r.step, carry: !still && r.wait < 1.6 ? r.item : null }
  const [kind, hat] =
    o.type === 'keeper'
      ? trips[s.zone].avatar
      : o.type === 'surveyor'
        ? [regions[s.zone].kind, regions[s.zone].hat]
        : o.type === 'pilot'
          ? ['tad', 'captain']
          : o.type === 'shurik'
            ? ['tad', 'cone']
            : [o.kind || o.type, o.hat]
  shadow(10)
  if (kind === 'crab') {
    stand(0, walk ? -Math.abs(Math.sin(r.step)) * 3 : 0, 1, () => crab(t, s.gates.includes('crown')))
  } else frog(kind, t * 2 + r.seed, r.dir, '', '', hat, null, motion)
}
function thing(k, t, s) {
  if (abyssSprites[k]) {
    if (k === 'portal') {
      c.translate(0, -24)
      c.rotate(t * 0.7)
      stamp(c, k, 64, 0, 24)
      return
    }
    const note = k.startsWith('statue')
    const y = k === 'chorister' ? Math.sin(t * 4) * 2 : 0
    stamp(c, note ? 'statue' : k, abyssSprites[k], 0, y)
    if (note) {
      const color = ['#77efff', '#adff6c', '#ffda7c'][Number(k.at(-1))]
      oval(5, -16, 3, 3, color)
      drawNote(4, -39 + Math.cos(t * 2) * 2)
    }
    return
  }
  if (drawSky(c, k, t, s)) return
  if (k === 'pilot') return frog('tad', t * 3, 1, '', '', 'captain')
  if (k === 'snail') {
    plant(c, 8, 0, 0, 72)
    for (let j = 0; j < 4; j++)
      oval(-12 + Math.sin(j + t) * 3, -53 - ((t * 6 + j * 4) % 18), 2, 2, '#d7f0ef96')
    return
  }
  if (k.startsWith('letter')) return fieldProp(c, s.zone === 'stream' ? 11 : 9, t, 29)
  if (k === 'surveyor') {
    const r = regions[s.zone]
    return frog(r.kind, t * 3, 1, '', '', r.hat)
  }
  if (k === 'shurik') return frog('tad', t * 3, 1, '', '', 'cone')
  if (k === 'keeper') {
    const [kind, hat] = trips[s.zone].avatar
    return frog(kind, t * 3, 1, '', '', hat)
  }
  if (k.startsWith('lost')) return findSprite(s.zone, t + Number(k.at(-1)))

  if (k.startsWith('shortcut')) {
    shadow(11)
    const role = s.hero.role
    if (role === 'scout') lily(0, -2, 13, true)
    if (role === 'singer') {
      sprig(c, 10, 0, 2, 28)
    }
    if (role === 'maker') {
      for (let j = 0; j < 3; j++) {
        box(-11, -j * 4, 22, 4, ink)
        box(-10, -j * 4, 20, 3, '#e59851')
      }
      if (!s.hero.routes.includes(s.zone)) print('+', 0, -15, gold, 14, false)
    }
    return
  }
  if (k === 'keepsake') {
    shadow(12)
    c.translate(0, -8 + 2 * Math.sin(t * 3))
    ring(0, 0, 13, gold, 1.8)
    if (s.hero.lead === 0)
      for (let i of [-1, 1]) {
        oval(i * 5, i * 3, 3, 3, ink)
        for (let z = -1; z <= 1; z++) oval(i * 5 + z * 2, i * 3 - 4, 1, 1, ink)
      }
    if (s.hero.lead === 1) {
      box(-10, -7, 21, 15, ink)
      box(-9, -6, 19, 13, white)
      for (let i = -8; i <= 8; i++) box(i, 2 - Math.abs(i), 1, 1, '#ce7052')
      oval(0, 2, 2, 2, '#c94d44')
    }
    if (s.hero.lead === 2) {
      oval(-5, 0, 5, 5, gold)
      oval(-5, 0, 3, 3, ink)
      box(0, -1, 12, 3, gold)
      box(7, 2, 3, 4, gold)
    }
    return
  }
  if (k === 'seal') {
    if (s.depths.run.order[s.depths.run.index] === 2) {
      lily(0, -2, 15, true)
    } else {
      oval(0, -3, 15, 7, ink)
      oval(0, -4, 14, 6, '#4e7897')
      ring(0, -5, 11, '#aaedff', 2)
      box(-1, -16, 3, 13, gold)
      box(-6, -12, 13, 2, gold)
      box(-5, -6, 11, 2, gold)
    }
    return
  }
  shadow(10)
  if (k.startsWith('lot')) {
    ring(0, 0, 16, '#fff2b1', 1.8)
    box(-2, -24, 5, 25, ink)
    box(-1, -24, 3, 23, '#d58b54')
    box(-11, -24, 23, 17, ink)
    box(-10, -23, 21, 15, '#edac69')
    box(-9, -22, 19, 12, '#317a65')
    box(-1, -21, 3, 10, white)
    box(-5, -18, 11, 3, white)
    flower(-10, -2)
    flower(8, 1, white)
    return
  }
  if (k === 'sparkfish') {
    ring(0, -1, 15 + 2 * Math.sin(t * 4), '#ccfff9')
    c.translate(0, -10 + 2 * Math.sin(t * 3))
    for (const dy of [-3, 3]) oval(-12, dy, 5, 4, '#e26447')
    oval(0, 0, 12, 9, ink)
    oval(0, 0, 11, 8, '#ff9948')
    oval(1, 3, 9, 4, white)
    oval(7, -2, 3, 4, ink)
    box(6, -5, 2, 2, white)
    oval(-3, -8, 6, 3, gold)
    flower(-6, -8, '#ec6482')
    box(6, 3, 4, 1, ink)
    return
  }
  if (k === 'yard') {
    for (let i = 0; i < 5; i++) {
      box(-16, -19 + 4 * i, 34, 4, '#753f2b')
      box(-15, -19 + 4 * i, 32, 3, '#e09957')
    }
    for (let x of [-14, 14]) {
      box(x - 2, -25, 5, 26, ink)
      box(x - 1, -25, 3, 24, '#ae5c35')
      box(x - 2, -25, 5, 2, gold)
    }
    box(0, -28, 2, 22, ink)
    for (let i = 0; i < 15; i++) box(2, i - 26, i + 1, 1, '#d7f474')
    for (let i = 0; i < 4; i++) box(i - 10, i - 9, 23 - i * 2, 1, ink)
    return
  }
  if (k === 'finish' && s.end >= 0) {
    oval(0, -14, 19, 21, '#65e6fc5c')
    oval(0, -15, 14, 18, ink)
    oval(0, -15, 12, 16, '#ba8542')
    oval(0, -15, 10, 14, '#583773')
    oval(0, -15, 9, 13, '#416ca5')
    for (let i = 0; i < 5; i++) ring(0, -15, 2 + ((i * 3 + t * 4) % 10), '#64e5ff')
    for (let d of [-1, 1]) flower(d * 11, -3, d === 1 ? gold : '#8ed8f8')
    return
  }
  if (k === 'exit') return wingDoor(s, t)
  if (k === 'door') {
    oval(0, -3, 8, 4, '#4863a1')
    box(-1, -18, 3, 14, '#48365f')
    box(-8, -20, 17, 11, '#484584')
    box(-7, -19, 15, 9, '#7571af')
    print('→', 0, -16, white, 10, false)
    return
  }
  if (k === 'bead') return axolotl(t)

  if (k === 'crab') return crab(t, s.gates.includes('crown'))
  if (k.startsWith('star')) return stand(0, -9 + Math.sin(t * 4) * 2, 1, () => starfish(t))
  if (k === 'angler') return frog('angler', t * 3)
  if (k === 'rushes') {
    oval(0, -10, 17, 17, '#ffee763d')
    for (let i = -2; i <= 2; i++) stand(i * 6, Math.abs(i) * 2, 1, () => thing('reed', t))
    for (let i = 0; i < 6; i++) oval(Math.sin(t + i) * 13, -20 + Math.cos(t * 2 + i) * 6, 2, 2, gold)
    return
  }
  if (k === 'float') {
    ring(0, 0, 11 + Math.sin(t * 4) * 2, '#99ffe6')
    oval(0, -8, 6, 8, ink)
    oval(0, -8, 5, 7, white)
    box(-5, -11, 11, 6, '#ff6646')
    box(-1, -22, 3, 12, '#dc553f')
    box(-1, -22, 3, 3, white)
    return
  }
  if (k === 'fishing') {
    box(-10, -5, 18, 6, '#653a22')
    box(-9, -7, 16, 5, gold)
    for (let i = 0; i < 17; i++) {
      box(-9 + i, -6 - i, 3, 3, ink)
      box(-8 + i, -5 - i, 1, 1, gold)
    }
    box(9, -20, 1, 15, white)
    box(7, -9, 5, 4, '#ff553b')
    box(7, -5, 5, 3, white)
    return
  }
  if (npcs.includes(k) || ['granny', 'dot', 'twin'].includes(k)) return frog(k, t * 3)
  if (metals.includes(k) || k === 'stone') {
    let color = { copper: '#ff974f', iron: '#97cafa', moon: '#dda3ff', stone: '#b2c1b6' }[k]
    for (let [a, b] of [
      [6, -5],
      [-5, -6],
      [0, -10],
    ]) {
      oval(a, b, 7, 6, ink)
      oval(a, b, 6, 5, '#576074')
      oval(a - 1, b - 2, 5, 3, '#828fa0')
      box(a - 3, b - 5, 5, 6, color)
      box(a - 2, b - 6, 3, 2, white)
    }
  } else if (k === 'reed' || k === 'berry' || k === 'clue') {
    for (let i = -1; i <= 1; i++) {
      let h = i === 0 ? 19 : 14
      box(i * 5, -h, 2, h, '#276549')
      box(i * 5 + 1, -h + 1, 1, h - 2, green)
      if (k === 'reed') {
        box(i * 5 - 1, -h - 3, 4, 8, '#743d31')
        box(i * 5, -h - 2, 2, 4, gold)
      } else flower(i * 6, -h + 4, k === 'berry' ? '#ff4451' : '#c8ffff')
    }
  } else if (k === 'pad') {
    oval(0, -2, 15, 7, ink)
    oval(0, -3, 13, 6, '#569eb0')
    ring(0, -4, 9, '#a5fff2', 2)
    box(-2, -6, 5, 4, white)
  } else if (k === 'bell' || k === 'finish') {
    fieldProp(c, 8, t, 48)
  } else if (k === 'ferry') {
    lily(0, -4, 19, true)
    box(6, -25, 2, 23, ink)
    box(8, -25, 10, 6, '#ef6952')
  } else if (k === 'post') {
    box(-2, -16, 5, 16, ink)
    box(-12, -24, 24, 16, ink)
    box(-10, -22, 20, 12, '#ed7951')
    box(-7, -18, 14, 3, ink)
    box(7, -30, 2, 12, ink)
    box(9, -30, 6, 5, gold)
  } else if (k === 'choir') {
    oval(0, -4, 18, 7, ink)
    oval(0, -6, 17, 6, '#be7555')
    box(-13, -25, 2, 22, ink)
    box(11, -25, 2, 22, ink)
    box(-15, -27, 30, 4, '#fe8c74')
    flower(-11, -24)
    flower(11, -24)
    stand(2, -4 + Math.sin(t * 4) * 2, 0.8, () => thing('note', t))
  } else if (k === 'kiln' || k === 'quarry' || k === 'bridge') {
    oval(0, -10, 18, 19, ink)
    oval(0, -10, 16, 17, '#69778a')
    box(-17, -12, 35, 12, '#586278')
    oval(0, -8, 11, 13, ink)
    box(-11, -10, 23, 11, ink)
    if (k === 'kiln') {
      oval(0, -7, 7, 6, '#ff762a')
      oval(-1, -5, 4, 5, gold)
      box(7, -32, 7, 13, ink)
    } else {
      box(-16, -19, 4, 20, '#a86a41')
      box(12, -19, 4, 20, '#a86a41')
      box(-18, -22, 36, 4, '#e7974e')
      print('↑', 0, -11, gold, 11, false)
    }
  } else if (k === 'pie') {
    box(-18, -11, 36, 4, '#743a2d')
    box(-14, -7, 4, 8, ink)
    box(10, -7, 4, 8, ink)
    for (let i of [-8, 8]) {
      oval(i, -14, 8, 5, '#9b4227')
      oval(i, -16, 7, 3, '#ffba47')
      box(i, -19, 2, 6, '#d66831')
    }
  } else if (k === 'hat') {
    for (let j = 0; j < 10; j++) box(-j, -16 + j, 2 * j + 1, 1, j < 2 ? ink : white)
    box(-10, -7, 21, 6, ink)
    box(-9, -6, 19, 4, '#ffe99b')
    box(0, -14, 1, 7, '#c7af84')
  } else if (k === 'note') {
    oval(-4, -5, 5, 4, ink)
    oval(-4, -5, 4, 3, gold)
    box(-1, -20, 3, 16, gold)
    box(2, -20, 7, 4, gold)
  } else if (k === 'valve') {
    oval(0, -7, 7, 7, ink)
    oval(0, -7, 5, 5, '#ba6e40')
    box(-7, -16, 15, 7, ink)
    box(-6, -15, 13, 5, '#ebac65')
    box(-5, -14, 6, 1, white)
  } else if (k === 'book' || relics.includes(k)) {
    box(-9, -16, 18, 15, ink)
    box(-8, -15, 16, 12, k === 'book' ? '#a771b1' : white)
    box(-1, -15, 2, 12, '#ae653f')
    box(-5, -11, 10, 2, gold)
  } else {
    box(-3, -23, 6, 24, ink)
    box(-2, -23, 3, 22, '#ac6547')
    box(-12, -24, 25, 15, ink)
    box(-11, -23, 23, 12, '#bd7940')
    box(-10, -22, 21, 2, '#ffcf68')
    print(k === 'back' ? '↓' : '✦', 0, -18, white, 10, false)
  }
}
const guardians = new Image()
guardians.src = './assets/guardians.webp'
function snailBoss(e, t, wind) {
  const bob = Math.sin(t * 3.4),
    shiver = e.stage === 'charge' ? Math.sin(t * 33) : 0
  c.save()
  c.translate(-3 + shiver, -11 + bob)
  c.rotate(0.1 * bob)
  oval(0, 0, 13, 13, ink)
  oval(0, 0, 12, 12, '#9b462e')
  oval(0, -2, 11, 10, '#ff9b47')
  for (let j = 0; j < 90; j++) {
    const a = j * 0.135,
      r = 0.5 + j * 0.108
    const x = r * Math.cos(a),
      y = r * Math.sin(a) - 1
    box(x, y, 2, 2, '#ac4432')
    box(x, y - 0.8, 1, 1, '#ffdc76')
  }
  box(-7, -8, 4, 2, '#fff0ae')
  box(-9, -5, 2, 2, white)
  // Crown of the old mill, with a tiny clapper.
  oval(-2, -12, 5, 2, ink)
  oval(-2, -14, 4, 4, gold)
  box(-7, -13, 11, 2, '#bc5630')
  box(-3, -19, 3, 3, ink)
  box(-2, -19, 1, 2, gold)
  oval(-2 + Math.sin(t * 8) * 2, -10, 1, 1, gold)
  c.restore()
  const stretch = Math.sin(t * 5) * 1.25 - wind * 3
  oval(1, -3, 16 + stretch, 4, ink)
  oval(1, -3, 15 + stretch, 3, '#b8d764')
  for (const x of [-10, -6, -2, 2]) box(x, -3 + Math.sin(t * 6 + x), 2, 1, '#77ad50')
  oval(11 + stretch, -5, 6, 6, ink)
  oval(11 + stretch, -5, 5, 5, '#c7e873')
  for (const side of [-1, 1]) {
    c.save()
    c.translate(11 + stretch + side * 2.7, -8)
    c.rotate(0.21 * side + 0.13 * Math.sin(t * 3 + side))
    const y = -8 + wind * 3 + side * bob
    box(-1, y, 3, -y + 2, ink)
    box(0, y, 1, -y + 2, '#d0ec86')
    oval(0, y, 3, 4, ink)
    oval(0, y, 2, 3, white)
    oval(0.7, y + 0.6, 1, 2, ink)
    box(0, y - 1, 1, 1, white)
    c.restore()
  }
  box(10 + stretch, -5, 4, 1, ink)
  box(8 + stretch, -6, 2, 1, '#f18763')
}
function paperBoss(e, t) {
  const beat = Math.sin(t * (e.open ? 2 : 5.5))
  c.translate(0, -2 + beat * 1.6)
  for (const dir of [-1, 1]) {
    c.save()
    c.scale(dir, 1)
    c.translate(0, -3)
    c.rotate(-0.25 + beat * 0.1)
    box(0, -12, 17, 14, ink)
    box(1, -11, 15, 12, '#9b4e87')
    box(2, -11, 13, 10, '#ffaa64')
    for (let j = 0; j < 3; j++) {
      c.rotate(-0.15 + Math.sin(t * 7 + j) * 0.11)
      box(1, -12, 13, 11, ink)
      box(2, -11, 11, 9, j === 2 ? '#fff5b9' : '#f6bc75')
      if (j === 2) for (let y of [-9, -7, -5]) box(4, y, 5 + (y % 3), 1, '#b88458')
    }
    c.restore()
  }
  oval(0, -16, 10, 9, ink)
  oval(0, -16, 9, 8, '#674994')
  oval(0, -15, 8, 6, '#282742')
  for (const dir of [-1, 1]) {
    oval(dir * 4, -15, 3, 3, '#b98239')
    oval(dir * 4, -15, 2, 2, ink)
    box(dir * 4 - 1, -16, 2, 3, gold)
    box(dir * 4 - 1, -16, 1, 1, white)
  }
  box(-1, -14, 2, 2, '#ffbd5b')
  box(-9, -22, 19, 3, ink)
  box(-7, -22, 15, 2, gold)
  flower(0, -23, '#f297ab')
  const page = (t * 0.63) % 1
  c.save()
  c.translate(17 * Math.cos(t * 2), -12 - page * 16)
  c.rotate(t * 2)
  box(-2, -3, 5, 6, '#fff9cf')
  box(-1, -1, 3, 1, '#8e5671')
  c.restore()
}
function critter(e, t, wind) {
  const k = e.kind,
    col = ['#f28150', '#7cdeef', '#a072e3', '#e880bd', '#faa03c', '#ad82ed'][k]
  const phase = t * 9 + (e.seed || 0)
  if (k % 2) {
    c.translate(0, -3 + 2 * Math.sin(phase * 0.56))
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.translate(5, -9)
      c.rotate(-0.6 + Math.sin(phase * 2.3) * 0.65)
      oval(6, 0, 8, 4, ink)
      oval(6, 0, 7, 3, k === 3 ? '#ffc9df' : '#b8f5fb')
      if (k === 3) {
        oval(5, 5, 5, 4, ink)
        oval(5, 5, 4, 3, '#fbabd1')
        oval(8, 0, 2, 2, '#b65898')
      }
      box(5, -2, 5, 1, white)
      c.restore()
    }
  } else if (k === 0) {
    const jump = Math.max(0, Math.sin(phase)) * (e.moving ? 1 : 0.2)
    c.translate(0, -jump * 7)
    c.scale(1 - 0.12 * jump, 1 + 0.12 * jump)
    for (const x of [-7, 7]) oval(x, -2, 4, 2, ink)
  } else if (k === 2) {
    for (let i = -2; i <= 2; i++) {
      const y = -2 + Math.sin(i * 2 + phase) * 1.7
      oval(i * 4, y, 3, 2, ink)
      oval(i * 4, y - 1, 2, 1, '#6f46b7')
    }
  } else {
    for (const dir of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const y = -10 + i * 4
        box(dir * 9 - 3, y, 6, 2, ink)
        box(dir * 11 - 1, y + Math.sin(phase * 2 + i * 3) * 2, 2, 4, ink)
      }
  }
  oval(0, -7, 9, 8, ink)
  oval(0, -7, 8, 7, col)
  oval(-2, -10, 4, 2, '#ffe9b970')
  for (const x of [-4, 3]) {
    box(x, -8, 3, 4, ink)
    box(x, -8, 2, 2, wind > 0.4 ? '#ffcd52' : white)
    if (wind > 0.25) box(x + Math.sign(x) * 2, -10, 2, 2, ink)
  }
  if (k >= 4)
    for (const side of [-1, 1]) {
      const y = -16 + Math.sin(t * 6 + side)
      box(side * 5, y, 2, 6, gold)
      oval(side * 5, y, 2, 2, gold)
    }
  if (k === 5 || wind > 0.12) {
    oval(0, -4, 1 + wind, 1 + wind, ink)
    if (k === 5 && wind > 0.24) drawNote(10, -16)
  }
}
function foe(e, t, still) {
  const wind = e.wind > 0 ? 1 - e.wind / e.delay : 0
  const charge = e.stage === 'charge' || e.stage === 'wave'
  const tension = charge ? clamp(1 - e.wait, 0, 1) : wind
  const recoil = still ? 0 : e.flash / 0.16
  c.save()
  if (!still) {
    c.translate(0, -recoil * 2)
    c.rotate(-recoil * 0.16)
    if (!e.sprite && e.warden === undefined) c.scale(1 + 0.12 * tension, 1 - 0.16 * tension)
  }
  if (e.sprite) {
    const y = Math.sin(t * 3 + e.x) * 2.1
    stamp(c, e.sprite, e.boss ? 46 : 37, 0, y)
    if (e.sprite === 'eye') oval(Math.sin(t * 2) * 2, -17 + y, 2, 6, ink)
    if (e.boss)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + t * 1.5
        box(Math.cos(a) * 21, -18 + Math.sin(a) * 8, 2, 2, gold)
      }
  } else if (e.warden !== undefined) {
    const id = e.warden
    if (guardians.naturalWidth) {
      const size = guardians.naturalWidth / 2
      const bob = [0.9, 3, 2.4, 1.5][id] * Math.sin(t * 3)
      c.imageSmoothingEnabled = true
      c.drawImage(guardians, (id % 2) * size, Math.floor(id / 2) * size, size, size, -20, -35 + bob, 40, 40)
      c.imageSmoothingEnabled = false
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.7 + i / 3) % 1,
          x = (i % 2 ? 1 : -1) * (16 + Math.sin(t + i) * 4),
          y = -u * 32
        if (id === 1) ring(x, y, 2, '#d0fcff')
        else if (id === 2) oval(x, y, 2, 1, '#ffb3cb')
        else box(x, y, 2, 2, id === 0 ? '#ffc454' : '#c6a9ff')
      }
    } else oval(0, -10, 14, 12, '#694d94')
    if (e.phase === 2) ring(0, -3, 20, '#ffc252', 1)
  } else if (!e.boss) critter(e, t, wind)
  else if (e.kind === 0) {
    if (e.aim?.x < e.x) c.scale(-1, 1)
    snailBoss(e, t, tension)
  } else if (e.kind === 1) paperBoss(e, t)
  else
    for (let j = -1; j <= 1; j++) {
      const phase = t * 5 + j * 2
      stand(j * (11 + Math.sin(phase) * 1.5), -3 - (j === 0 ? 8 : 0) + Math.sin(phase) * 2, 0.69, () =>
        critter({ kind: 5 }, t + j, Math.max(0, Math.sin(phase))),
      )
      if (j === 0) drawNote(9 + Math.sin(t * 3) * 3, -25)
    }
  c.restore()
  if (wind > 0) {
    ring(0, -3, 14 - wind * 3, '#ffb676', 1.4)
    box(-1, -27, 3, 5, '#ffdb68')
    box(-1, -21, 3, 2, '#fffbd9')
  }
}

export class Painter {
  constructor(canvas) {
    this.labels = new Map()
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
  }
  coords(x, y) {
    return {
      x: ((x * this.canvas.width) / this.zoom / innerWidth - this.cx) / U,
      y: ((y * this.canvas.height) / this.zoom / innerHeight - this.cy) / U,
    }
  }
  draw(g, place, opts, controls = []) {
    const { canvas } = this,
      s = g.inside ? { ...g.s, ...g.view } : g.s,
      p = g.p,
      t = g.t
    let factor = Math.max(
      innerWidth / 648,
      innerHeight / 528,
      1.14,
      Math.min(innerWidth / 263, innerHeight / 402),
    )
    if (wide(s) && !isHike(s)) {
      const [, , width, height] = scenery(s)
      factor = Math.max(
        innerWidth / width,
        innerHeight / height,
        1.1,
        Math.min(innerWidth / 306, innerHeight / 525, 1.82),
      )
    }
    if (g.boss) {
      const [, , w, h] = scenery(s)
      factor = Math.max(
        innerWidth / w,
        innerHeight / h,
        innerHeight / 545,
        Math.min(innerWidth / 363, innerHeight / 440),
      )
    }
    if (s.zone === 'windvale' || s.zone === 'chimes' || isRamble(s.zone))
      // Keep touch targets clear of the quest panel on short landscape screens.
      factor = Math.max(
        innerWidth / 850,
        innerHeight / 720,
        Math.min(innerWidth / 354, innerHeight / 520),
        Math.min(innerWidth / 458, 1.22),
      )
    if (g.inside) {
      const [, , w, h] = scenery(s)
      factor = g.inside.home
        ? innerHeight > innerWidth
          ? Math.max(
              innerWidth / Math.max(595, w),
              innerHeight / (h + 74),
              Math.min(innerWidth / 400, innerHeight / 688),
            )
          : Math.max(innerHeight / (h + 72), Math.min(innerWidth / w, innerHeight / 565))
        : Math.max(
            innerWidth / Math.max(595, w),
            innerHeight / Math.max(490, h),
            Math.min(innerWidth / 337, innerHeight / 442),
          )
    }
    let W = Math.round(innerWidth / factor),
      H = Math.round(innerHeight / factor)
    const zoom = 2
    if (canvas.width !== W * zoom || canvas.height !== H * zoom) {
      canvas.width = W * zoom
      canvas.height = H * zoom
    }
    this.zoom = zoom
    c = this.ctx
    c.imageSmoothingEnabled = false
    c.setTransform(zoom, 0, 0, zoom, 0, 0)
    const x = place ? place.x + 0.5 : p.x,
      y = place ? place.y + 1 : g.boss ? p.y + clamp((g.boss.y - p.y) * 0.45 - 0.5, -3.85, 2.4) : p.y
    const dt = this.frameTime === undefined ? 0 : Math.max(0, t - this.frameTime)
    this.frameTime = t
    const resetCamera =
      this.subject !== p ||
      this.cameraW !== W ||
      this.cameraH !== H ||
      this.placing !== !!place ||
      place ||
      opts.calm
    this.subject = p
    this.cameraW = W
    this.cameraH = H
    this.placing = !!place
    this.camera = cameraFrame(s, W, H, x, y, resetCamera ? null : this.camera, dt)
    const cx = (this.cx = Math.round(this.camera.x * zoom) / zoom)
    const cy = (this.cy = Math.round(this.camera.y * zoom) / zoom)
    c.fillStyle = g.inside ? '#25172a' : '#175659'
    c.fillRect(0, 0, W, H)
    c.save()
    c.translate(cx, cy)
    const bg = sceneFor(s)
    if (g.inside) {
      c.imageSmoothingEnabled = true
      const [l, top, w, h] = scenery(s)
      c.save()
      c.fillStyle = '#321e29'
      c.fillRect(-cx, -cy, W, H)
      c.strokeStyle = '#492c35'
      c.lineWidth = 2
      c.beginPath()
      for (let v = -H; v < W; v += 13) {
        c.moveTo(v - cx, -cy)
        c.lineTo(v + H - cx, H - cy)
      }
      c.stroke()
      c.fillStyle = '#1f1623'
      c.fillRect(l - 9, top - 8, w + 18, h + 20)
      c.fillStyle = '#7e4940'
      c.fillRect(l - 5, top - 4, w + 10, h + 11)
      c.strokeStyle = '#ffcf8299'
      c.strokeRect(l - 2, top - 2, w + 4, h + 4)
      c.restore()
      roomBackdrop(c, g.inside, ...scenery(s), opts.calm ? 1 : t)
      c.imageSmoothingEnabled = false
    } else if (bg.naturalWidth) {
      c.imageSmoothingEnabled = false
      if (isHike(s)) drawTrail(c, s, bg, cx, cy, W, H, opts.calm ? 1 : t)
      else {
        // Preserve the artist's pixel clusters. Interpolating into the backing canvas
        // and then upscaling it again made the ground softer than everything on it.
        c.drawImage(bg, ...scenery(s))
      }
      if (s.zone === 'windvale') skyMargin(c, cx, cy, W, H, scenery(s)[3], opts.calm ? 1 : t)
      if (s.zone === 'orchid') {
        const moon = c.createRadialGradient(U * 12, U * 5, 12, U * 12, U * 5, 730)
        moon.addColorStop(0, '#8468db68')
        moon.addColorStop(1, '#0e144ace')
        c.fillStyle = moon
        c.fillRect(...scenery(s))
      }
      c.imageSmoothingEnabled = false
    }
    const chamber = g.inside ? null : hall(s)
    if (chamber) paintHall(c, chamber, opts.calm ? 1 : t)
    if (s.zone === 'dungeon') {
      const hue = wingLight[s.d],
        clock = opts.calm ? 1 : t
      // Set dressing stays beyond the actual edge and clear of combat targets.
      for (const [j, v] of chamber.vertices.entries()) {
        if (j % Math.ceil(chamber.vertices.length / 5)) continue
        const a = Math.atan2(v.y - 10, v.x - 12)
        stand(v.x * U + 48 * Math.cos(a), v.y * U + 48 * Math.sin(a), 1.05, () => landmark(s.d, clock, j))
      }
      if (s.room === 3) {
        const done = s.gates.includes(roomId(s))
        c.globalAlpha = 0.9
        for (let i = 0; i < 26; i++) {
          const x = 8 + i * 0.31,
            y = 10 - Math.sin(i * 0.126) * 5.45
          oval(x * U, y * U, 2, 2, done ? hue : ink)
        }
        c.globalAlpha = 1
      }
    }
    if (s.zone === 'hush') {
      const phase = opts.calm ? 1 : t
      c.save()
      for (let j = 0; j < 20; j++) {
        const x = ((j * 173 + phase * 18) % 790) - 99,
          y = (j * 257) % 520
        oval(x, y, 89, 6 + Math.sin(j) * 4, '#eeeeee15')
        if (j % 4 === 0) {
          c.globalAlpha = 0.14 + 0.12 * Math.sin(phase * 1.5 + j)
          stamp(c, 'shade', 93, x, y - 6)
          c.globalAlpha = 1
        }
      }
      const vignette = c.createRadialGradient(p.x * 24, p.y * 24, 51, p.x * 24, p.y * 24, 245)
      vignette.addColorStop(0, '#00000000')
      vignette.addColorStop(1, '#080614ad')
      c.fillStyle = vignette
      c.fillRect(...scenery(s))
      c.restore()
    }
    if (s.zone === 'chorus') {
      for (const x of [3.8, 20.2]) {
        c.globalAlpha = 0.7
        stamp(c, 'ghost', 58, 24 * x, 168 + (opts.calm ? 0 : Math.sin(t * 2 + x) * 6))
        c.globalAlpha = 1
      }
    }
    if (s.zone === 'gate') {
      mirrorGate(s.gates.includes('rescue') || (g.echo && dist(g.echo, g.objs[0]) < 1.6), opts.calm ? 1 : t)
    }
    if (s.zone === 'nursery' && s.guild?.ending) {
      for (const d of [-1, 1]) {
        stand((12 + 3 * d) * U, 9 * U, 1, () => {
          if (s.guild.ending === 'garden') {
            lily(0, 0, 20, true)
            lily(12, 15, 12, true)
          } else {
            box(-2, -30, 5, 31, ink)
            oval(0, -31, 17, 17, '#ffff8155')
            oval(0, -30, 10, 12, ink)
            oval(0, -30, 8, 10, gold)
            oval(0, -29, 5, 7, white)
            box(-10, -41, 21, 4, '#c84d38')
          }
        })
      }
    }
    if (s.zone === 'home' || s.zone === 'festival') {
      for (const bank of banks.slice(0, s.village?.land || 0))
        stand(bank.x * U, 0, 1, () => boardwalk(bank.x < 12 ? -1 : 1, opts.calm ? 0 : t))
    }
    if (s.zone === 'home' && s.bead?.nest) {
      for (const [x, y] of [
        [-2.9, 16.6],
        [-0.7, 17.1],
        [-1.9, 17.3],
      ])
        lily(x * U, y * U, 15, true)
    }
    if (s.zone === 'meadow') borders(s.village, opts.calm ? 0 : t)
    drawTerrain(c, s, opts.calm ? 1 : t, bg)
    const queue = depthQueue(c, p)
    if (isRamble(s.zone)) eveningAir(c, g, cx, cy, W, H, opts.calm)
    if (s.zone === 'woods') woodland(c, cx, cy, W, H, opts.calm ? 1 : t, opts.calm, queue)
    if (trips[s.zone]) {
      const clock = opts.calm ? 1 : t
      const corners = {
        woods: [
          [-5, 1],
          [7, 10],
          [22, 14],
          [33, 8],
          [17, 22],
          [-2, 19],
        ],
        honey: [
          [5, 17],
          [8, 7],
          [20, 6],
          [27, 4],
          [33, 14],
          [-5, 6],
          [-1, 19],
        ],
        reeds: [
          [6, 5],
          [2, 6],
          [13, 15.5],
          [21, 13.4],
          [-5.8, 13.4],
          [29, 6],
          [11.3, -2.8],
        ],
      }
      for (const [x, y] of corners[s.zone]) {
        if (Math.abs(x - p.x) > 16 || Math.abs(y - p.y) > 14) continue
        queue(
          y * U,
          () => stand(x * U, y * U, 1.3, () => trailScenery(s.zone, clock + x, x < 12 ? 1 : -1)),
          x * U,
          46,
        )
      }
      if (s.zone === 'woods')
        trips.woods.points.forEach(([x, y], i) => {
          if (s.gates.includes('woods:' + i))
            stand(x * U, y * U, 1.25, () => trailScenery('woods', clock + x, 1))
        })
    }
    if (s.zone === 'tokyo') {
      const time = opts.calm ? 1 : t
      avenues(c, time)
      for (let j = 0; j < 175; j++) {
        const x = ((j * 337) % 1190) - 292,
          y = ((j * 217 + time * 270) % 920) - 318
        box(x, y, 1, 6, '#a5eaff58')
        if (j % 9 === 0) oval(x, 2 + ((j * 73) % 421), 3 + ((time * 9 + j) % 7), 2, '#8bdfee5e')
      }
    }
    if (s.zone === 'chimes') underground(c, cx, cy, W, H, opts.calm ? 1 : t, s)
    if (s.zone === 'honey') cartTrack(c)
    if (s.zone === 'windvale') sky(c, cx, cy, W, H, opts.calm ? 1 : t, queue)
    if (!g.inside) {
      if (!chamber) shoreline(c, g, cx, cy, W, H, opts.calm ? 1 : t, queue)
      stage(c, g, cx, cy, W, H, opts.calm ? 1 : t, queue)
      if (s.zone === 'glade' || s.zone === 'honey') insects(g, opts.calm ? 1 : t, cx, cy, W, H, opts.calm)
      if (!isRamble(s.zone) && !isHike(s) && s.zone !== 'windvale' && s.zone !== 'chimes')
        atmosphere(s, opts.calm ? 1 : t, cx, cy, W, H)
    }
    const roam = wandering(g)
    const tracked =
      g.focus && g.t < g.focusUntil && g.objs.includes(g.focus)
        ? g.focus
        : roam
          ? g.goal?.object
          : objective(g)[1]
    const near = g.nearest
    if (place) {
      const { id, x, y, plots } = place
      for (const [i, j] of plots) box(i * U - 1, j * U - (id === 'kiln' ? 0 : 12), 23, 23, '#8df2b46e')
      box(
        x * U - 12,
        y * U - 12,
        47,
        id === 'kiln' ? 47 : 23,
        validPlot(s, id, x, y) ? '#afed74bb' : '#ff645ba6',
      )
    }
    for (const h of g.hazards) {
      c.globalAlpha = 0.4
      oval(h.x * U, h.y * U, h.r * U, h.r * U * 0.75, '#df232a')
      c.globalAlpha = 1
      if (s.zone === 'hush') {
        ring(h.x * U, h.y * U, h.r * U, '#080808', 5)
        print('!', h.x * U, h.y * U, white, 16)
      }
      ring(h.x * U, h.y * U, h.r * U, s.zone === 'hush' ? white : '#ffb197', 2)
      ring(h.x * U, h.y * U, h.r * U * (1 - h.t / h.max), s.zone === 'hush' ? white : '#ff4c3a', 2)
    }
    if (s.zone === 'home') {
      for (const [name, plot] of Object.entries(s.built)) {
        if (name === 'kiln') continue
        let x = (plot.x + 0.5) * U,
          y = plot.y * U
        for (let j = 0; j < 4; j++)
          flower(x + (j - 2) * 9, y + 8 + Math.cos(j) * 3, j % 2 ? '#ff8b89' : '#fff3ba')
      }
    }
    if (g.boss?.stage === 'wave') {
      const b = g.boss,
        k = b.wait / b.duration,
        now = b.wait < 0.32
      ring(p.x * U, p.y * U, 16 + 64 * k, now ? gold : '#b4f8ff', 3)
      ring(p.x * U, p.y * U, 16, gold, 1)
      print(
        now ? 'ПРЫЖОК!' : Math.ceil(b.wait * 10) / 10 + ' с',
        p.x * U,
        p.y * U - 49,
        now ? gold : white,
        11,
      )
    }
    if (g.boss?.hold > 0) {
      const frac = Math.min(1, g.boss.hold / 1.25)
      box(p.x * U - 20, p.y * U + 8, 40, 5, ink)
      box(p.x * U - 19, p.y * U + 9, Math.ceil(frac * 38), 3, gold)
    }
    if (g.boss?.stage === 'charge') {
      c.beginPath()
      c.moveTo(g.boss.x * U, g.boss.y * U)
      c.lineTo(g.boss.aim.x * U, g.boss.aim.y * U)
      c.lineWidth = 2
      c.strokeStyle = '#ffcb81'
      c.setLineDash([4, 3])
      c.stroke()
      c.setLineDash([])
    }
    if (
      routes[s.zone] &&
      s.hero &&
      (g.crossing || (s.hero.role === 'maker' && s.hero.routes.includes(s.zone)))
    ) {
      const [[x, y], [x2, y2]] = routes[s.zone]
      for (let j = 1; j < 12; j++) {
        const fraction = j / 12,
          xx = (x + (x2 - x) * fraction) * U,
          yy = (y + (y2 - y) * fraction) * U
        if (s.hero.role === 'maker')
          stand(xx, yy, 1, () => {
            c.rotate(Math.atan2(y2 - y, x2 - x) + Math.PI / 2)
            box(-14, -8, 28, 17, ink)
            box(-13, -7, 26, 15, '#cb7643')
            box(-13, -6, 26, 2, gold)
            box(-10, 1, 2, 2, ink)
            box(9, 1, 2, 2, ink)
          })
        else if (j % 2) lily(xx, yy + (opts.calm ? 0 : Math.sin(t * 4 + j) * 2), 12, j % 3 === 0)
      }
    }
    if (g.boss?.stage === 'echo' && g.echo) {
      c.save()
      c.setLineDash([6, 6])
      ring(g.echo.x * U, g.echo.y * U, 3 * U, white, 1.8)
      c.restore()
    }
    if (g.goal) ring(g.goal.x * U, g.goal.y * U, 8 + Math.sin(t * 6) * 2, white)
    const labelsToDraw = []
    if (this.map !== s.zone || this.state !== g.s) {
      this.labels.clear()
      this.state = g.s
      this.map = s.zone
    }
    for (let o of g.objs) {
      if (o.hidden || place?.id === o.type || (g.crossing?.toMine && o.type === 'echoCart')) continue
      if (o.x * U + cx < -130 || o.x * U + cx > W + 130 || o.y * U + cy < -90 || o.y * U + cy > H + 140) {
        this.labels.delete(o.key)
        continue
      }
      const width =
        ((o.sprite !== undefined || o.piece
          ? 54
          : o.type === 'cottage'
            ? 88
            : o.type === 'smithHouse'
              ? 72
              : 0) ||
          eveningSizes[o.type] ||
          windSizes[o.type] ||
          landmarks[o.type] ||
          abyssSprites[o.type] ||
          resourceWidth(o.type) ||
          (entrance(s, o.type) >= 0 ? entranceSize(s, o.type) : o.type === 'snail' ? 72 : 32)) * 1.21
      queue(
        o.y * U,
        () =>
          stand(o.x * U, o.y * U, 1.21, () => {
            const sel =
              tracked === o ||
              (o.type === 'seal' && !g.boss?.open && g.boss?.warden !== 3 && o === g.objs[g.boss?.mark])
            if (entrance(s, o.type) < 0 && (o === near || sel)) ring(0, 0, 15, sel ? gold : white, 1.5)
            const route = entrance(s, o.type) >= 0
            const locked = o.type === 'exit' && !!lockExit(g)
            const clock = opts.calm ? 1 : t
            if (eveningSizes[o.type]) eveningItem(c, o, s, clock)
            else if (o.type === 'fishing') fieldProp(c, 7, clock, 37)
            else if (o.type === 'letter') fieldProp(c, 9, clock, 32)
            else if (o.routine) resident(o, clock, s, opts.calm)
            else if (o.type === 'klepa') frog('klepa', clock * 3, 1, '', '', 'straw')
            else if (o.type === 'host' || o.type === 'guest') {
              if (o.kind === 'bead') petSprite('bead', clock, true, 1)
              else frog(o.kind, clock * 3, 1, '', '', o.hat)
            } else if (windSizes[o.type]) windItem(c, o, s, clock)
            else if (drawDecor(c, o, clock, s)) {
              if (o.sprite === 4 || o.sprite === 8)
                for (let i = 0; i < 3; i++) {
                  const v = (clock * 0.55 + i / 3) % 1
                  oval(-7 + Math.sin(v * 6) * 2, -39 - v * 14, 1 + v * 1.5, 2, '#fff6d97a')
                }
            } else if (route) {
              if (!drawEntrance(c, s, o.type, clock, o === near, locked, opts.calm)) thing(o.type, clock, s)
            } else if (!drawFind(c, o.type, clock, g.mining?.o === o && !opts.calm ? g.mining : null))
              thing(o.type, clock, s)
            if (route && s.village) trimmings(s.village, o.type, clock)
            if (route && (sel || o === near)) ring(0, 4, 14, sel ? gold : white, 1.3)
            if (s.built[o.type] && o === tracked) ring(0, -12, 23 + Math.sin(clock * 4), gold, 1.3)
            if (s.built[o.type]) {
              let a = (s.built[o.type].rotation * Math.PI) / 2
              flower(Math.sin(a) * 14, Math.cos(a) * -11 - 3, gold)
            }
            let y = -(o.type === 'pad' || o.type === 'seal'
              ? 14
              : ['angler', 'exit', 'nest'].includes(o.type)
                ? 41
                : 33)
            if (resourceWidth(o.type)) y = -resourceWidth(o.type) - 5
            if (abyssSprites[o.type]) y = -abyssSprites[o.type] - 6
            if (landmarks[o.type]) y = -landmarks[o.type] * 0.92
            if (o.type === 'bell' || o.type === 'finish') y = -48
            if (o.type === 'book') y = 15
            if (o.type === 'snail') y = -74
            if (o.type === 'keeper' || o.type === 'surveyor' || o.type === 'shurik') y = -48
            if (o.type === 'finish' && s.end >= 0) y = -43
            if (route) y = -(entranceSize(s, o.type) + 3)
            if (o.sprite !== undefined || o.piece) y = -55
            if (o.type === 'host' || o.type === 'guest') y = -48
            if (eveningSizes[o.type]) y = -eveningSizes[o.type] - 5
            if (windSizes[o.type]) y = -windSizes[o.type] - 4
            if (o.type === 'leave') y = -13
            if (o.type === 'cottage') y = -86
            else if (o.type === 'smithHouse') y = -73
            else if (isVenue(o.type) && !route && !landmarks[o.type]) y = o.type === 'ranger' ? -56 : -17
            const quieter = tracked && tracked === g.focus && tracked !== o && dist(o, tracked) < 3.3
            y = labelOffset(s.zone, o, y, route)
            const shown =
              !place &&
              !quieter &&
              (!roam || sel || dist(o, p) < 2.7) &&
              (sel ||
                eveningSizes[o.type] ||
                (windSizes[o.type] && o.type !== 'sketch') ||
                (o.type === 'sketch' && g.scan > 0 && dist(o, p) < 6) ||
                isVenue(o.type) ||
                o.type === 'host' ||
                o.type === 'guest' ||
                o.type === 'leave' ||
                o.type.startsWith('lot') ||
                o.type.startsWith('shortcut') ||
                abyssSprites[o.type] ||
                landmarks[o.type] ||
                o.type === 'pilot' ||
                o.type === 'keepsake' ||
                (route && o.type !== 'door') ||
                o === near ||
                [
                  'snail',
                  'minecart',
                  'surveyor',
                  'shurik',
                  'keeper',
                  'seal',
                  'yard',
                  'sparkfish',
                  'bead',
                  'angler',
                  'crab',
                  'fishing',
                  'book',
                  'postBoss',
                  'back',
                  'quarry',
                  'bridge',
                  'exit',
                  'finish',
                  ...npcs,
                ].includes(o.type))
            const lx = o.x * U,
              ly = o.y * U + y * 1.21,
              sz = Math.max(8, 13 / factor)
            c.font = '900 ' + sz + 'px Nunito, sans-serif'
            const half = Math.ceil(c.measureText(o.name).width / 2) + 5
            const tx = clamp(lx + cx, half, W - half) - cx
            const target = visibility({
              x: lx + cx,
              y: ly + cy,
              width: W,
              height: H,
              hud: (innerHeight < 500 ? 80 : 112) / factor,
              dx: p.x * U - tx,
              dy: p.y * U - ly,
              half,
              shown,
            })
            const free =
              target &&
              clearance(
                controls,
                (tx + cx) * factor,
                (ly + cy) * factor,
                half * factor,
                (sz / 2 + 3) * factor,
              )
            const alpha = approach(this.labels.get(o.key), target * free, dt)
            this.labels.set(o.key, alpha)
            if (alpha > 0.025) labelsToDraw.push({ o, tx, ly, sel, sz, alpha, above: y < 0 })
          }),
        o.x * U,
        width,
      )
    }
    if (place) {
      const { x, y, id, rotation } = place
      stand((x + 0.5) * U, (y + (id === 'kiln' ? 0.5 : 0)) * U, 1.21, () => {
        if (!drawEntrance(c, s, id, t, true, false, opts.calm)) thing(id, t)
        const a = (rotation * Math.PI) / 2
        flower(Math.sin(a) * 16, Math.cos(a) * -11 - 3, gold)
        print(['↑', '→', '↓', '←'][rotation], 0, -entranceSize(s, id) - 4)
      })
    }
    if (g.echo)
      queue(g.echo.y * U, () =>
        stand(g.echo.x * U, g.echo.y * U, 1.27, () => {
          c.globalAlpha = g.echo.twin ? 1 : 0.6
          frog('twin', opts.calm ? 1 : t * 3, -1, '', '', g.echo.twin ? '' : s.hat, s.hero)
          c.globalAlpha = 1
          ring(0, 0, 15, '#a6fff7', 2)
          if (!g.echo.twin) print(Math.ceil(g.echo.left), 0, -32, '#a6fff7')
        }),
      )
    for (const e of g.enemies) {
      const rush =
        !opts.calm && e.stage === 'charge' && e.wait < 0.36 ? Math.sin((e.wait / 0.36) * Math.PI) : 0
      const x = e.x + (rush ? (e.aim.x - e.x) * rush : 0),
        y = e.y + (rush ? (e.aim.y - e.y) * rush : 0)
      queue(y * U, () =>
        stand(x * U, y * U, e.boss ? 2.1 : 1.28, () => {
          shadow(12)
          c.globalAlpha = e.flash > 0 ? 0.4 : e.kind === 1 && !e.boss && !g.scan ? 0.54 : 1
          foe(e, opts.calm ? 1 : t, opts.calm)
          c.globalAlpha = 1
          if (e.boss && !e.open) ring(0, -10, 20, '#adfff7', 1)
          box(-12, 5, 24, 3, ink)
          box(-11, 6, Math.ceil((22 * e.hp) / e.max), 1, '#ff7663')
        }),
      )
    }
    const b = g.buddy
    if (b && !place)
      queue(b.y * U, () =>
        stand(b.x * U, b.y * U, 1.1, () => {
          shadow(9)
          if (!opts.calm)
            c.translate(
              0,
              b.joy ? -6 * Math.abs(Math.sin(b.joy * 9)) : b.moving ? -4 * Math.abs(Math.sin(b.step)) : 0,
            )
          petSprite(b.id, opts.calm ? 1 : t, b.joy > 0, b.dir)
          if (g.enemies.length) {
            const col = pets[b.id].color
            box(-9, 2, 18, 3, ink)
            box(-8, 3, 16 * Math.max(0, 1 - g.petWait / pets[b.id].cooldown), 1, col)
            if (b.id === 'moth' && g.petWait === 0) ring(0, -12, 16, col)
          }
        }),
      )
    queue(p.y * U, () =>
      stand(p.x * U, p.y * U, 1.31, () => {
        if (place) c.globalAlpha = 0.35
        shadow(11)
        if (!opts.calm) c.translate(0, -Math.sin((g.jump / 0.32) * Math.PI) * 18)
        if (g.immune > 0 && Math.sin(t * 31) < 0) c.globalAlpha = 0.5
        if (blue(s) && g.bonus) ring(0, -2, 17, '#7bdcff', 2)
        if (g.crossing?.toMine) c.translate(0, -11)
        else if (!opts.calm && g.crossing && g.crossing.role !== 'maker')
          c.translate(
            0,
            -Math.abs(Math.sin(g.crossing.t * Math.PI * (g.crossing.role === 'scout' ? 2 : 5))) * 12,
          )
        const arc = (start, duration) => Math.sin(Math.PI * clamp((t - start) / duration, 0, 1))
        const reach = arc(g.swingTime, 0.31)
        const work = g.mining
        const tool = work ? (s.items.pick2 ? 'pick2' : 'pick1') : null
        const motion = opts.calm
          ? {}
          : {
              walk: p.walk && !g.jump,
              step: p.step,
              land: arc(g.landTime, 0.2),
              jump: Math.sin((g.jump / 0.32) * Math.PI),
              inflate: arc(g.callTime, 0.55),
              reach,
              tool,
              mine: work ? Math.max(0, Math.sin((work.t / 0.52 - 0.46) * 2.46)) ** 3 : 0,
              look: p.dy * 0.65,
            }
        const dir = work ? Math.sign(work.o.x - p.x) : reach > 0.01 ? g.swingDir : Math.sign(p.dx)
        frog(
          blue(s) ? 'twin' : 'pip',
          opts.calm ? 1 : t * 2,
          dir || 1,
          s.wear,
          tool || s.hand,
          s.hat,
          s.hero,
          { ...motion, lit: s.gates.includes('chime:3') },
        )
        if (g.crossing?.toMine) sticker(c, 4, 0, 15, 38)
      }),
    )
    queue.flush()
    if (g.mining) {
      const { o, n, t } = g.mining
      const x = o.x * U - 18,
        y = Math.max(p.y, o.y) * U + 10
      box(x - 1, y - 1, 38, 6, ink)
      for (let j = 0; j < 3; j++) {
        box(x + 12 * j, y, 11, 4, '#48605d')
        box(x + 12 * j, y, Math.round(11 * clamp(n - j + t / 0.52, 0, 1)), 4, gold)
      }
    }
    for (let { o, tx, ly, sel, sz, alpha, above } of labelsToDraw.sort((a, b) => a.sel - b.sel)) {
      c.globalAlpha = alpha
      print(o.name, tx, ly, sel ? gold : white, sz)
      if (sel && above)
        print('▼', tx, ly - 14 + (opts.calm ? 0 : Math.sin(t * 4) * 1.5), '#ffe06e', 10, false)
      c.globalAlpha = 1
    }
    for (let f of g.effects) {
      let a = 1 - f.life / f.max,
        x = f.x * U,
        y = f.y * U
      c.globalAlpha = Math.min(1, (1 - a) * 3)
      if (f.type === 'music') drawNote(x + 10 + Math.sin(a * 6) * 4, y - 15 - a * 25)
      if (f.type === 'spring') lily(x, y, 10, true)
      if (f.type === 'heart') stand(x + Math.sin(a * 7) * 4, y - 27 - 20 * a, 1.6, () => heart(0, 0))
      if (f.type === 'pulse') ring(x, y, 2 + a * 55, f.color, 2)
      if (f.type === 'text') print(f.txt, x, y - 24 - a * 20, f.color, 9)
      if (f.type === 'spark')
        for (let i = 0; i < 6; i++) box(x + Math.sin(i * 2) * a * 23, y - 10 - a * (7 + i * 2), 3, 3, white)
      if (f.type === 'line' || f.type === 'bolt') {
        const xx = x + (f.tx * U - x) * a,
          yy = y + (f.ty * U - y) * a
        if (f.type === 'line') {
          c.beginPath()
          c.moveTo(x, y - 13)
          c.lineTo(xx, yy - 10)
          c.strokeStyle = f.color
          c.lineWidth = 2
          c.stroke()
        }
        oval(xx, yy - 10, 4, 4, f.color)
        oval(xx - 1, yy - 11, 2, 2, white)
      }
    }
    c.restore()
    if (Number.isFinite(tracked?.x) && !place) {
      const tx = tracked.x * U + cx,
        ty = tracked.y * U + cy
      const ax = clamp(tx, 20, W - 20),
        ay = clamp(ty, Math.min((innerHeight < 500 ? 80 : 139) / factor, H * 0.38), H - 100 / factor)
      if (Math.abs(tx - ax) + Math.abs(ty - ay) > 23)
        stand(ax, ay, 1, () => {
          oval(0, 0, 9, 9, ink)
          c.rotate(Math.atan2(ty - ay, tx - ax))
          c.fillStyle = gold
          c.beginPath()
          c.moveTo(6, 0)
          c.lineTo(-4, -5)
          c.lineTo(-2, 0)
          c.lineTo(-4, 5)
          c.fill()
        })
    }
  }
}
export function portrait(who, hat = '', profile) {
  const temp = document.createElement('canvas'),
    prior = c
  temp.width = temp.height = 64
  c = temp.getContext('2d')
  c.fillStyle = '#459c8b'
  c.fillRect(0, 0, 64, 64)
  if (regions[who]) {
    hat = regions[who].hat
    who = regions[who].kind
  }
  if (trips[who]) [who, hat] = trips[who].avatar
  if (who === 'klepa') hat = 'straw'
  if (who === 'ulya') {
    who = 'dot'
    hat = 'mailCap'
  }
  if (who === 'ugu' || who === 'lotusKeeper') eveningTile(c, who === 'ugu' ? 0 : 1, 32, 65, 56)
  else if (['chorister', 'king', 'queen'].includes(who)) stamp(c, who, 62, 32, 55)
  else if (who === 'crab') stand(32, 52, 1.7, () => crab(1))
  else stand(32, 59, hat || who === 'angler' ? 1.56 : 2, () => frog(who, 0.9, 1, '', '', hat, profile))
  c = prior
  return temp.toDataURL()
}

function boardwalk(side, t) {
  box(-28, 53, 56, 385, '#10273372')
  box(-25, 49, 50, 383, '#472938')
  for (let i = 0; i < 38; i++) {
    const y = 49 + i * 10
    const x0 = -24 + (i % 2),
      w = 47 - (i % 3)
    box(x0, y, w, 9, ['#b8683f', '#c87c48', '#9e5341', '#d88446', '#bd6b40'][i % 5])
    box(x0 + 1, y, w - 2, 1, '#ffb96a')
    box(x0 + 1, y + 8, w - 2, 1, '#793e35')
    for (let n = 0; n < 5; n++)
      box(((i * 19 + n * 13) % 31) - 18, y + 2 + n, 3 + ((n + i) % 9), 1, n % 2 ? '#fda45677' : '#823e3577')
    for (let d of [-22, 18]) box(d, y, 4, 9, '#43223851')
    for (let d of [-19, 18]) box(d, y + 4, 2, 2, ink)
    if (i % 5 !== 0) {
      const x = side * 23
      box(x - 3, y - 9, 6, 11, '#3f2a32')
      box(x - 2, y - 9, 4, 10, '#b56332')
      box(x - 1, y - 9, 1, 10, '#f5b858')
      if (i % 4) {
        for (const z of [-3, 2]) {
          oval(x + z, y + z, 5, 4, '#164e46')
          oval(x + z, y + z - 2, 4, 3, '#529541')
          box(x + z - 2, y + z - 4, 3, 2, '#9bce51')
        }
        if (i % 3 === 0) flower(x + side * 2, y, i % 2 ? '#ff9aaa' : '#fff0c8')
      }
    }
    if (i % 5 === 0) {
      const x = side * 20
      box(x - 4, y - 15, 9, 20, '#673c32')
      box(x - 3, y - 14, 6, 16, '#a15e35')
      oval(x, y - 15, 6, 3, '#ffcf89')
      if (i % 2) flower(x, y - 19, i % 3 ? '#fb8fb6' : white)
      else {
        const y0 = y - 24 + Math.sin(t * 2 + i)
        oval(x, y0, 11, 12, '#ffc75252')
        oval(x, y0, 6, 9, ink)
        oval(x, y0, 5, 7, '#ff963f')
        box(x - 2, y0 - 4, 5, 8, white)
      }
    }
  }
  for (const y of [145, 310, 394]) {
    for (let i = 0; i < 4; i++) {
      const x = -side * (22 + i * 8)
      box(x - 4, y, 9, 23, '#673c32')
      box(x - 3, y + 1, 7, 19, '#efa95a')
      box(x - 3, y + 1, 2, 18, '#ffcf87')
    }
    flower(-side * 13, y + 1)
  }
}
function borders(v, t) {
  for (const [x, level] of [
    [8, 1],
    [16, 2],
  ]) {
    if (v.land >= level) continue
    const edge = x * U
    box(x === 8 ? -36 : edge, -24, 228, 528, '#0c413ca0')
    for (let i = 0; i < 26; i++) {
      const y = i * 21 - 12,
        dx = Math.sin(t * 0.8 + i * 7) * 2
      oval(edge, y, 10, 14, '#174345')
      oval(edge + dx, y - 3, 9, 13, '#42814b')
      oval(edge + dx, y - 6, 7, 9, '#8dc451')
      if (i % 3 === 0) flower(edge + dx, y - 6, i % 2 ? '#ff8b94' : white)
    }
    print(level === 1 ? 'Запад' : 'Восток', edge, 235, gold, 9)
  }
}
function trimmings(v, k, t) {
  const house = v.houses[k]
  if (k === 'meadow') {
    for (let i = 0; i < Object.keys(v.houses).length; i++)
      flower(
        (i % 2 ? -1 : 1) * (14 + Math.floor(i / 2) * 6),
        4 - (i % 3) * 2,
        [gold, white, '#ffa5ca'][i % 3],
      )
  }
  if (!house) return
  if (k === 'tavern' || k === 'boutique') {
    for (let i = 0; i < house.level; i++) flower((i - (house.level - 1) * 0.5) * 7, -52, gold)
  }
  if (k === 'tavern') {
    for (let i = 0; i < 3; i++)
      oval(16 + 3 * Math.sin(t + i), -50 - i * 5 - ((t * 3) % 5), 2 + i, 2 + i, '#fff4e2ae')
    if (v.served.length) print('zZ', -23, -37, white, 8)
  }
  if (k === 'boutique') {
    for (let i = 0; i < 9 && v.decor.includes(0); i++) {
      const x = (i - 4) * 6,
        y = -29 - Math.abs(i - 4)
      oval(x, y, 3, 3, ink)
      oval(x, y, 2, 2, [gold, '#fd729e', '#80fff1'][i % 3])
      if (Math.sin(t * 5 + i) > 0) box(x, y, 2, 2, white)
    }
    if (v.decor.includes(1)) for (let i = 0; i < 6; i++) flower((i - 2.5) * 7, 2, i % 2 ? '#fa728e' : white)
    if (v.decor.includes(2)) {
      oval(-27, -17, 9, 11, '#ffcd5b88')
      oval(-27, -17, 6, 8, ink)
      oval(-27, -17, 5, 7, gold)
      box(-28, -20, 3, 7, white)
    }
    if (v.till > 0) print('+' + v.till, 25, -40, gold)
  }
}
export function festivalFrame(canvas, s, t, phase, calm) {
  const previous = c
  c = canvas.getContext('2d')
  const bg = sceneFor(s),
    clock = calm ? 0 : t
  const colours = ['#ff6587', '#ffe488', '#68e4e6', '#d78cfd', '#ff9857']
  box(0, 0, 336, 250, '#498467')
  if (bg.naturalWidth) c.drawImage(bg, 0, 0, 336, 250)
  box(0, 0, 336, 250, '#0c453961')
  oval(168, 132, 142, 88, '#17484e82')
  oval(168, 130, 140, 86, '#fac56975')
  oval(168, 130, 92, 55, '#1b7785')
  oval(168, 127, 89, 52, '#63d6c6')
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * i) / 5
    lily(168 + 80 * Math.cos(angle), 127 + 45 * Math.sin(angle), 11, i % 2)
  }
  const guests = [
    'granny',
    'moss',
    'dot',
    'tad',
    'smith',
    'angler',
    'pip',
    'bead',
    'crab',
    'sparkfish',
    'plum',
    'astronomer',
    ...(s.villageFrom === 'home' ? ['twin'] : []),
  ]
  for (let i = 0; i < guests.length; i++) {
    const a = (2 * Math.PI * i) / guests.length - 0.5 + Math.sin(clock * 1.6) * 0.06
    const x = 168 + Math.cos(a) * 119,
      y = 144 + Math.sin(a) * 78
    const kind = guests[i],
      jump = calm ? 0 : Math.max(0, Math.sin(clock * 6.28 + i * 2.7)) * 12
    stand(x, y, 1.3, () => {
      shadow(11)
      c.translate(0, -jump)
      if (kind === 'bead') axolotl(clock, true, 1)
      else if (kind === 'crab') crab(clock, true)
      else if (kind === 'sparkfish') thing(kind, clock, s)
      else
        frog(
          kind,
          clock * 6.28 + i,
          x > 168 ? -1 : 1,
          '',
          '',
          kind === 'plum' ? 'beret' : kind === 'astronomer' ? 'dusk' : kind === 'pip' ? s.hat : '',
          s.hero,
        )
      if (jump > 9) print(i % 2 ? '♪' : 'Ква', 0, -37, white, 8)
    })
  }
  const pulse = (calm || t > 1.45) && Math.abs(phase) <= 0.28
  ring(168, 136, calm ? 37 : 38 + phase * 46, pulse ? white : ink, 3)
  oval(168, 134, 26, 26, '#1c5751')
  print('★', 168, 134, pulse ? gold : '#8ed5b5', 36, false)
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? 316 : 20) + (i % 3) * 6 - 6 + Math.sin(i + clock * 2) * 6
    const y = 275 - ((i * 73 + clock * 37) % 328)
    box(x, y, 1, 28, white)
    oval(x, y, 10, 13, ink)
    oval(x, y, 9, 12, colours[i % 5])
    oval(x - 3, y - 5, 2, 3, white)
    box(x - 1, y + 12, 3, 3, colours[i % 5])
  }
  for (let i = 0; i < 50; i++)
    box(((i * 47) % 336) + Math.sin(clock * 3 + i) * 8, (i * 61 + clock * 33) % 250, 3, 5, colours[i % 5])
  c = previous
}

function drawNote(x, y) {
  oval(x - 2, y, 3, 2, white)
  box(x, y - 9, 2, 10, white)
  box(x, y - 9, 6, 3, gold)
}
function pack(profile, bob, t, motion) {
  const role = profile.role
  if (profile.pack && profile.pack !== 'base') {
    c.save()
    c.translate(-15, -6 + bob)
    c.rotate(-0.08 + (motion.walk ? Math.sin(motion.step) * 0.12 : 0))
    const honey = profile.pack === 'honey',
      mail = profile.pack === 'mail'
    const rim = honey ? '#9a4f28' : mail ? '#127282' : '#c35566'
    const face = honey ? '#ffa72c' : mail ? '#38bbaa' : '#ff9da7'
    const light = honey ? '#ffe87b' : mail ? '#8beac9' : '#ffe6ca'
    if (honey) {
      oval(-4, -9, 4, 4, ink)
      oval(-4, -9, 3, 3, '#f8ffed')
      oval(-7, -6, 4, 3, ink)
      oval(-7, -6, 3, 2, '#bde3fc')
    } else if (mail) {
      box(-4, -13, 6, 9, ink)
      box(-3, -12, 4, 7, '#ffeaba')
    } else {
      box(-3, -12, 4, 8, ink)
      box(-2, -11, 2, 7, '#80e3ea')
      oval(-1, -13, 2.5, 4, ink)
      oval(-1, -13, 1.4, 3, '#fc985c')
    }
    box(-6, -7, 14, 13, ink)
    box(-5, -8, 12, 15, ink)
    box(-5, -6, 12, 11, rim)
    box(-4, -7, 10, 9, face)
    box(-3, -6, 9, 3, light)
    box(-5, -2, 11, 1, ink)
    if (honey) {
      box(-5, 2, 11, 2, '#60352b')
      const x = -2 + Math.round(Math.sin(t * 2) * 1.5)
      oval(x, 2, 3, 3, ink)
      oval(x, 2, 2, 2, gold)
      box(x - 1, 1, 1, 1, white)
      if (motion.lit)
        for (const i of [1, 2]) {
          const k = (i * 0.5 + t * 0.24) % 1
          box(-10 + Math.cos(k * 10) * 3, 6 - k * 19, 1.8, 1.8, '#fff484')
        }
    } else if (mail) {
      box(-5, -3, 9, 7, ink)
      box(-4, -2, 7, 5, '#fff3bb')
      box(-2, -1, 3, 3, '#e65d42')
    } else {
      oval(0, 0, 3.8, 3.8, '#fffbd9')
      oval(0, 0, 2, 2, '#ffa33b')
      if (motion.walk)
        for (let j = 0; j < 3; j++) {
          const a = (motion.step / (Math.PI * 2) + j / 3) % 1
          box(
            -7 - a * 10,
            3 - a * 10 + Math.sin(j * 3 + a * 6) * 2,
            2,
            2,
            ['#ffabab', '#99fbe0', '#ffe089'][j],
          )
        }
    }
    c.restore()
    return
  }
  c.save()
  c.translate(-13, -7 + bob)
  if (role === 'scout') {
    box(-3, -14, 7, 13, ink)
    box(-2, -13, 5, 10, '#ffc374')
    box(-5, -14, 11, 4, ink)
    box(-4, -13, 9, 2, white)
    box(-2, -12, 5, 1, '#a85e3d')
  } else if (role === 'maker') {
    box(-1, -14, 4, 12, ink)
    box(0, -14, 2, 11, '#d7a348')
    box(-4, -15, 9, 5, ink)
    box(-3, -14, 7, 3, '#afd6dc')
  } else {
    box(-3, -16, 5, 15, ink)
    box(-2, -15, 3, 13, gold)
    for (let j = 0; j < 3; j++) box(-1, -13 + j * 3, 1, 2, ink)
  }
  box(-5, -6, 11, 12, ink)
  box(-4, -5, 9, 10, { singer: '#b685c9', scout: '#ca793f', maker: '#886044' }[role])
  box(-4, -5, 9, 4, { singer: '#e2b9ee', scout: '#f1ba68', maker: '#ce8954' }[role])
  box(-2, -2, 4, 4, ink)
  box(-1, -1, 2, 2, gold)
  c.restore()
}
// Character creation and the diary share the actual animated player sprite.
export function previewHero(canvas, profile, t, hat = '', twin = false, coat = '', weapon = '') {
  const previous = c
  c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  c.clearRect(0, 0, canvas.width, canvas.height)
  const x = canvas.width / 2,
    y = canvas.height - 12
  stand(x, y, 1, () => {
    ring(0, 4, 40 + Math.sin(t * 2) * 2, '#b4ffed', 1)
    lily(0, 2, 26, false)
    flower(19, 3, '#ffa6cb')
    flower(24, 0, '#ffdfa1')
    shadow(16)
    const bounce = profile.role === 'scout' ? Math.max(0, Math.sin(t * 3)) * 5 : 0
    stand(0, -3 - bounce, 1.55, () => frog(twin ? 'twin' : 'pip', 1 + t * 3, 1, coat, weapon, hat, profile))
    if (profile.role === 'singer')
      for (let j of [0, 1])
        drawNote(26 + Math.sin(t * 3 + j) * 3 + j * 10, -24 - j * 10 - Math.sin(t * 3) * 2)
    if (profile.role === 'maker')
      for (let j = 0; j < 3; j++) {
        const y = -29 + ((t * 7 + j * 6) % 15)
        box(24 + j * 3, y, 4, 1, gold)
        box(25 + j * 3, y - 1, 1, 4, white)
      }
  })
  c = previous
}
