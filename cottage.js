import { fullAlbum } from './sketches.js'
import { kite } from './wind.js'
import { floorPlan } from './floorplans.js'
// The editor changes a draft. Only an accepted design can cost materials.
// The collection and guest history belong to the save slot, never to the draft.
export const finishes = ['Лесное утро', 'Земляника', 'Звёздная ночь', 'Клёны']
export const roofs = ['Кувшинка', 'Ягодка', 'Лунная башня', 'Дом у реки']
export const rugs = ['Без ковра', 'Ромашка', 'Сердце', 'Звёзды', 'Карпы']
export const pieces = {
  bed: { name: 'Кроватка', verb: 'Отдых' },
  desk: { name: 'Бюро', verb: 'Декор' },
  plant: { name: 'Папоротник', verb: 'Полить' },
  tea: { name: 'Чайный стол', verb: 'Гости' },
  fire: { name: 'Камин', verb: 'Зажечь', cost: { stone: 3, copper: 2 } },
  sofa: { name: 'Диванчик', verb: 'Прилечь', cost: { reed: 2, berry: 2 } },
  music: { name: 'Патефон', verb: 'Музыка', gift: 'granny' },
  books: { name: 'Книги', verb: 'Читать', cost: { reed: 2, coins: 3 } },
  tank: {
    name: 'Аквариум',
    verb: 'Улов',
    needs: 'Поймай первую рыбку',
    open: (s) => Object.values(s.catchbook || {}).some((r) => r.total > 0),
  },
  scope: { name: 'Телескоп', verb: 'Смотреть', cost: { cBar: 1, coins: 5 } },
  basket: { name: 'Лежанка', verb: 'Питомцы', cost: { reed: 2 } },
  trophy: { name: 'Кубок', verb: 'Вспомнить', needs: 'Победи Улитку Звонку', open: (s) => s.kills > 0 },
  moon: { name: 'Лунник', verb: 'Свет', gift: 'smith' },
  box: { name: 'Шкатулка', verb: 'Завести', gift: 'dot' },
  maple: {
    name: 'Бонсай',
    verb: 'Полить',
    needs: 'Слетай в Квакокио',
    open: (s) => s.gates.includes('flew'),
  },
  ramen: {
    name: 'Автомат',
    verb: 'Включить',
    needs: 'Верни музыку в радиоэфир Квакокио',
    open: (s) => s.gates.includes('broadcast'),
  },
}
export const guests = {
  granny: {
    name: 'Бабушка',
    requires: 'plant',
    present: 'Патефон',
    chat: [
      'Ты опять поставил мою чашку справа. А помнишь, как мы прятали под ней записки?',
      'Гляди, одна осталась. «Поставь нашу пластинку, когда затоскуешь». Вот и старый патефон пригодится.',
    ],
    memory: 'Под бабушкиной чашкой нашлась записка. Теперь, когда мне её не хватает, я ставлю пластинку.',
  },
  angler: {
    name: 'Дед Плюх',
    requires: 'tank',
    present: 'Ковёр «Карпы»',
    chat: [
      'Ты целый пруд уместил в комнате! Смотри, рыбка стучит в стекло, когда я звеню ложкой.',
      'У меня дома два карпа на ковре. Каждую весну они плывут к порогу. Возьмёшь к себе?',
    ],
    memory: 'Плюх напоил чаем рыбку. Говорит, она сама попросила, да ещё и с лимоном.',
  },
  smith: {
    name: 'Осока',
    requires: 'trophy',
    present: 'Лунник и фасад «Лунная башня»',
    chat: [
      'Я слышала, как зазвенел этот кубок. У меня в кузнице даже ложки запели!',
      'Я собрала звон в тонкую медную оправу. Теперь он тихонько светится. Попробуй погасить и зажечь его снова.',
    ],
    memory: 'Светильник Осоки светит тихо, зато в темноте слышно, как внутри звенит маленькая улитка.',
  },
  dot: {
    name: 'Капля',
    requires: 'music',
    present: 'Шкатулка',
    chat: [
      'Я весь день пыталась вспомнить вторую строчку нашей песенки. А она про пирог, представляешь?',
      'На крышке шкатулки я вырезала двух лягушат. Когда заводишь ключ, они танцуют ровно до последней крошки.',
    ],
    memory: 'Мы с Каплей пели про пирог, пока чай не остыл. В последний раз никто из нас не забыл слова.',
  },
}
export const newCottage = () => ({
  wall: 0,
  front: 0,
  rug: 1,
  lights: true,
  layout: { bed: 1, desk: 3, plant: 6, tea: 8 },
  made: [],
  visits: [],
  guest: null,
})
export const cottage = (s) => s.cottage || newCottage()
// Keep the entrance, spawn and middle aisle clear even in a full room.
export const squares = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14]
// Each row gives the feet line and the two ends of the usable span.
// Normalized slot numbers let the owner carry a design between different rooms.
export const scenes = [
  {
    sheet: 'lilyBurrow',
    floor: floorPlan(
      [
        [6.4, 6.8],
        [17.6, 6.8],
        [20.6, 8.3],
        [23, 11.3],
        [24, 14.4],
        [23.4, 17.1],
        [20, 20.8],
        [16, 23],
        [8, 23],
        [4, 20.8],
        [0.6, 17.1],
        [0, 14.4],
        [1, 11.3],
        [3.4, 8.3],
      ],
      12,
      [-12, -42, 600, 600],
    ),
    rows: [
      [10.1, 4, 20],
      [14.5, 2, 22],
      [19.1, 4.4, 19.6],
    ],
  },
  {
    sheet: 'berryLoft',
    floor: floorPlan(
      [
        [3.5, 8],
        [10, 6.8],
        [18.6, 6.8],
        [18.6, 11],
        [17.3, 12],
        [18.4, 16],
        [21.5, 22.9],
        [2.35, 22.9],
        [2.35, 13],
      ],
      12,
      [48, -40, 480, 600],
    ),
    rows: [
      [9.6, 4.35, 17.1],
      [14.65, 3.8, 16.3],
      [20, 3.8, 18.3],
    ],
  },
  {
    sheet: 'lunarLoft',
    floor: floorPlan(
      [
        [5.7, 5.1],
        [18.3, 5.1],
        [24, 9],
        [25.5, 13],
        [25.5, 17.3],
        [19.8, 23.9],
        [4.2, 23.9],
        [-1.5, 17.3],
        [-1.5, 13],
        [0, 9],
      ],
      12,
      [-48, -84, 672, 672],
    ),
    rows: [
      [8.9, 3.55, 20.45],
      [14, 1, 23],
      [19.5, 3.2, 20.8],
    ],
  },
  {
    sheet: 'mapleHouse',
    floor: floorPlan(
      [
        [-0.8, 8.8],
        [22.4, 8.8],
        [27.5, 20.5],
        [1.8, 20.5],
        [-3.4, 14.8],
      ],
      12,
      [-112, -16, 792, 528],
    ),
    rows: [
      [11.25, 0.25, 21.5],
      [14.7, -1, 23.4],
      [18.25, 2.1, 24.5],
    ],
  },
]
for (const scene of scenes) scene.floor.home = true
export function atSquare(i, wall = 0) {
  const [y, left, right] = scenes[wall].rows[Math.floor(i / 5)]
  return { x: left + ((right - left) * (i % 5)) / 4, y }
}
export const pieceAt = (h, i) => Object.keys(h.layout).find((k) => h.layout[k] === i)
export function arrange(h, id, index) {
  if (!Object.hasOwn(pieces, id)) return false
  if (index === null) {
    if (!Object.hasOwn(h.layout, id)) return false
    delete h.layout[id]
    return true
  }
  if (!squares.includes(index) || h.layout[id] === index) return false
  const other = pieceAt(h, index)
  if (other) {
    if (!Object.hasOwn(h.layout, id)) return false
    h.layout[other] = h.layout[id]
  }
  h.layout[id] = index
  return true
}
export function locked(s, id) {
  const p = pieces[id]
  if (p.gift && !cottage(s).visits.includes(p.gift)) return 'Чаепитие · ' + guests[p.gift].name
  return p.open && !p.open(s) ? p.needs : ''
}
export function finishLock(s, field, i) {
  if (field === 'front' && i === 2 && !cottage(s).visits.includes('smith')) return 'Пригласи Осоку на чай'
  if (field === 'front' && i === 3 && !s.gates.includes('flew')) return 'Слетай в Квакокио'
  if (field === 'rug' && i === 4 && !cottage(s).visits.includes('angler')) return 'Пригласи Плюха на чай'
  return ''
}
export function needsGuest(s, h, k) {
  const id = guests[k].requires
  if (k === 'dot' && s.zone !== 'festival' && s.end < 0) return 'Встреть Каплю после финала истории'
  if (h.layout.tea === undefined) return 'Поставь чайный стол'
  if (h.layout[id] === undefined) return 'Нужен предмет «' + pieces[id].name + '»'
  return ''
}
const record = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const unique = (v, ok) =>
  Array.isArray(v) && new Set(v).size === v.length && v.every((k) => typeof k === 'string' && ok(k))
