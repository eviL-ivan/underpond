import { groveSites } from './grove.js'
import { walkmaps } from './walkmaps.js'
import { windGoal } from './wind.js'
import { hall } from './arenas.js'
import { isRegion } from './loot.js'
import { hikes, hikeFrom, isHike, hikeObjects, hikeGoal, hikeAction, extent } from './hikes.js'
// Coordinates are in tiles, backdrops in virtual pixels. The old centre and plot
// grid stay put, including every building in existing saves.
export const wildNames = {
  spring: 'Закатная купель',
  owl: 'Совьи мостки',
  windvale: 'Долина ветра',
  chimes: 'Карманная шахта',
  fern: hikes.fern.name,
  stream: hikes.stream.name,
  woods: 'Фонарный лес',
  reeds: 'Тростинки',
  honey: 'Медовка',
  orchid: 'Лунный сад',
}
export const isWild = (s) => Object.hasOwn(wildNames, s.zone)
const hubs = ['woods', 'reeds']
const paths = {
  home: hubs,
  festival: hubs,
  glade: hubs,
  woods: ['honey', 'glade'],
  reeds: ['glade', 'honey'],
  honey: ['reeds', 'woods'],
  ...Object.fromEntries(Object.entries(hikes).map(([id, h]) => [id, [h.from, h.to]])),
}
export const roadNames = { ...wildNames, woods: 'Лес', glade: 'Заводь', beach: 'Пляж' }
export function destination(s, key) {
  if (key === 'hike') return hikeFrom(s)
  const index = key === 'trailWest' ? 0 : key === 'trailEast' ? 1 : -1
  return paths[s.zone]?.[index]
}
export const wide = (s) =>
  isRegion(s) || s.zone === 'tokyo' || !!paths[s.zone] || s.zone === 'orchid' || !!walkmaps[s.zone]
export function canWander(g) {
  return (
    !g.inside &&
    !g.boss &&
    !g.enemies?.length &&
    (wide(g.s) || ['meadow', 'beach', 'nursery', 'quarry'].includes(g.s.zone))
  )
}
export const wandering = (g) => !!g.ui?.opts?.roam && canWander(g)
export const vertical = (s) =>
  s.zone === 'indoors'
    ? [8.4, 16.75]
    : s.zone === 'tokyo'
      ? [-5, 21]
      : isRegion(s)
        ? [-5, 24]
        : isHike(s)
          ? s.zone === 'stream'
            ? [10 - hikes.stream.length, 10]
            : [-2, 22]
          : isWild(s)
            ? [-7, 22]
            : wide(s)
              ? [-5, 17]
              : [3, 17]
export const scenery = (s) => hall(s)?.rect || walkmaps[s.zone]?.rect || outdoor(s)
const outdoor = (s) =>
  s.zone === 'tokyo'
    ? [-295, -321, 1200, 936]
    : isRegion(s)
      ? [-360, -288, 1320, 1020]
      : isHike(s)
        ? extent(s)
        : isWild(s)
          ? [-478, -396, 1532, 1150]
          : wide(s)
            ? [-378, -363, 1332, 978]
            : [-36, -24, 648, 528]
