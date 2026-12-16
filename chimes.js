// The crystal order is the melody of this save, even across a reload.
export const crystals = [
  { id: 'violetVein', name: 'Аметист', sign: 'Луна', shape: '☾', x: 12, y: 12, tint: '#dfb3ff' },
  { id: 'amberVein', name: 'Янтарь', sign: 'Солнце', shape: '☀', x: 41, y: 12, tint: '#ffc356' },
  { id: 'lagoonVein', name: 'Лазурит', sign: 'Капля', shape: '◆', x: 43, y: 33, tint: '#67eff0' },
]
export const isCrystal = (k) => crystals.some((v) => v.id === k)
export const mineOpen = (s) => s.gates.includes('echoRide')
export const songOrder = (s) => s.gates.filter(isCrystal).map((k) => crystals.findIndex((v) => v.id === k))
export const encore = (s) => [1, 2, 3].filter((i) => s.gates.includes('chime:' + i)).length
export function validMine(s) {
  if (s.zone === 'chimes' && !mineOpen(s)) return false
  const notes = songOrder(s),
    n = encore(s)
  if (notes.length && (!mineOpen(s) || new Set(notes).size !== notes.length)) return false
  if (n && notes.length < 3) return false
  for (let i = 1; i <= n; i++) if (!s.gates.includes('chime:' + i)) return false
  return true
}
export function mineObjects(s, add) {
  if (s.zone === 'honey') {
    add('echoArch', 15.3, 19.35, mineOpen(s) ? 'Карманная шахта' : 'Шёпот')
    add('echoCart', 18.8, 18.75, 'Вагонетка')
  }
  if (s.zone !== 'chimes') return
  add('skiff', 23, 68.6, 'В Медовку')
  add('organ', 32.7, 60.9, 'Патефон')
  for (const v of crystals) if (!s.gates.includes(v.id)) add(v.id, v.x, v.y, v.name)
  add('sleepy', 8, 40.5, 'Сонный гриб')
}
export function echoReady(g) {
  const arch = g.objs.find((o) => o.type === 'echoArch')
  return !!(arch && g.echo && Math.hypot(g.echo.x - arch.x, g.echo.y - arch.y) < 1.85)
}
export function mineGoal(g, target) {
  const { s } = g
  if (s.zone === 'honey') {
    if (g.crossing?.toMine) return ['Спуск под Медовку', null]
    if (!mineOpen(s) && echoReady(g)) return target('Скорее в вагонетку!', 'echoCart')
    if (!mineOpen(s) && s.gates.includes('cartHint') && Math.hypot(g.p.x - 17, g.p.y - 19) < 7)
      return target('Квакни у арки', 'echoArch')
    return null
  }
  if (s.zone !== 'chimes') return null
  const v = crystals.find((v) => !s.gates.includes(v.id))
  if (v) return target('Добудь ноты · ' + songOrder(s).length + '/3', v.id)
  if (!encore(s)) return target('Сыграй на патефоне', 'organ')
  return target('Обратно в Медовку', 'skiff')
}
export function mineAction(g, k) {
  const { s, ui } = g
  if (s.zone === 'honey') {
    if (k !== 'echoArch' && k !== 'echoCart') return false
    if (k === 'echoArch' && !mineOpen(s)) {
      if (g.cd > 0 && !echoReady(g)) ui.toast('Набери воздуха и квакни')
      else if (!echoReady(g)) g.croak()
      if (echoReady(g)) ui.toast('Эхо держит арку. Садись в вагонетку!')
      return true
    }
    if (!mineOpen(s) && !echoReady(g)) {
      if (!s.gates.includes('cartHint')) {
        s.gates.push('cartHint')
        g.save()
      }
      ui.dialog([
        [
          'Пип',
          'На днище выцарапано «Билет на двоих». Ага! Оставлю эхо у лиловой арки слева и вернусь в вагонетку, пока оно не исчезло.',
        ],
      ])
      return true
    }
    if (k === 'echoArch') {
      g.go('chimes')
      return true
    }
    if (!mineOpen(s)) {
      s.gates.push('echoRide')
      g.save()
    }
    const { x, y } = g.objs.find((o) => o.type === 'echoArch')
    g.goal = null
    g.crossing = { toMine: true, role: 'cart', from: { x: g.p.x, y: g.p.y }, x, y, t: 0 }
    ui.sound('lily1')
    return true
  }
  if (s.zone !== 'chimes') return false
  if (k === 'skiff') g.go('honey')
  else if (isCrystal(k)) {
    if (!s.gates.includes(k) && !g.mining) g.mining = { o: g.objs.find((o) => o.type === k), t: 0, n: 0 }
  } else if (k === 'organ') {
    if (songOrder(s).length === 3) ui.chimeGame()
    else
      ui.dialog([
        [
          'Пип',
          'Вместо пластинки три ямки. Лиловая, золотая, голубая. Нацарапано «В каком порядке добудешь ноты, так я и спою».',
        ],
      ])
  } else if (k === 'sleepy') {
    g.fx('heart', g.p, 1)
    ui.dialog([
      ['Пип', 'У гриба под шляпкой крохотная кроватка. Над ней три пылинки. Тихо… Кажется, они ему снятся.'],
    ])
  } else return false
  return true
}
export function tuneCrystal(g, o) {
  const i = crystals.findIndex((v) => v.id === o.type)
  if (i < 0 || g.s.zone !== 'chimes' || g.s.gates.includes(o.type)) return false
  g.s.gates.push(o.type)
  g.objs = g.objs.filter((v) => v !== o)
  g.fx('music', o, 1.4)
  g.ping(crystals[i].sign + ' · ' + songOrder(g.s).length + '/3', o, crystals[i].tint)
  g.ui.sound('lily' + i)
  g.save()
  return true
}
export function phrase(s, level, random = Math.random) {
  const order = songOrder(s)
  if (order.length !== 3 || !Number.isInteger(level) || level < 1 || level > 3) return null
  const notes =
    level === 1
      ? [...order, order[0]]
      : Array.from({ length: level === 2 ? 5 : 7 }, () => Math.floor(random() * 3))
  return { level, notes, index: 0, done: false }
}
export function answer(s, play, i) {
  if (
    s.zone !== 'chimes' ||
    songOrder(s).length !== 3 ||
    !play ||
    play.done ||
    play.level > encore(s) + 1 ||
    !crystals[i]
  )
    return
  if (i !== play.notes[play.index]) {
    play.index = 0
    return 'retry'
  }
  if (++play.index < play.notes.length) return 'next'
  play.done = true
  if (encore(s) >= play.level) return 'again'
  s.gates.push('chime:' + play.level)
  return 'prize'
}
