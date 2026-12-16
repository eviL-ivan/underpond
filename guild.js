import { dockPoint } from './edges.js'
import { canFish, count, award } from './rules.js'

export const ports = {
  home: 'Лягушачий причал',
  glade: 'Заводь светлячков',
  beach: 'Ракушечный пляж',
  nursery: 'Остров мальков',
}
export const hasBoat = (s) => count(s, 'boat') > 0
export const afloat = (s) =>
  hasBoat(s) && Object.hasOwn(ports, s.zone) && (s.zone === 'home' || s.shoreFrom === 'home')
export const chapter = (s) => s.guild?.chapter || 0
export const points = (s) => s.guild?.rep || 0
export const ranks = [
  [0, 'Новичок'],
  [10, 'Знаток отмелей'],
  [25, 'Шкипер'],
  [45, 'Хранитель стаи'],
]
export const rank = (s) => ranks.findLastIndex(([n]) => points(s) >= n)
export const limit = (s) => (rank(s) >= 1 ? 3 : 2)
const membership = (s) => (s.guild ??= { chapter: 0, rep: 0, ending: '', voyages: 0, visited: [], spots: {} })
export function validGuild(s) {
  if (s.zone === 'nursery' && (!afloat(s) || s.shoreFrom !== 'home')) return false
  const g = s.guild
  if (g === undefined) return true
  const int = (n) => Number.isSafeInteger(n) && n >= 0
  return (
    !!g &&
    int(g.rep) &&
    int(g.voyages) &&
    int(g.chapter) &&
    g.chapter <= 4 &&
    (g.chapter === 4 ? ['lantern', 'garden'].includes(g.ending) : g.ending === '') &&
    Array.isArray(g.visited) &&
    g.visited.length <= 4 &&
    g.visited.every((k) => Object.hasOwn(ports, k)) &&
    !!g.spots &&
    typeof g.spots === 'object' &&
    !Array.isArray(g.spots) &&
    Object.entries(g.spots).every(
      ([k, v]) =>
        (k === 'festival' || Object.hasOwn(ports, k)) && v && int(v.used) && v.used <= 3 && int(v.until),
    )
  )
}
export function biteWindow(s, now = Date.now(), zone = s.zone) {
  const spot = s.guild?.spots?.[zone]
  const wait = spot?.until > now ? Math.ceil((spot.until - now) / 1000) : 0
  const used = spot && !spot.until ? spot.used : 0
  return { wait, remaining: wait ? 0 : limit(s) - used }
}
export function atPier(game) {
  if (game.inside) return false
  if (dockPoint(game.s, game.p)) return true
  return game.objs.some((o) => o.type === 'fishing' && Math.hypot(game.p.x - o.x, game.p.y - o.y) < 1.76)
}
export function canCast(game, now = Date.now()) {
  return canFish(game.s) && atPier(game) && biteWindow(game.s, now).remaining > 0
}
export function signUp(s) {
  if (!canFish(s) || chapter(s) !== 0) return false
  membership(s).chapter = 1
  return true
}
export function recordCatch(s, first, now = Date.now()) {
  const g = membership(s)
  const used = limit(s) - biteWindow(s, now).remaining + 1
  g.spots[s.zone] = { used, until: used >= limit(s) ? now + 60000 : 0 }
  if (!g.chapter) return 0
  const gain = (first ? 3 : 1) + (g.chapter === 1 ? 8 : 0)
  if (g.chapter === 1) g.chapter = 2
  g.rep += gain
  return gain
}
export function mend(s) {
  if (chapter(s) !== 2) return false
  s.guild.chapter = 3
  s.guild.rep += 12
  return true
}
export function resolveStory(s, choice) {
  if (chapter(s) !== 3 || s.zone !== 'nursery' || !['garden', 'lantern'].includes(choice)) return false
  s.guild.chapter = 4
  s.guild.ending = choice
  s.guild.rep += 20
  s.coins += 15
  award(s, 25)
  return true
}
// One buoy per stretch. A missed buoy never strands the player.
export function voyage(dest, slow = false, rand = Math.random) {
  const lanes = [Math.floor(rand() * 3)]
  while (lanes.length < 6) lanes.push((lanes.at(-1) + 1 + Math.floor(rand() * 2)) % 3)
  return { dest, lanes, lane: 1, x: 1, t: 0, round: 0, score: 0, period: slow ? 2.45 : 1.75, claimed: false }
}
export function sail(v, dt) {
  if (v.round >= v.lanes.length) return
  v.x += Math.sign(v.lane - v.x) * Math.min(Math.abs(v.lane - v.x), dt * 4.4)
  v.t += dt
  if (v.t < v.period) return
  v.t -= v.period
  v.hit = Math.abs(v.x - v.lanes[v.round]) <= 0.45
  if (v.hit) v.score++
  v.round++
  return v.hit
}
export function dock(s, v) {
  if (
    !afloat(s) ||
    s.zone === v.dest ||
    !Object.hasOwn(ports, v.dest) ||
    v.claimed ||
    v.round !== v.lanes.length
  )
    return null
  v.claimed = true
  const g = membership(s)
  const fresh = !g.visited.includes(v.dest)
  if (fresh) g.visited.push(v.dest)
  const rep = g.chapter ? (fresh ? 4 : 0) + Math.floor(v.score / 2) : 0
  g.rep += rep
  g.voyages++
  if (v.score === 6) s.coins += 3
  return { rep, coins: v.score === 6 ? 3 : 0 }
}

// Each bit is an open end, clockwise from north. Every tile belongs to the rope.
export const rotate = (k) => ((k << 1) & 15) | (k >> 3)
export function makeNet(rand = Math.random) {
  const layout = rand() < 0.5 ? [12, 6, 12, 3, 9, 5, 6, 10, 9] : [10, 10, 12, 6, 10, 9, 3, 10, 10]
  // The first variant leaves the net through the bottom of the lower left tile.
  const puzzle = { path: layout.slice(), bottom: layout[0] === 12 }
  for (let i = 0; i < 9; i++) {
    const turns = 1 + Math.floor(rand() * 3)
    for (let j = 0; j < turns; j++) puzzle.path[i] = rotate(puzzle.path[i])
  }
  return puzzle
}
export function traceNet({ path, bottom }) {
  const seen = new Set()
  let i = 0,
    incoming = 8
  while (!seen.has(i) && path[i] & incoming) {
    seen.add(i)
    const out = path[i] ^ incoming
    if ((out === 4 && i === 6 && bottom) || (out === 2 && i === 8 && !bottom))
      return { seen, won: seen.size === 9 }
    if (
      (out === 1 && i < 3) ||
      (out === 4 && i > 5) ||
      (out === 8 && i % 3 === 0) ||
      (out === 2 && i % 3 === 2)
    )
      break
    i += { 1: -3, 2: 1, 4: 3, 8: -1 }[out]
    incoming = rotate(rotate(out))
  }
  return { seen, won: false }
}