export function horizontal(s) {
  if (isRegion(s)) return [-10, 34]
  if (isHike(s)) return s.zone === 'fern' ? [12, 12 + hikes.fern.length] : [0, 24]
  if (isWild(s)) return [-14, 38]
  if (s.zone === 'glade') return [-13, 37]
  const land = s.village?.land || 0
  return [land ? -11 : -8, land === 2 ? 35 : 32]
}
export function cameraFrame(s, w, h, x, y, last, dt) {
  const [left, top, width, height] = scenery(s)
  // Room edges need breathing space under the thumb controls and around the door.
  const pad = s.zone === 'indoors' ? Math.min(s.floor?.home ? 72 : 104, h * 0.2) : 0
  const understory =
    s.zone === 'owl' ? Math.min(235, h * 0.43) : s.zone === 'woods' ? Math.min(190, h * 0.42) : 0
  const clouds = s.zone === 'windvale' ? Math.min(153, h * 0.25) : 0
  const aim = (offset, min, max, prev) => {
    const target = min > max ? (min + max) / 2 : Math.max(min, Math.min(offset, max))
    return prev === undefined ? target : prev + (target - prev) * -Math.expm1(-11 * dt)
  }
  return {
    x: aim(w / 2 - x * 24, w - left - width - pad * 0.44, -left + pad * 0.44, last?.x),
    y: aim(h / 2 - y * 24, h - top - height - pad - clouds * 0.56 - understory, -top + clouds, last?.y),
  }
}
export const trips = {
  woods: {
    name: 'Ночные фонарики',
    avatar: ['moss', 'wizard'],
    keeper: 'Лютик',
    friend: 'мотылёк Соня',
    item: 'Огонёк',
    verb: 'Зажги огни',
    text: 'Здесь спят три фонарика. Разбуди каждый прикосновением. Если лес снова засветится, Соня найдёт дорогу домой!',
    after: 'Соня пряталась у меня под шляпой. Вот почему по ночам мне снились звёзды!',
    points: [
      [-7, 3],
      [24, -3],
      [31, 16],
    ],
  },
  reeds: {
    name: 'Утиная перепись',
    avatar: ['tad', 'straw'],
    keeper: 'Тина',
    friend: 'утёнок Плюш',
    item: 'Утёнок',
    verb: 'Собери утят',
    text: 'Я насчитала два клюва и шесть лапок. Кажется, кто-то спрятался под кувшинкой. Собери моих трёх утят!',
    after: 'Все трое! А Плюш теперь ходит за тобой хвостиком. Он уже научился пускать пузыри.',
    points: [
      [28, 4],
      [-6, 16],
      [7, -3],
    ],
  },
  honey: {
    name: 'Мёд со звоном',
    avatar: ['dot', 'berry'],
    keeper: 'Ирис',
    friend: 'шмель Жужа',
    item: 'Янтарь',
    verb: 'Найди янтарь',
    text: 'Из трёх капелек янтаря сделаем колокольчик. Жужа узнает его звон даже в самом густом тумане.',
    after: 'Дзинь! Гляди, уже прилетел. Хочешь знать секрет? Он жужжит в тон колокольчику.',
    points: [
      [31, 15],
      [-7, -1],
      [-3, 18],
    ],
  },
}
export const doneKey = (id) => 'trail:' + id
const piece = (id, i) => id + ':' + i
export const remaining = (s, id) => [0, 1, 2].filter((i) => !s.gates.includes(piece(id, i)))
export const completeTrails = (s) => Object.keys(trips).every((id) => s.gates.includes(doneKey(id)))
export function trailObjects(s, add) {
  if (!wide(s) || isRegion(s) || s.zone === 'tokyo') return
  if (walkmaps[s.zone] && s.zone !== 'woods') return
  // Only the forest uses these hand-placed branches of the painted landscape.
  if (s.zone === 'woods') {
    const site = (type, name) => add(type, groveSites[type].x, groveSites[type].y, name)
    site('springGate', 'Купель')
    site('owlGate', 'Совьи мостки')
    site('hike', 'На тропу')
    site('trailWest', roadNames.honey)
    site('trailEast', roadNames.glade)
    site('back', s.shoreFrom === 'festival' ? 'На праздник' : 'На причал')
    if (completeTrails(s)) site('moonDoor', 'Лунный сад')
    if (!s.gates.includes('cache:woods')) site('cache', 'Тайник')
    add('shurik', 16, 16, 'Шуршик')
  }
  if (isHike(s)) return hikeObjects(s, add, roadNames)
  if (s.zone === 'reeds') add('hike', 16.2, 15.7, 'К ручью')
  const id = s.zone
  if (id === 'orchid') {
    add('glasshouse', 12, 6, 'Оранжерея')
    add('moonDoor', 12, 18, 'В лес')
    add('berry', 1, 4)
    add('berry', 24, 15)
  } else {
    if (id !== 'woods') {
      const [l, r] = horizontal(s)
      const [west, east] = { glade: [3.7, 4.9], home: [3.2, 9.5], festival: [2.5, 3.8] }[id] || [9, 9]
      add('trailWest', l + 1, west, roadNames[destination(s, 'trailWest')])
      add('trailEast', r - 1, east, roadNames[destination(s, 'trailEast')])
    }
    const q = trips[id]
    if (['home', 'festival'].includes(id)) add('shelter', 12, -1, 'Дом друзей')
    if (q) {
      add('keeper', 12, 10.3, q.keeper)
      for (const i of remaining(s, id)) add('lost' + i, ...q.points[i], q.item)
      if (id !== 'woods') add('back', 12, 20, s.shoreFrom === 'festival' ? 'На праздник' : 'На причал')
      add('reed', 4, 15)
      add('stone', 21, 4)
      add('berry', -5, 10)
    } else {
      add('berry', -3, 4)
      add('reed', 28, 14)
      add('stone', 25, 2)
    }
  }
  if (id !== 'woods' && !s.gates.includes('cache:' + id))
    add('cache', isWild(s) ? -9 : -4, isWild(s) ? -3 : 13, 'Тайник')
}
export function trailGoal(s, target) {
  if (s.zone === 'windvale') return windGoal(s, target)
  if (isHike(s)) return hikeGoal(s, target)
  const id = s.zone,
    q = trips[id]
  if (id === 'orchid')
    return s.gates.includes('starEgg')
      ? target('Обратно в лес', 'moonDoor')
      : target('Проверь оранжерею', 'glasshouse')
  if (!s.gates.includes('met:' + id)) return target('Знакомство · ' + q.keeper, 'keeper')
  const todo = remaining(s, id)
  if (todo.length) return target(q.verb + ' · ' + (3 - todo.length) + '/3', 'lost' + todo[0])
  if (!s.gates.includes(doneKey(id))) return target('Вернись к другу · ' + q.keeper, 'keeper')
  if (completeTrails(s) && !s.gates.includes('starEgg'))
    return id === 'woods'
      ? target('Открылся Лунный сад', 'moonDoor')
      : target('К порталу в лесу', id === 'honey' ? 'trailEast' : 'trailWest')
  return target('Вернуться домой', 'back')
}
// Each find has its own persistent key, so leaving halfway or reloading never
// duplicates a reward. The caller rebuilds objects and saves before the next tick.
export function trailAction(g, k, award) {
  const { s, ui } = g,
    id = s.zone,
    q = trips[id]
  const mark = (key) => {
    if (s.gates.includes(key)) return false
    s.gates.push(key)
    return true
  }
  if (isHike(s) && k !== 'cache') return hikeAction(g, k, award)
  if (k === 'cache') {
    if (mark('cache:' + id)) {
      s.coins += 6
      g.ping('+6 ракушек')
      ui.sound('loot')
      g.fx('spark', g.p)
    }
  } else if (k === 'glasshouse' && id === 'orchid') {
    const found = mark('starEgg')
    if (found) {
      ui.sound('loot')
      g.fx('heart', g.p, 1.3)
    }
    ui.dialog([
      [
        'Пип',
        found
          ? 'Яйцо треснуло… У него два крыла и крошечный хвост! Назову тебя Искрик.'
          : 'Здесь пахнет дождём. Искрик свил гнёздышко в самой большой лилии.',
      ],
    ])
  } else if (k === 'keeper' && q) {
    mark('met:' + id)
    const ready = !remaining(s, id).length
    const won = ready && mark(doneKey(id))
    const lines = [[q.keeper, ready ? q.after : q.text]]
    if (won) {
      award(s, 18)
      s.coins += 9
      ui.sound('loot')
      lines.push([
        q.keeper,
        'С тобой подружился новый спутник — ' +
          q.friend +
          '! Лови ещё 9 ракушек. Спутника можно позвать через портрет → «Питомцы».',
      ])
    }
    if (ready)
      lines.push([
        q.keeper,
        completeTrails(s)
          ? 'Над северной опушкой Фонарного леса взошла луна. Дорога в тайный сад открыта!'
          : 'Помоги жителям леса, Тростинок и Медовки. Тогда на севере леса откроется Лунный сад.',
      ])
    ui.dialog(lines)
  } else if (q && /^lost[012]$/.test(k)) {
    const i = Number(k.at(-1))
    if (mark(piece(id, i))) {
      ui.sound('lily' + i)
      g.fx(id === 'reeds' ? 'heart' : 'spark', g.p)
      g.ping(q.item + ' · ' + (3 - remaining(s, id).length) + '/3')
    }
  } else return false
  return true
}