function validDesign(s, h) {
  if (!record(h) || !record(h.layout) || typeof h.lights !== 'boolean') return false
  for (const [key, options] of Object.entries({ wall: finishes, front: roofs, rug: rugs })) {
    if (!Number.isInteger(h[key]) || !options[h[key]] || finishLock(s, key, h[key])) return false
  }
  const ids = Object.keys(h.layout)
  return (
    new Set(Object.values(h.layout)).size === ids.length &&
    ids.every((k) => Object.hasOwn(pieces, k) && squares.includes(h.layout[k]) && !locked(s, k))
  )
}
export function validCottage(s) {
  const h = s.cottage
  if (s.indoor === 'cottage' && !['home', 'festival'].includes(s.zone)) return false
  if (h === undefined) return true
  if (
    !record(h) ||
    !unique(h.made, (k) => Object.hasOwn(pieces, k) && pieces[k].cost) ||
    !unique(h.visits, (k) => Object.hasOwn(guests, k)) ||
    !validDesign(s, h)
  )
    return false
  if (
    h.guest !== null &&
    (!Object.hasOwn(guests, h.guest) ||
      typeof h.guest !== 'string' ||
      s.indoor !== 'cottage' ||
      needsGuest(s, h, h.guest))
  )
    return false
  return Object.keys(h.layout).every((k) => !pieces[k].cost || h.made.includes(k))
}
export function estimate(s, draft) {
  const owned = cottage(s).made
  const bill = {}
  for (const id of Object.keys(draft.layout)) {
    if (owned.includes(id)) continue
    for (const [k, n] of Object.entries(pieces[id].cost || {})) bill[k] = (bill[k] || 0) + n
  }
  return bill
}
export const supply = (s, key) => (key === 'coins' ? s.coins : s.items[key] || 0)
export function furnish(s, draft) {
  if (s.indoor !== 'cottage' || !validDesign(s, draft)) return false
  const { wall, front, rug, lights, layout } = draft
  const next = { ...cottage(s), wall, front, rug, lights, layout: { ...layout } }
  next.made = [...new Set([...next.made, ...Object.keys(layout).filter((id) => pieces[id].cost)])]
  if (!validCottage({ ...s, cottage: next })) return false
  const bill = Object.entries(estimate(s, draft))
  if (bill.some(([id, n]) => supply(s, id) < n)) return false
  for (const [id, n] of bill) {
    if (id === 'coins') s.coins -= n
    else s.items[id] -= n
  }
  s.cottage = next
  return true
}
export function invite(s, id) {
  const h = cottage(s)
  if (s.indoor !== 'cottage' || h.guest || !Object.hasOwn(guests, id) || needsGuest(s, h, id)) return false
  s.cottage = { ...h, guest: id }
  return true
}
export function finishTea(s, id) {
  const h = cottage(s)
  if (s.indoor !== 'cottage' || !id || id !== h.guest) return false
  h.guest = null
  if (h.visits.includes(id)) return false
  h.visits.push(id)
  return true
}
// Hang the two travel souvenirs above the first row, within the centre of a phone screen.
export function breezeSpot(room, t) {
  const wall = room.home.wall
  return {
    x: (wall === 2 ? 11.15 : 10.65) + Math.sin(t * 1.1) * 0.46,
    y: scenes[wall].rows[0][0] - (wall === 2 ? 0.65 : 1.32) + Math.cos(t * 1.7) * 0.23,
  }
}
export function personalRoom(s) {
  const h = cottage(s)
  const objects = Object.entries(h.layout).map(([id, i]) => ({
    type: 'decor-' + id,
    key: 'cottage/' + id,
    name: pieces[id].name,
    piece: id,
    ...atSquare(i, h.wall),
    base: { w: 1.04, back: 1.03, front: 0.28 },
  }))
  if (h.guest) {
    const spot = atSquare(h.layout.tea, h.wall)
    objects.push({
      type: 'guest',
      key: 'cottage/guest/' + h.guest,
      name: guests[h.guest].name,
      x: spot.x + (spot.x > 12 ? -1.75 : 1.75),
      y: spot.y + 0.3,
      kind: h.guest,
    })
  }
  const { floor, sheet } = scenes[h.wall]
  objects.push({ type: 'leave', key: 'cottage/leave', name: 'На улицу', ...floor.door })
  return {
    id: 'cottage',
    breeze: fullAlbum(s),
    kite: kite(s)?.tint,
    lotus: s.gates.includes('lotusGift'),
    moonCharm: s.gates.includes('moonGift'),
    floor,
    sheet,
    name: 'Мой домик',
    objects,
    home: h,
  }
}
