import { artistAt, sketchCount } from './sketches.js'
import { regions } from './loot.js'
import { hikes, mailCount } from './hikes.js'
import { wildNames, trips, doneKey } from './trails.js'
// Profile data stays optional so versions of the game before character creation still load.
export const skins = [
  ['Лаймовый', '#acf240', '#65e5cd'],
  ['Мятный в крапинку', '#76e5c1', '#77cdef'],
  ['Персиковый с веснушками', '#ffb181', '#fc95b5'],
  ['Сиреневый в полоску', '#d4afff', '#aba4fa'],
]
export const features = {
  head: ['Голова', 'Круглая', 'Широкая', 'Листик', 'Пухлые щёки'],
  blush: ['Румянец', 'Персик', 'Сердечки', 'Полоски', 'Без румян', 'Цветочки'],
  smile: ['Улыбка', 'Тихая', 'Хохот', 'Котёнок', 'Удивление'],
  eyes: ['Глаза', 'Орех', 'Лагуна', 'Слива', 'Звёзды', 'Полумесяц'],
}
export const defaultFace = () => ({ head: 0, blush: 0, smile: 0, eyes: 0 })
export function faceLocks(s) {
  const fish = Object.values(s?.catchbook || {}).filter((x) => x?.total > 0).length
  const tasks = Object.keys(trips).filter((id) => s?.gates?.includes(doneKey(id))).length
  return {
    blush: fish < 3 ? 'Румянец «Цветочки» · виды рыб ' + fish + '/3' : '',
    eyes: tasks < 3 ? 'Глаза «Полумесяц» · просьбы на тропах ' + tasks + '/3' : '',
  }
}
export const choices = (s, k) => features[k].length - 1 - Number(!!faceLocks(s)[k])
const validFace = (s, face) =>
  face &&
  Object.keys(features).every((k) => Number.isInteger(face[k]) && face[k] >= 0 && face[k] < choices(s, k))
