// Pixel art drawn at a constant virtual resolution, independently of display density.
import { objective, clamp, dist, roomId } from './world.js'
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
function frog(kind, phase, dir = 1, coat = '', weapon = '') {
  const hero = kind === 'pip' || kind === 'twin'
  const skin = hero
    ? '#acf240'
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
  let bob = Math.round(Math.sin(phase) * 0.8)
  // Flippers and belly.
  for (let x of [-7, 7]) {
    oval(x, -4, 5, 4, ink)
    oval(x, -4, 4, 3, skin)
    box(x - 4, -2, 9, 2, ink)
    box(x - 3, -3, 7, 2, skin)
  }
  oval(0, -7, 9, 7, ink)
  oval(0, -7, 8, 6, { coat: '#d98c55', stars: '#af91df', rain: '#5ebbe1' }[coat] || skin)
  oval(1, -6, 5, 4, coat ? gold : '#fff1ad')
  if (hero) {
    box(-10, -9, 6, 8, ink)
    box(-9, -8, 4, 6, '#a45a39')
    box(-8, -6, 2, 2, gold)
  }
  c.translate(0, bob)
  if (hero) {
    box(-14, -13 + bob, 8, 4, ink)
    box(-16, -14 + bob, 5, 4, ink)
    box(-15, -13 + bob, 6, 2, scarf)
  }
  box(-9, -12, 18, 6, ink)
  box(-8, -11, 16, 4, scarf)
  box(-5, -8, 11, 1, '#ffeb99')
  oval(0, -16, 11, 7, ink)
  oval(0, -16, 10, 6, skin)
  for (let x of [-6, 6]) {
    oval(x, -20, 5, 6, ink)
    oval(x, -20, 4, 5, skin)
    oval(x - 1, -23, 2, 1, '#eafa92')
  }
  oval(1, -14, 8, 3, '#fff2b7')
  box(-1, -14, 4, 1, ink)
  box(-2, -15, 1, 1, ink)
  box(3, -15, 1, 1, ink)
  for (let x of [-6, 6]) {
    if (phase % 12 < 0.22 && phase > 0) {
      box(x - 2, -19, 5, 1, ink)
    } else {
      oval(x, -20, 3.55, 3.95, '#fffde8')
      oval(x + 1, -20, 2.4, 3.3, '#30211f')
      box(x, -19, 2, 2, '#954523')
      box(x, -22, 2, 2, '#ffffff')
    }
    box(x - 1, -16, 3, 2, '#ff9381')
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
  }
  if (weapon) {
    box(10, -12, 2, 12, ink)
    box(11, -11, 1, 10, '#b3633a')
    oval(11, -11, 4, 4, ink)
    oval(11, -11, 3, 3, weapon === 'wand' ? '#64eee0' : weapon === 'chime' ? gold : '#e595ff')
    box(10, -13, 2, 2, white)
  }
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

const scenes = {}
function sceneFor(s) {
  const name =
    {
      festival: 'village',
      home: 'dock',
      gate: 'dock',
      quarry: 'mill',
      dungeon: ['mill', 'archive', 'tower'][s.d],
    }[s.zone] || 'dock'
  if (!scenes[name]) {
    scenes[name] = new Image()
    scenes[name].src = './assets/' + name + '.webp'
  }
  return scenes[name]
}
sceneFor({ zone: 'festival' })
function thing(k, t) {
  shadow(10)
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
    box(-14, -32, 4, 33, '#683332')
    box(10, -32, 4, 33, '#683332')
    box(-18, -34, 36, 5, ink)
    box(-17, -34, 34, 2, '#de8650')
    oval(0, -24, 3, 6, ink)
    oval(0, -15, 9, 10, ink)
    oval(0, -15, 7, 9, '#ee9235')
    oval(-1, -16, 5, 7, gold)
    box(-11, -11, 23, 5, ink)
    box(-10, -10, 21, 3, gold)
    oval(0, -5, 2, 2, gold)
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
  } else if (k === 'kiln' || k === 'quarry' || k === 'bridge' || k === 'exit') {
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
    print(k === 'back' ? '↓' : k === 'door' ? '→' : '✦', 0, -18, white, 10, false)
  }
}
function foe(e, t) {
  const colors = ['#ec764e', '#7cdeef', '#a072e3', '#e880bd', '#faa03c', '#ad82ed']
  if (e.boss) {
    if (e.kind === 0) {
      oval(-3, -9, 12, 12, ink)
      oval(-3, -9, 11, 11, '#bd6635')
      oval(-3, -11, 9, 8, '#ffa33c')
      ring(-3, -10, 6, '#ae5035', 2)
      box(-5, -12, 4, 4, white)
      oval(2, -3, 15, 4, ink)
      oval(2, -3, 14, 3, '#c7dd70')
      for (let x of [10, 15]) {
        box(x, -14, 1, 14, ink)
        oval(x, -14, 2, 3, ink)
        box(x, -15, 1, 2, white)
      }
    } else if (e.kind === 1) {
      thing('book', t)
      box(-8, -21, 17, 8, ink)
      box(-5, -19, 3, 2, gold)
      box(3, -19, 3, 2, gold)
      flower(0, -24)
    } else
      for (let j = -1; j <= 1; j++) stand(j * 10, -6 + (j === 0 ? -8 : 0), 0.7, () => foe({ kind: 5 }, t))
    return
  }
  const col = colors[e.kind]
  if (e.kind % 2) for (let i of [-1, 1]) oval(8 * i, -8 + Math.sin(t * 15) * 2, 6, 4, '#c9ffff')
  oval(0, -7, 9, 8, ink)
  oval(0, -7, 8, 7, col)
  oval(-2, -10, 4, 2, '#ffe9b970')
  for (let x of [-4, 3]) {
    box(x, -8, 3, 4, ink)
    box(x, -8, 2, 2, white)
  }
  if (e.kind >= 4) {
    box(-6, -18, 2, 6, gold)
    box(5, -18, 2, 6, gold)
  }
}
export class Painter {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
  }
  coords(x, y) {
    return {
      x: ((x * this.canvas.width) / this.zoom / innerWidth - this.cx) / U,
      y: ((y * this.canvas.height) / this.zoom / innerHeight - this.cy) / U,
    }
  }
  draw(g, place, opts) {
    const { canvas } = this,
      s = g.s,
      p = g.p,
      t = g.t
    let factor = Math.max(
      innerWidth / 648,
      innerHeight / 528,
      1.14,
      Math.min(innerWidth / 263, innerHeight / 402),
    )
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
    const x = place ? (place.id === 'kiln' ? 12 : place.x + 0.5) : p.x,
      y = place ? (place.id === 'kiln' ? 10 : place.y) : p.y
    const cx = (this.cx = Math.round(clamp(W / 2 - x * U, W - 612, 36)))
    const cy = (this.cy = Math.round(clamp(H * 0.5 - y * U, H - 504, 24)))
    c.fillStyle = '#175659'
    c.fillRect(0, 0, W, H)
    c.save()
    c.translate(cx, cy)
    const bg = sceneFor(s)
    if (bg.naturalWidth) {
      c.imageSmoothingEnabled = true
      c.drawImage(bg, -36, -24, 648, 528)
      c.imageSmoothingEnabled = false
    }
    if (s.zone === 'dungeon') {
      const hue = ['#ffda78', '#8cfcff', '#f4beff'][s.d]
      // Different landmarks for each room in the same wing.
      if (s.room === 1) {
        for (let [x, y] of [
          [4, 10],
          [6, 14],
          [18, 6],
          [19, 12],
          [8, 5],
          [16, 14],
        ]) {
          stand(x * U, y * U, 1.35, () => {
            thing('stone', t)
            flower(-6, -7, hue)
          })
        }
      }
      if (s.room === 2 || s.room === 4) {
        c.globalAlpha = 0.52
        for (let i = 0; i < 2; i++) ring(U * 12, U * 9.1, U * (s.room === 4 ? 5.8 : 4.7) + i * 4, hue, 1.5)
        for (let k = 0; k < 12; k++) {
          let a = (Math.PI * k) / 6,
            r = U * (s.room === 4 ? 5.8 : 4.7)
          oval(U * 12 + Math.cos(a) * r, U * 9.1 + Math.sin(a) * r * 0.65, 3, 3, hue)
        }
        c.globalAlpha = 1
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
    if (s.zone === 'gate') {
      for (let yy = 1; yy <= 18; yy++)
        if (yy !== 9 && yy !== 8 && yy !== 10) lily(13.45 * U, yy * U, 13, yy % 3 === 0)
      if (!s.gates.includes('rescue') && !(g.echo && dist(g.echo, g.objs[0]) < 1.6))
        for (let j = 0; j < 6; j++) box(319, 183 + j * 12, 12, 10, '#563c3c')
    }
    for (let k = 0; k < 46; k++) {
      let x = ((k * 139) % 600) + Math.sin(k + t) * 5,
        y = ((k * 97) % 462) + Math.cos(k + t) * 8
      c.globalAlpha = 0.5 + 0.4 * Math.sin(k + t * 2)
      box(x, y, 2, 2, k % 3 ? white : '#94ffff')
    }
    c.globalAlpha = 1
    const [_, tracked] = objective(g)
    const near = g.nearest
    if (place) {
      const id = place.id
      if (id === 'kiln')
        for (let j = 6; j < 14; j++)
          for (let i = 8; i < 16; i++) {
            box(i * U - 12, j * U - 12, 23, 23, '#19313493')
          }
      let { x, y } = place
      box(
        x * U - 12,
        y * U - 12,
        47,
        id === 'kiln' ? 47 : 23,
        validPlot(s, id, x, y) ? '#afed74bb' : '#ff645ba6',
      )
      stand((x + 0.5) * U, (y + (id === 'kiln' ? 0.5 : 0)) * U, 1, () => {
        thing(id, t)
        print(['↑', '→', '↓', '←'][place.rotation], 0, -32)
      })
    }
    for (const h of g.hazards) {
      c.globalAlpha = 0.4
      oval(h.x * U, h.y * U, h.r * U, h.r * U * 0.75, '#df232a')
      c.globalAlpha = 1
      ring(h.x * U, h.y * U, h.r * U, '#ffb197', 2)
      ring(h.x * U, h.y * U, h.r * U * (1 - h.t / h.max), '#ff4c3a', 2)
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
    if (g.goal) ring(g.goal.x * U, g.goal.y * U, 8 + Math.sin(t * 6) * 2, white)
    const labelsToDraw = []
    for (let o of g.objs) {
      if (o.hidden) continue
      stand(o.x * U, o.y * U, 1.21, () => {
        const sel = tracked === o
        if (o === near || sel) ring(0, 0, 15, sel ? gold : white, 1.5)
        thing(o.type, t)
        if (s.built[o.type]) {
          let a = (s.built[o.type].rotation * Math.PI) / 2
          flower(Math.sin(a) * 14, Math.cos(a) * -11 - 3, gold)
        }
        let y = -(o.type === 'pad' ? 14 : 33)
        if (
          !place &&
          (sel ||
            o === near ||
            ['fishing', 'book', 'postBoss', 'back', 'quarry', 'bridge', 'exit', 'finish', ...npcs].includes(
              o.type,
            ))
        ) {
          const lx = o.x * U,
            ly = o.y * U + y * 1.21
          if (lx + cx > 18 && lx + cx < W - 18 && ly + cy > 18) labelsToDraw.push({ o, lx, ly, sel })
        }
        if (sel && !place) print('▼', 0, y - 11 + Math.sin(t * 4) * 2, '#ffe06e', 10, false)
        if (g.mining?.o === o) {
          box(-13, 6, 26, 4, ink)
          box(-12, 7, Math.floor((g.mining.n + g.mining.t / 0.52) * 8), 2, gold)
        }
      })
    }
    for (let { o, lx, ly, sel } of labelsToDraw.sort((a, b) => a.sel - b.sel)) {
      const sz = Math.max(8, 13 / factor),
        w = (o.name.length * 0.32 + 1) * sz
      print(o.name, clamp(lx + cx, w, W - w) - cx, ly, sel ? gold : white, sz)
    }
    if (g.echo)
      stand(g.echo.x * U, g.echo.y * U, 1.27, () => {
        c.globalAlpha = g.echo.twin ? 1 : 0.6
        frog('twin', t * 3, -1)
        c.globalAlpha = 1
        ring(0, 0, 15, '#a6fff7', 2)
        if (!g.echo.twin) print(Math.ceil(g.echo.left), 0, -32, '#a6fff7')
      })
    for (const e of g.enemies) {
      const rush = e.stage === 'charge' && e.wait < 0.36 ? Math.sin((e.wait / 0.36) * Math.PI) : 0
      const x = e.x + (rush ? (e.aim.x - e.x) * rush : 0),
        y = e.y + (rush ? (e.aim.y - e.y) * rush : 0)
      stand(x * U, y * U, e.boss ? 2.1 : 1.28, () => {
        shadow(12)
        c.globalAlpha = e.flash > 0 ? 0.4 : e.kind === 1 && !e.boss && !g.scan ? 0.54 : 1
        foe(e, t)
        c.globalAlpha = 1
        if (e.boss && !e.open) ring(0, -10, 20, '#adfff7', 1)
        box(-12, 5, 24, 3, ink)
        box(-11, 6, Math.ceil((22 * e.hp) / e.max), 1, '#ff7663')
      })
    }
    stand(p.x * U, p.y * U, 1.31, () => {
      shadow(11)
      if (!opts.calm) c.translate(0, -Math.sin((g.jump / 0.32) * Math.PI) * 18)
      if (g.immune > 0 && Math.sin(t * 31) < 0) c.globalAlpha = 0.5
      frog(s.end === 1 ? 'twin' : 'pip', p.walk ? t * 20 : t * 2, p.dx < 0 ? -1 : 1, s.wear, s.hand)
    })
    for (let f of g.effects) {
      let a = 1 - f.life / f.max,
        x = f.x * U,
        y = f.y * U
      c.globalAlpha = Math.min(1, (1 - a) * 3)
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
    if (tracked?.x && !place) {
      const tx = tracked.x * U + cx,
        ty = tracked.y * U + cy
      const ax = clamp(tx, 20, W - 20),
        ay = clamp(ty, Math.min(110 / factor, H * 0.28), H - 100 / factor)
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
export function portrait(who) {
  const temp = document.createElement('canvas'),
    prior = c
  temp.width = temp.height = 64
  c = temp.getContext('2d')
  c.fillStyle = '#459c8b'
  c.fillRect(0, 0, 64, 64)
  stand(32, 59, 2, () => frog(who, 0))
  c = prior
  return temp.toDataURL()
}
