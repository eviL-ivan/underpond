import { equipped, oreLevel, seams, isRegion } from './loot.js'
import { fishTypes, recipes, armor, weapons, buildings, relics, metals, labels } from './content.js'
export function fresh() {
  return {
    version: 1,
    zone: 'festival',
    d: 0,
    room: 0,
    step: 0,
    kills: 0,
    end: -1,
    level: 1,
    xp: 0,
    hp: 30,
    skills: [0, 0, 0],
    coins: 10,
    items: {},
    wear: '',
    hand: '',
    built: {},
    found: [],
    plans: [],
    taken: [],
    known: [],
    gates: [],
    seen: [],
    down: [],
    attempts: {},
    letters: 0,
    bonus: true,
    pin: '',
    rev: 0,
  }
}
export const hp = (s) => 26 + s.level * 4
export const need = (s) => 10 * (s.level + 1)
export const points = (s) => s.level - 1 - s.skills.reduce((a, b) => a + b, 0)
export const guard = (s) => armor.indexOf(s.wear) + 1 + Number(equipped(s, 'aegis'))
export const count = (s, id) => s.items[id] || 0
export const owned = (s, id) => !!(s.built[id] || count(s, id))
export const pick = (s) => (count(s, 'pick2') ? 2 : count(s, 'pick1') ? 1 : 0)
export const recipe = (id) => recipes.find((r) => r[0] === id)
export function award(s, xp) {
  let before = s.level
  s.xp += xp
  while (s.xp >= need(s) && s.level < 10) {
    s.xp -= need(s)
    s.level++
    s.hp = hp(s)
  }
  if (s.level === 10) s.xp = 0
  return s.level > before
}
export function cost(s, id) {
  if (id === 'soup') return { [fishTypes.find((k) => count(s, k)) || 'gudgeon']: 1 }
  let result = { ...recipe(id)[1] }
  if (id.endsWith('Bar') && s.skills[2] >= 3 && s.bonus) result[Object.keys(result)[0]] = 1
  return result
}
// Existing anglers keep their pole and album after upgrading.
export const canFish = (s) =>
  s.gates.includes('angler') ||
  count(s, 'rod') > 0 ||
  fishTypes.some((k) => s.catchbook?.[k]?.total > 0 || count(s, k) > 0)
export function lock(s, id) {
  if (id === 'rod' && !canFish(s)) return 'Получи удочку в Заводи светлячков'
  if (!['bun', 'soup'].includes(id) && !id.endsWith('Bar') && owned(s, id)) return 'Уже создано'
  if (['bun', 'soup'].includes(id) && count(s, id) >= 3) return 'Сумка полна'
  const idx = buildings.indexOf(id) - 1
  if (s.kills < recipe(id)[2]) return ['', 'Пройди мельницу', 'Пройди архив'][recipe(id)[2]]
  if (idx >= 0 && !s.plans.includes(id)) return 'Чертёж у ' + ['Хвостика', 'Осоки', 'Мха'][idx]
  if (!['bun', 'kiln'].includes(id) && !s.built.kiln) return 'Сначала установи печь'
  return ''
}
export const enough = (s, id) => Object.entries(cost(s, id)).every(([k, n]) => count(s, k) >= n)
export function craft(s, id) {
  if (!recipe(id) || s.zone !== 'home' || lock(s, id) || !enough(s, id)) return false
  for (const [k, n] of Object.entries(cost(s, id))) s.items[k] -= n
  if (id.endsWith('Bar')) s.bonus = false
  s.items[id] = count(s, id) + 1
  if (weapons.includes(id)) s.hand = id
  if (armor.includes(id)) s.wear = id
  if (s.pin === id) s.pin = ''
  return true
}
export const offers = (s, shop) =>
  shop === 'tad' ? { bun: [6, 1], reed: [4, 2] } : { copper: [5, 1], iron: [9, 1] }
