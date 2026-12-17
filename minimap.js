import { sketched } from './sketches.js'
import { crystals } from './chimes.js'
import { hall, contour } from './arenas.js'
import { roomBackdrop } from './rooms.js'
import { docks } from './edges.js'
import { title, objective, dist } from './world.js'
import { scenery, destination, horizontal, vertical, wide, canWander, wandering } from './trails.js'
import { hikes, isHike, point } from './hikes.js'
import { terrain } from './biomes.js'
import { npcs, deposits } from './content.js'
import { regions } from './loot.js'

const groups = ['Все', 'Пути', 'Жители', 'Добыча', 'Места']
const colors = ['#ffc94b', '#78fded', '#ffadd6', '#c7f781', '#d6c3ff']
const exits = [
  'springGate',
  'owlGate',
  'toWoods',
  'echoArch',
  'echoCart',
  'skiff',
  'balloon',
  'ridge',
  'leave',
  'airport',
  'bridge',
  'minecart',
  'temple',
  'portal',
  'quarry',
  'back',
  'door',
  'exit',
  'moonDoor',
  'boat',
  'glade',
  'beach',
  'meadow',
  'finish',
  'ferry',
]
const people = [
  'ugu',
  'lotusKeeper',
  'klepa',
  'host',
  'guest',
  ...npcs,
  'granny',
  'pilot',
  'surveyor',
  'dot',
  'bead',
  'angler',
  'crab',
  'snail',
  'shurik',
  'keeper',
  'wagon',
  'chorister',
]
const finds = [
  ...crystals.map((v) => v.id),
  ...deposits,
  'rushes',
  'reed',
  'berry',
  'stone',
  'cache',
  'pie',
  'float',
]
function group(s, k) {
  if (exits.includes(k) || destination(s, k)) return 1
  if (people.includes(k)) return 2
  if (finds.includes(k) || /^(star[ABC]$|letter|lost)/.test(k)) return 3
  return 4
}
export function pins(g, filter = 0) {
  const target = objective(g)[1]
  return g.objs
    .filter((o) => !o.hidden && (o.type !== 'sketch' || sketched(g.s)))
    .map((o) => ({ o, kind: group(g.s, o.type), active: target === o, d: dist(g.p, o) }))
    .filter((v) => !filter || v.kind === filter)
    .sort((a, b) => b.active - a.active || a.d - b.d)
}
function bounds(s) {
  if (hall(s) || isHike(s) || terrain[s.zone]?.rings) return scenery(s)
  const [l, r] = wide(s) ? horizontal(s) : [1, 23]
  const [t, base] = vertical(s),
    b = docks[s.zone]?.[2] || base
  return [(l - 2) * 24, (t - 2) * 24, (r - l + 4) * 24, (b - t + 4) * 24]
}
export function projection(s, w, h) {
  const [x, y, width, height] = bounds(s)
  const margin = w * 0.022
  return (o) => [
    margin + ((o.x * 24 - x) * (w - margin * 2)) / width,
    margin + ((o.y * 24 - y) * (h - margin * 2)) / height,
  ]
}
export function navigate(g, o) {
  if (o.hidden || !g.objs.includes(o)) return false
  g.focus = o
  g.focusUntil = g.t + Math.max(6, dist(g.p, o) * 0.35 + 4)
  g.towards(o)
  return true
}
function draw(canvas, g, img, list, full) {
  const c = canvas.getContext('2d'),
    { width: w, height: h } = canvas,
    s = g.view || g.s,
    project = projection(s, w, h)
  const size = full ? 11 : 5,
    geo = terrain[s.zone]
  c.fillStyle = '#153e43'
  c.fillRect(0, 0, w, h)
  if (g.inside || img?.naturalWidth) {
    c.globalAlpha = full ? 0.57 : 0.47
    const [x, y, width, height] = scenery(s)
    const [l, t] = project({ x: x / 24, y: y / 24 }),
      [r, b] = project({ x: (x + width) / 24, y: (y + height) / 24 })
    if (g.inside) roomBackdrop(c, g.inside, l, t, r - l, b - t)
    else c.drawImage(img, l, t, r - l, b - t)
    c.globalAlpha = 1
  }
  c.lineCap = c.lineJoin = 'round'
  if (hall(s) && !g.inside) {
    const chamber = hall(s)
    contour(c, chamber, project)
    c.fillStyle = chamber.colors[1] + '55'
    c.fill()
    c.strokeStyle = chamber.colors[2]
    c.lineWidth = full ? 4 : 1.75
    c.stroke()
  }
  if (geo?.rings) {
    c.beginPath()
    for (const ring of geo.rings) {
      c.moveTo(...project(ring[0]))
      for (const v of ring) c.lineTo(...project(v))
      c.closePath()
    }
    c.fillStyle = geo.edge + '24'
    c.fill('evenodd')
    c.lineWidth = full ? 3 : 1.6
    c.strokeStyle = geo.edge
    c.stroke()
  } else if (geo || isHike(s)) {
    c.beginPath()
    if (geo)
      for (const [a, b] of geo.border || geo.edges) {
        c.moveTo(...project(a))
        c.lineTo(...project(b))
      }
    else for (let u = 0; u <= hikes[s.zone].length; u++) c.lineTo(...project(point(s, u)))
    c.strokeStyle = '#08283bcb'
    c.lineWidth = size * (geo?.border ? 1.2 : 3.2)
    c.stroke()
    c.strokeStyle = geo?.edge || '#eedcb0'
    c.lineWidth = size * (geo?.border ? 0.55 : 1.6)
    c.stroke()
  }
  if (!full && g.goal && !isHike(s)) {
    c.save()
    c.beginPath()
    for (const v of [g.p, ...(g.goal.path || []), g.goal]) c.lineTo(...project(v))
    c.lineWidth = 5
    c.strokeStyle = '#143738'
    c.stroke()
    c.setLineDash([3, 5])
    c.strokeStyle = '#fff9b6'
    c.lineWidth = 2.5
    c.stroke()
    c.restore()
  }
  function mark(o, color, r, kind) {
    const [x, y] = project(o)
    c.save()
    c.translate(x, y)
    c.fillStyle = color
    c.strokeStyle = '#0c2434'
    c.lineWidth = full ? 3 : 2
    c.beginPath()
    if (kind === 'me') {
      c.rotate(Math.atan2(o.dy, o.dx))
      c.moveTo(r * 1.25, 0)
      c.lineTo(-r, r * 0.83)
      c.lineTo(-r * 0.64, 0)
      c.lineTo(-r, -r * 0.83)
    } else if (kind === 1 || kind === 0) {
      c.moveTo(0, -r * 1.27)
      c.lineTo(r, 0)
      c.lineTo(0, r * 1.27)
      c.lineTo(-r, 0)
    } else if (kind === 'enemy') {
      c.moveTo(0, -r)
      c.lineTo(r, r)
      c.lineTo(-r, r)
    } else c.arc(0, 0, r, 0, Math.PI * 2)
    c.closePath()
    c.fill()
    c.stroke()
    c.restore()
  }
  for (let i = list.length - 1; i >= 0; i--) {
    const { o, kind, active } = list[i]
    mark(o, colors[active ? 0 : kind], size * (active ? 1.4 : kind === 1 ? 1 : 0.8), active ? 0 : kind)
  }
  for (const e of g.enemies) mark(e, '#ff6167', size * (e.boss ? 1.9 : 1.25), 'enemy')
  mark(g.p, '#fff', size * 1.6, 'me')
  return project
}
const shortNames = {
  spring: 'Купель',
  owl: 'Мостки',
  chimes: 'Шахта',
  home: 'Причал',
  festival: 'Праздник',
  tokyo: 'Квакокио',
  fern: 'Тропа',
  stream: 'Ручей',
  woods: 'Лес',
  arena: 'Арена',
  meadow: 'Слобода',
  glade: 'Заводь',
  beach: 'Пляж',
  gate: 'Зазеркалье',
  chorus: 'Зал хора',
  hush: 'Бесцветье',
}
let previous,
  time = -1