export function restyle(s, { skin, face }) {
  if (!s.hero || !validFace(s, face) || ![0, 1, 2, 3].includes(skin)) return false
  s.hero.skin = skin
  s.hero.face = { ...face }
  return true
}
export const roles = {
  scout: {
    name: 'Следопыт',
    pack: 'Карта троп',
    trail: 'Лист-пружинка',
    action: 'Скакнуть',
    bio: 'Разносит пироги по всему пруду. Жми прыжок ещё раз в воздухе, чтобы оттолкнуться от листа.',
    clue: 'Я вышел из дома один. Откуда на тропинке второй ряд моих следов?',
    answer: 'На льду два следа наконец сошлись. Брат всегда шёл рядом, по другую сторону воды.',
  },
  maker: {
    name: 'Мастер',
    pack: 'Ранец мастера',
    trail: 'Сломанный мост',
    action: 'Собрать',
    bio: 'Чинит лодки с Осокой. Добывает руду на треть быстрее и строит мосты из обломков.',
    clue: 'Я починил колокол только вчера. Откуда внутри моё клеймо? Медь вокруг него успела позеленеть.',
    answer: 'Брат достал такой же штамп. Восемь зим он чинил колокол изнутри.',
  },
  singer: {
    name: 'Певчий',
    pack: 'Свирель Капли',
    trail: 'Поющий камень',
    action: 'Спеть',
    bio: 'Поёт с Каплей. Эхо звучит на 2 секунды дольше и находит руду на 2 клетки дальше. Песня зовёт кувшинки.',
    clue: 'Капля ещё набирала воздух, а вторая партия уже звучала. Я замолчал. Из воды кто-то допел за меня.',
    answer: 'Брат знает нашу песню целиком. Восемь лет он подхватывал последнюю ноту, пока я брал дыхание.',
  },
}
export const difficulties = [
  {
    name: 'Тихая вода',
    hint: 'Больше времени на уклонение, слабее удары. Между залами вернётся 6 ОЗ.',
    time: 1.28,
    damage: 0.68,
    open: 1.25,
  },
  {
    name: 'Прилив',
    hint: 'Обычный темп и урон. У каждого стража две фазы боя.',
    time: 1,
    damage: 1,
    open: 1,
  },
  {
    name: 'Шторм',
    hint: 'Быстрые атаки, больше урона. Вторая волна накрывает соседнюю клетку.',
    time: 0.84,
    damage: 1.25,
    open: 0.88,
  },
]
export const leads = [
  {
    name: 'Следы на песке',
    zone: 'beach',
    place: 'Ракушечный пляж',
    x: 10,
    y: 6,
    story:
      'Среди больших следов — две крошечные лапки. Они ведут от воды к лодочке из бумаги. На дне нарисованы четыре чашки.',
  },
  {
    name: 'Мокрое письмо',
    zone: 'glade',
    place: 'Заводь светлячков',
    x: 13,
    y: 6.5,
    story:
      '«Если бабушка забудет про четвёртую чашку, не убирай её». Почерк Капли. На обратной стороне печать Фонарина.',
  },
  {
    name: 'Ключ с тремя отпечатками',
    zone: 'quarry',
    place: 'Каменоломня',
    x: 11,
    y: 5,
    story:
      'На ключе три отпечатка лапок. Два одинаковых и один крошечный. На бирке едва видно слово «Главпочтамт».',
  },
]
export const routes = {
  glade: [
    [9, 12],
    [11.3, 5.6],
  ],
  quarry: [
    [10, 13.3],
    [17.6, 6],
  ],
}
export const locations = {
  chorus: ['Капелла лягушек', 'chorus'],
  hush: ['Бесцветье', 'hush'],
  tokyo: ['Квакокио', 'kyoto'],
  ...Object.fromEntries(Object.entries(regions).map(([id, r]) => [id, [r.title, id]])),
  festival: ['Праздник первого дождя', 'village'],
  gate: ['Обратная сторона', 'mirror'],
  home: ['Лягушачий причал', 'dock'],
  quarry: ['Каменоломня', 'quarry'],
  glade: ['Заводь светлячков', 'glade'],
  ...Object.fromEntries(
    Object.entries(wildNames).map(([id, name]) => [
      id,
      [name, id === 'orchid' ? 'meadow' : hikes[id]?.ground || id],
    ]),
  ),
  beach: ['Ракушечный пляж', 'beach'],
  nursery: ['Остров мальков', 'nursery'],
  meadow: ['Цветочная слобода', 'meadow'],
  mill: ['Колокольная мельница', 'mill'],
  archive: ['Затопленный архив', 'archive'],
  tower: ['Дождевая звонница', 'tower'],
  arena: ['Арена отражений', 'arena'],
}
export const placeId = (s) => (s.zone === 'dungeon' ? ['mill', 'archive', 'tower'][s.d] : s.zone)
export const playerName = (s) => s?.hero?.name || 'Пип'
export const mode = (s) => s.hero?.mode ?? 1
export const pacing = (s) => difficulties[s.zone === 'arena' ? 1 : mode(s)]
export const profession = (s) => roles[s.hero?.role]
export const personal = (s, line) => line.replaceAll('Пип', () => playerName(s))
const segmenter =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ru', { granularity: 'grapheme' }) : null
export function cleanName(input) {
  const text = String(input ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{Nd} '’\-]/gu, '')
    .replace(/ +/g, ' ')
    .trim()
  const clipped = segmenter
    ? Array.from(segmenter.segment(text), (x) => x.segment)
        .slice(0, 12)
        .join('')
    : Array.from(text).slice(0, 12).join('')
  return /[\p{L}\p{Nd}]/u.test(clipped) ? clipped.trim() : 'Пип'
}
const hasMode = (n) => [0, 1, 2].includes(n)
export const packs = {
  base: { name: 'Родной рюкзак', hint: 'Снаряжение героя', open: () => true },
  mail: {
    name: 'Почтальонский',
    tile: 12,
    detail: 'С письмом для друга',
    hint: 'Доставь письмо Уле на одной из двух троп',
    open: (s) => mailCount(s) > 0,
  },
  honey: {
    name: 'Медовый',
    tile: 13,
    detail: 'С крылышками и бубенчиком',
    hint: 'Сыграй первую песню в Карманной шахте',
    open: (s) => s.gates.includes('chime:1'),
  },
  artist: {
    name: 'Художник',
    tile: 14,
    hint: 'Собери ' + artistAt + ' зарисовки в альбоме',
    detail: 'С кисточкой и солнышком',
    open: (s) => sketchCount(s) >= artistAt,
  },
}
export const canPack = (s, id) => typeof id === 'string' && Object.hasOwn(packs, id) && packs[id].open(s)
export function wearPack(s, id) {
  if (!s.hero || !canPack(s, id)) return false
  s.hero.pack = id
  return true
}
export function validHero(s) {
  const h = s.hero
  if (h === undefined) return true
  const subset = (arr, dict) =>
    Array.isArray(arr) &&
    arr.length <= Object.keys(dict).length &&
    arr.every((id) => typeof id === 'string' && Object.hasOwn(dict, id)) &&
    new Set(arr).size === arr.length
  return (
    !!h &&
    typeof h.name === 'string' &&
    h.name.length <= 64 &&
    cleanName(h.name) === h.name &&
    typeof h.role === 'string' &&
    Object.hasOwn(roles, h.role) &&
    [0, 1, 2, 3].includes(h.skin) &&
    (h.face === undefined || validFace(s, h.face)) &&
    (h.pack === undefined || canPack(s, h.pack)) &&
    hasMode(h.mode) &&
    ['', 'sun', 'name'].includes(h.mark) &&
    (h.lead === null || hasMode(h.lead)) &&
    (h.read === undefined || (Number.isInteger(h.read) && h.read >= 0 && h.read <= 32)) &&
    subset(h.places, locations) &&
    subset(h.routes, routes)
  )
}
export function explored(s) {
  const ids = new Set(['festival', ...(s.hero?.places || []), placeId(s)])
  if (s.step === 3) ids.add('gate')
  if (
    s.kills ||
    s.hand ||
    s.villageFrom === 'home' ||
    s.shoreFrom === 'home' ||
    s.zone === 'quarry' ||
    s.zone === 'dungeon'
  )
    ids.add('home')
  if (s.village) ids.add('meadow')
  if (s.depths?.wins) ids.add('arena')
  if (s.gates.includes('plop') || s.gates.includes('angler')) ids.add('glade')
  if (s.gates.includes('sand') || s.gates.includes('crown')) ids.add('beach')
  for (const zone of s.guild?.visited || []) ids.add(zone)
  ;['mill', 'archive', 'tower'].forEach((id, i) => {
    if (s.kills > i || s.seen.some((k) => k.startsWith(i + '-'))) ids.add(id)
  })
  return Object.keys(locations).filter((k) => ids.has(k))
}
export function createHero(
  s,
  { name = 'Пип', role = 'singer', skin = 0, mode = 1, face = defaultFace() } = {},
) {
  if (s.hero) return false
  const hero = {
    name: cleanName(name),
    role,
    skin,
    face: { ...face },
    mode,
    lead: s.kills ? mode : null,
    mark: '',
    read: 0,
    places: explored(s),
    routes: [],
  }
  if (!validHero({ ...s, hero })) return false
  s.hero = hero
  return true
}
export function markPie(s, mark) {
  if (!s.hero || s.zone !== 'festival' || s.step !== 1 || s.hero.mark || !['sun', 'name'].includes(mark))
    return false
  s.hero.mark = mark
  return true
}
export function setMode(s, value) {
  if (!s.hero || !hasMode(value) || s.zone === 'arena') return false
  s.hero.mode = value
  return true
}
export const keepsake = (s) => (s.hero?.lead != null ? leads[s.hero.lead] : null)
export function heroObjects(s, add) {
  if (!s.hero) return
  const lead = keepsake(s)
  if (lead?.zone === s.zone && !s.gates.includes('keepsake')) add('keepsake', lead.x, lead.y, lead.name)
  const route = routes[s.zone]
  if (!route) return
  const built = s.hero.role === 'maker' && s.hero.routes.includes(s.zone)
  route.forEach(([x, y], i) => add('shortcut' + i, x, y, built ? 'Настил' : profession(s).trail))
}
export function pieMemory(s) {
  if (s.hero?.mark === 'sun')
    return 'Я нарисовал шесть лучиков, Капля добавила седьмой. На том берегу мальчишка доедал пирог с нашим солнцем.'
  if (s.hero?.mark === 'name')
    return 'На пироге было моё имя. Из воды показалась лапка с таким же почерком на обёртке.'
  return 'Второй пирог бабушка каждый год оставляла у пруда.'
}
export function archiveMemory(s) {
  if (s.hero?.mark === 'sun')
    return ['Капля', 'На обоих письмах солнце! Этот кривой седьмой лучик мой. Бабушка, я ему верю.']
  if (s.hero?.mark === 'name')
    return ['Пип', 'Я приложил свою обёртку к письму и поднял на свет. Каждая буква совпала. Даже клякса.']
  return null
}