export const resale = {
  gudgeon: 4,
  perch: 7,
  koi: 13,
  moonfish: 24,
  lantern: 16,
  seahorse: 19,
  loach: 26,
  berry: 1,
  copper: 2,
  iron: 4,
  moon: 6,
}
export function trade(s, shop, id, qty, buy) {
  if (
    s.zone !== 'home' ||
    !['smith', 'tad'].includes(shop) ||
    typeof buy !== 'boolean' ||
    typeof id !== 'string' ||
    !Object.hasOwn(buy ? offers(s, shop) : resale, id) ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > 99 ||
    (shop === 'smith' && !s.kills)
  )
    return false
  let [price, units] = buy ? offers(s, shop)[id] || [] : [resale[id], 1]
  if (!price) return false
  let total = price * qty * (buy ? 1 : -1),
    next = count(s, id) + qty * units * (buy ? 1 : -1)
  if (s.coins < total || next < 0 || (id === 'bun' && next > 3)) return false
  s.coins -= total
  s.items[id] = next
  return true
}
export const sites = { ferry: [4, 16], post: [9, 9], choir: [14, 8], kiln: [9, 7] }
const legacySites = { ferry: [4, 13], post: [18, 13], choir: [16, 6] }
export function validPlot(s, id, x, y) {
  if (!buildings.includes(id) || !Number.isInteger(x) || !Number.isInteger(y)) return false
  for (const [k, v] of Object.entries(s.built)) {
    if (k === id || !v) continue
    if (Math.abs(x - v.x) < 2 && y <= v.y + (k === 'kiln' ? 1 : 0) && v.y <= y + (id === 'kiln' ? 1 : 0))
      return false
  }
  if (id !== 'kiln') {
    if (legacySites[id]?.[0] === x && legacySites[id][1] === y) return true
    if (id === 'ferry')
      return (
        (x >= 2 && x <= 4 && y >= 14 && y <= 17) || (x >= 19 && x <= 21 && y === 17) || (x === 2 && y === 13)
      )
    if (x < 3 || x > 20 || y < 5 || y > 14) return false
    const blocked = [
      [12, 10],
      [6, 7],
      [12, 5],
      [6, 11],
      [18, 9],
      [18, 6],
      [17, 12],
      [13, 15],
      [9, 14],
      [12, 14],
      [15, 14],
      [7, 15],
      [17, 16],
      [3, 10],
      [21, 10],
      [15, 10],
    ]
    return !blocked.some(([a, b]) => Math.abs(x + 0.5 - a) < 1.9 && Math.abs(y - b) < 1.8)
  }
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    x >= 8 &&
    x <= 14 &&
    y >= 6 &&
    y <= 12 &&
    ![
      [11, 10],
      [12, 10],
      [12, 11],
      [11, 11],
      [11, 6],
      [12, 6],
    ].some(([cx, cy]) => cx >= x && cx <= x + 1 && cy >= y && cy <= y + 1)
  )
}
export function place(s, id, x, y, rotation) {
  if (!Number.isInteger(rotation) || rotation < 0 || rotation > 3) return false
  if (!buildings.includes(id) || s.zone !== 'home' || !validPlot(s, id, x, y)) return false
  if (!s.built[id]) {
    if (!count(s, id)) return false
    s.items[id]--
    if (id !== 'kiln') {
      s.coins += 15
      award(s, 25)
    }
  }
  s.built[id] = { x, y, rotation }
  return true
}
export function collect(s, o) {
  if (s.taken.includes(o.key)) return ''
  const id = o.type
  if (relics.includes(id)) {
    if (!s.found.includes(id)) s.found.push(id)
    s.taken.push(o.key)
    return labels[id] + ' • Отнеси на причал'
  }
  const tier = oreLevel(id, metals)
  if (tier > pick(s)) return 'Нужна ' + labels['pick' + tier]
  const ore = tier >= 0,
    n = ore ? (seams[id] ? 2 : 3) + Number(s.skills[2] >= 2) + Number(equipped(s, 'compass')) : 2
  s.items[id] = count(s, id) + n
  s.taken.push(o.key)
  if (ore && !s.known.includes(o.key)) {
    award(s, seams[id] ? 3 : 10)
    s.known.push(o.key)
  }
  return labels[id] + '  +' + n
}
export function unlock(s, d) {
  if (s.built.post && count(s, 'bun') < 3) s.items.bun = count(s, 'bun') + 1
  if (s.kills !== d) return false
  s.kills++
  s.coins += 20
  award(s, 65)
  return true
}
export function home(s) {
  if (s.zone === 'dungeon' || s.zone === 'quarry' || isRegion(s)) {
    s.taken = []
    s.down = []
    s.bonus = true
    if (s.built.post) s.letters = Math.min(4, s.letters + 1)
  }
  s.zone = 'home'
  s.room = 0
  s.hp = hp(s)
}
export function canEnd(s, n) {
  return (
    s.kills === 3 &&
    s.end === -1 &&
    [0, 1, 2].includes(n) &&
    (n < 2 || buildings.slice(1).every((b) => s.built[b]))
  )
}
