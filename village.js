import { fishTypes, labels } from './content.js'
import { canFish, count, resale } from './rules.js'
export const district = 'Цветочная слобода'
export const plots = [
  [12, 6.6],
  [12, 11.3],
  [6, 7],
  [6, 12.4],
  [18, 7],
  [18, 12.4],
]
export const plans = {
  tavern: ['Таверна', 'Готовь улов и принимай постояльцев', { coins: 12, reed: 3, stone: 2 }],
  boutique: ['Лавка', 'Витрина с наценкой и декором', { coins: 8, reed: 2, stone: 1 }],
  bog: ['Болотце', 'Собери всех друзей на танцы', { coins: 6, reed: 2 }],
  garden: ['Оранжерея', 'Из камыша выращивай ягоды', { coins: 15, stone: 3, reed: 2 }],
  observatory: ['Обсерватория', 'Находи торговцев и возвращай стаи', { coins: 20, cBar: 1, stone: 2 }],
  bakery: ['Пекарня', 'Пеки пирожки для гостей и походов', { coins: 15, cBar: 1, stone: 2 }],
}
export const townKeys = Object.keys(plans)
export const decorNames = ['Гирлянда', 'Цветочные ящики', 'Лунный фонарь']
export const dishes = ['Уха на углях', 'Рыба с ягодами', 'Ягодный пирожок']
export const guests = [
  ['Хвостик', 'Мне бы горячей ухи перед отплытием!', 0],
  ['Мох', 'Я люблю рыбку с кислинкой. Ягоды остались?', 1],
  ['Дед Плюх', 'После рыбалки больше всего люблю сладкое.', 2],
  ['Осока', 'Кажется, я впервые за лето сняла фартук. Можно ухи?', 0],
  ['Бабушка', 'Ну, посмотрим, как ты запекаешь рыбу!', 1],
  ['Капля', 'Я обещала не есть пирожки перед сном. Но это было вчера.', 2],
]
export const newVillage = () => ({
  land: 0,
  day: 1,
  gold: 0,
  houses: {},
  shelf: [],
  meals: [],
  served: [],
  decor: [],
  stored: [],
  till: 0,
  party: 0,
  best: 0,
  picked: 0,
  stars: 0,
  orders: 0,
})
const n = (x) => Number.isSafeInteger(x) && x >= 0
const unique = (a) => new Set(a).size === a.length
export function validVillage(s) {
  const v = s.village
  if (s.zone === 'meadow') {
    if (!v || !['home', 'festival'].includes(s.villageFrom) || (s.villageFrom === 'festival' && s.step > 2))
      return false
  } else if (s.villageFrom !== undefined) return false
  if (v === undefined) return true
  if (
    !v ||
    !['land', 'day', 'gold', 'till', 'best', 'party', 'picked', 'stars', 'orders'].every((k) => n(v[k])) ||
    v.day < 1 ||
    v.land > 2 ||
    v.best > 8 ||
    v.stars > v.day ||
    v.picked > v.day ||
    v.day > 1e9 ||
    v.gold > 1e12 ||
    v.till > 1e12
  )
    return false
  if (!v.houses || typeof v.houses !== 'object' || Array.isArray(v.houses)) return false
  const a = Object.entries(v.houses)
  if (
    !a.every(
      ([id, h]) =>
        townKeys.includes(id) &&
        h &&
        n(h.plot) &&
        h.plot < 2 + v.land * 2 &&
        n(h.level) &&
        h.level >= 1 &&
        h.level <= (['boutique', 'tavern'].includes(id) ? 3 : 1),
    ) ||
    !unique(a.map(([, h]) => h.plot))
  )
    return false
  if (!['shelf', 'meals', 'served', 'decor', 'stored'].every((k) => Array.isArray(v[k]))) return false
  return (
    v.shelf.length <= (v.houses.boutique?.level || 0) &&
    v.shelf.every((k) => typeof k === 'string' && Object.hasOwn(resale, k)) &&
    v.meals.length <= 6 &&
    v.meals.every(
      (m) => m && (m.id === 2 ? m.fish === '' : (m.id === 0 || m.id === 1) && fishTypes.includes(m.fish)),
    ) &&
    unique([...v.decor, ...v.stored]) &&
    [...v.decor, ...v.stored].every((i) => n(i) && i < (v.houses.boutique?.level || 0)) &&
    unique(v.served) &&
    v.served.every((i) => n(i) && i < (v.houses.tavern?.level || 0))
  )
}
export const tier = (v, id) => v.houses[id]?.level || 0
export const plotId = (v, i) => townKeys.find((k) => v.houses[k]?.plot === i)
export const visiting = (v) => [null, 'Слива', null, null, 'Звездочёт', null][(v.day - 1) % 6]
export function walkBounds(s) {
  const land = s.village?.land || 0
  if (s.zone === 'meadow') return [land ? 2 : 8.45, land === 2 ? 22 : 15.55]
  if (s.zone === 'home' || s.zone === 'festival') return [land ? 0.6 : 2, land === 2 ? 23.4 : 22]
  return [2, 22]
}
export const banks = [
  { x: 0.85, name: 'Западные мостки', goods: ['berry', 'reed'] },
  { x: 23.15, name: 'Восточные мостки', goods: ['stone', 'berry'] },
]
export function villageObjects(s, add) {
  const v = s.village
  for (let i = 0; i < 2 + v.land * 2; i++) {
    const k = plotId(v, i)
    add(k || 'lot' + i, ...plots[i], k ? plans[k][0] : 'Участок ' + (i + 1))
  }
  const guest = visiting(v)
  if (guest) add('wagon', 9.2, 9, guest)
  add('board', 9.7, 15.2, 'Слобода')
  add('back', 14, 16, s.villageFrom === 'festival' ? 'На праздник' : 'На причал')
}
export const price = (v, id) => {
  if (id === 'land')
    return [
      { coins: 18, stone: 3 },
      { gold: 2, reed: 4, stone: 4 },
    ][v.land]
  if (!townKeys.includes(id)) return
  return [plans[id][2], { coins: 14, gold: 1, stone: 2 }, { gold: 3, cBar: 1 }][tier(v, id)]
}
const amount = (s, k) => (k === 'coins' ? s.coins : k === 'gold' ? s.village.gold : count(s, k))
export function affordable(s, cost) {
  return !!cost && Object.entries(cost).every(([k, q]) => amount(s, k) >= q)
}
export function costLine(s, cost) {
  return Object.entries(cost)
    .map(([k, q]) => (({ coins: 'Ракушки', gold: 'Золото' })[k] || labels[k]) + ' ' + amount(s, k) + '/' + q)
    .join(' · ')
}
function pay(s, cost) {
  if (!affordable(s, cost)) return false
  for (const [k, q] of Object.entries(cost)) {
    if (k === 'coins') s.coins -= q
    else if (k === 'gold') s.village.gold -= q
    else s.items[k] -= q
  }
  return true
}
export function build(s, id, plot) {
  const v = s.village
  if (s.zone !== 'meadow' || !v) return false
  if (id === 'land') {
    if (!pay(s, price(v, id))) return false
    v.land++
    return true
  }
  if (!townKeys.includes(id)) return false
  const old = v.houses[id]
  if (old) {
    if (plot !== undefined || !['tavern', 'boutique'].includes(id) || !pay(s, price(v, id))) return false
    old.level++
    return true
  }
  if (!n(plot) || plot >= 2 + v.land * 2 || plotId(v, plot) || !pay(s, price(v, id))) return false
  v.houses[id] = { plot, level: 1 }
  return true
}
export function move(v, id, plot) {
  if (!townKeys.includes(id) || !v.houses[id] || !n(plot) || plot >= 2 + v.land * 2) return false
  const other = plotId(v, plot)
  if (other) v.houses[other].plot = v.houses[id].plot
  v.houses[id].plot = plot
  return true
}
export const decorCosts = [{ coins: 6 }, { coins: 15 }, { gold: 1 }]
export function shelfPrice(v, id) {
  const base = resale[id],
    percent = 125 + (tier(v, 'boutique') - 1) * 15 + v.decor.length * 8
  return Math.max(base + 1, Math.floor((base * percent) / 100))
}
export function display(s, id) {
  const v = s.village
  if (
    typeof id !== 'string' ||
    !Object.hasOwn(resale, id) ||
    count(s, id) < 1 ||
    v.shelf.length >= tier(v, 'boutique')
  )
    return false
  s.items[id]--
  v.shelf.push(id)
  return true
}
export function removeItem(s, index) {
  const v = s.village
  if (!n(index) || index >= v.shelf.length) return false
  const [id] = v.shelf.splice(index, 1)
  s.items[id] = count(s, id) + 1
  return true
}
export function decorate(s, i) {
  const v = s.village
  if (!n(i) || i >= tier(v, 'boutique')) return false
  if (v.decor.includes(i)) {
    v.decor.splice(v.decor.indexOf(i), 1)
    v.stored.push(i)
  } else {
    if (v.stored.includes(i)) v.stored.splice(v.stored.indexOf(i), 1)
    else if (!pay(s, decorCosts[i])) return false
    v.decor.push(i)
  }
  return true
}
export function nextDay(s, outing = false) {
  const v = s.village
  if (!v) return
  v.till += v.shelf.reduce((a, k) => a + shelfPrice(v, k), 0)
  v.shelf = []
  if (outing) v.picked = 0
  v.day++
  v.served = []
}
export function cashOut(s) {
  if (!s.village.till) return false
  s.coins += s.village.till
  s.village.till = 0
  return true
}
export function cook(s, id, fish = '') {
  const v = s.village
  if (v.meals.length >= 6 || (!tier(v, 'tavern') && !tier(v, 'bakery'))) return false
  if (id === 2) {
    if (fish !== '' || !pay(s, { berry: tier(v, 'bakery') ? 1 : 2 })) return false
  } else {
    if (
      ![0, 1].includes(id) ||
      !fishTypes.includes(fish) ||
      !tier(v, 'tavern') ||
      !pay(s, { [fish]: 1, ...(id === 1 ? { berry: 1 } : {}) })
    )
      return false
  }
  v.meals.push({ id, fish })
  return true
}
export const guestAt = (v, slot) => guests[(v.day - 1 + slot) % guests.length]
export function host(s, slot, index) {
  const v = s.village
  if (!n(slot) || slot >= tier(v, 'tavern') || v.served.includes(slot) || !n(index)) return false
  const meal = v.meals[index]
  if (!meal) return false
  const match = meal.id === guestAt(v, slot)[2]
  const coins = (resale[meal.fish] || 2) + tier(v, 'tavern') * 2 + (match ? 3 : 0)
  s.coins += coins
  v.meals.splice(index, 1)
  v.served.push(slot)
  v.orders++
  if (match) v.gold++
  return { match, coins }
}
export const secretGoods = [
  ['Слива', 'Кувшиновый берет', 'beret', { gold: 2 }],
  ['Слива', 'Мятный карп', 'koi', { coins: 27 }],
  ['Звездочёт', 'Ночная диадема', 'dusk', { gold: 3 }],
  ['Звездочёт', 'Лунная руда', 'moon', { coins: 13 }],
]
export function buySecret(s, i) {
  const v = s.village
  if (!n(i) || !secretGoods[i] || s.zone !== 'meadow') return false
  const [who, , id, cost] = secretGoods[i]
  if ((id === 'koi' && !canFish(s)) || (id === 'moon' && s.kills < 2)) return false
  if (visiting(v) !== who || s.gates.includes(id) || !pay(s, cost)) return false
  if (Object.hasOwn(resale, id)) s.items[id] = count(s, id) + 1
  else s.gates.push(id)
  return true
}
export function service(s, id) {
  const v = s.village
  if (id === 'mint' && pay(s, { coins: 20 })) {
    v.gold++
    return true
  }
  if (id === 'garden' && tier(v, id) && !v.picked && pay(s, { reed: 1 })) {
    s.items.berry = count(s, 'berry') + 3
    v.picked = v.day
    return true
  }
  if (
    id === 'observatory' &&
    tier(v, id) &&
    v.stars !== v.day &&
    s.guild &&
    Object.values(s.guild.spots).some((o) => o.until > Date.now()) &&
    pay(s, { coins: 4 })
  ) {
    v.stars = v.day
    s.guild.spots = {}
    return true
  }
  if (id === 'bun' && tier(v, 'bakery') && count(s, id) < 3 && pay(s, { berry: 1 })) {
    s.items[id] = count(s, id) + 1
    return true
  }
  return false
}
export function finishParty(s, score) {
  const v = s.village
  if (!tier(v, 'bog') || !n(score) || score > 8) return false
  const first = v.best < 6 && score >= 6
  v.party++
  v.best = Math.max(score, v.best)
  if (first) {
    v.gold++
    s.gates.push('partyHat')
  }
  return first
}