export function updateMini(el, g, img) {
  if (previous === g.objs && time <= g.t && g.t - time < 0.105) return
  previous = g.objs
  time = g.t
  const s = g.s,
    name =
      g.inside?.name ||
      regions[s.zone]?.short ||
      shortNames[s.zone] ||
      (s.zone === 'dungeon' ? 'Зал ' + (s.room + 1) + '/5' : title(s))
  if (el.lastElementChild.textContent !== name) el.lastElementChild.textContent = name
  const list = pins(g)
  const verticalMap = ['chimes', 'owl'].includes(g.view.zone)
  el.classList.toggle('verticalMap', verticalMap)
  const h = verticalMap ? 243 : 118
  if (el.firstElementChild.height !== h) el.firstElementChild.height = h
  draw(
    el.firstElementChild,
    g,
    img,
    wandering(g)
      ? list
          .filter((v) => v.d < 4 || v.o === g.goal?.object)
          .map((v) => ({ ...v, active: v.o === g.goal?.object }))
      : list,
    false,
  )
}
export function showMap(g, img, { menu, scroll, btn, row, close, toggleWalk }, filter = 0) {
  const list = pins(g, filter),
    heading = g.inside?.name || title(g.s),
    goal = objective(g)[0]
  const go = (o) => {
    close()
    navigate(g, o)
  }
  menu(heading, () =>
    scroll(
      '<div class="mapView"><canvas width="640" height="406" aria-label="Карта местности"></canvas></div><div class="mapKey">➤ Ты　<b>◆ Цель</b>　<span>▲ Враг</span></div><small>' +
        goal +
        '</small>' +
        (canWander(g)
          ? btn(
              wandering(g) ? 'Показывать все метки' : 'Гулять без меток',
              toggleWalk,
              'full' + (wandering(g) ? ' sun' : ''),
            )
          : '') +
        '<div class="mapFilters">' +
        groups
          .map((label, i) =>
            btn(
              label,
              () => showMap(g, img, { menu, scroll, btn, row, close, toggleWalk }, i),
              filter === i ? 'sun' : '',
            ),
          )
          .join('') +
        '</div>' +
        (list
          .map(({ o, kind, active, d }) =>
            row(
              '<i class="mapDot" style="background:' +
                colors[active ? 0 : kind] +
                '"></i>' +
                (o.name || groups[kind]),
              (active ? 'Цель' : groups[kind]) + ' · ' + Math.ceil(d) + ' кл.',
              btn('Идти', () => go(o), active ? 'sun' : ''),
            ),
          )
          .join('') || '<p>Здесь таких меток пока нет.</p>'),
    ),
  )
  const canvas = document.querySelector('.mapView canvas')
  if (['chimes', 'owl'].includes(g.view.zone)) {
    canvas.parentElement.classList.add('verticalMap')
    canvas.height = 862
  }
  const project = draw(canvas, g, img, list, true)
  canvas.onclick = (e) => {
    const rect = canvas.getBoundingClientRect()
    const nearest = list
      .map(({ o }) => {
        const [x, y] = project(o)
        return {
          o,
          d: Math.hypot(
            e.clientX - rect.left - (x * rect.width) / canvas.width,
            e.clientY - rect.top - (y * rect.height) / canvas.height,
          ),
        }
      })
      .sort((a, b) => a.d - b.d)[0]
    if (nearest?.d < 16) go(nearest.o)
  }
}
