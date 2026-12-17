// Each entry occupies a single quadrant of the named sheet. The room key is
// independent of plot coordinates so moving a shop cannot strand a visitor.
import { souvenirs } from './evening-art.js'
import { haze } from './glimmers.js'
import { groveSites } from './grove.js'
import { flying, gust } from './wind-art.js'
import { image, trim, drawPiece, facade } from './cottage-art.js'
import { personalRoom, breezeSpot } from './cottage.js'
import { interiorPlan } from './floorplans.js'
import { contour } from './arenas.js'
const places = {}
function room(sheet, cell, id, name, host, kind, hat, first, second, secret, service = id) {
  places[id] = { id, sheet, cell, name, host, kind, hat, first, second, secret, service }
}
room(
  'nooks',
  0,
  'anglerHut',
  'Избушка Плюха',
  'Дед Плюх',
  'angler',
  '',
  9,
  8,
  'В аквариуме плавает один поплавок. Он дёргается в такт моему сердцу.',
  'angler',
)
room(
  'nooks',
  1,
  'tadHouse',
  'Лавка Хвостика',
  'Хвостик',
  'tad',
  '',
  15,
  7,
  'Среди банок варенья стоит крошечная банка с надписью «Запах первого дождя».',
  'tad',
)
room(
  'nooks',
  2,
  'smithHouse',
  'Кузница Осоки',
  'Осока',
  'smith',
  '',
  11,
  6,
  'На наковальне выцарапаны две маленькие короны. Одна из них перевёрнута.',
  'smith',
)
room(
  'nooks',
  3,
  'grannyHouse',
  'Дом бабушки',
  'Бабушка',
  'granny',
  '',
  8,
  13,
  'В сахарнице два молочных зуба. Бабушка всегда говорила, что я потерял только один.',
  'granny',
)
room(
  'boulevard',
  0,
  'ramenBar',
  'Лапшичная',
  'Повар Сора',
  'smith',
  'straw',
  4,
  8,
  'Вместо номера столика на палочках вырезана нота. Из кухни отвечают свистом.',
)
room(
  'boulevard',
  1,
  'tech',
  'Ток и Ква',
  'Вольт',
  'moss',
  'goggles',
  6,
  11,
  'Сквозь треск слышно, как кто-то называет по имени всех лягушат на причале.',
)
room(
  'boulevard',
  2,
  'boutiqueSky',
  'Сакура',
  'Хана',
  'dot',
  'wreath',
  5,
  13,
  'У этого шёлка две лицевые стороны. В одной отражается день, в другой — ночь.',
)
room(
  'boulevard',
  3,
  'airport',
  'Зал вылета',
  'Стойка вылета',
  'tad',
  'captain',
  6,
  13,
  'На табло на миг вспыхивает рейс в Зазеркалье. А потом снова только причал и Квакокио.',
)
room(
  'hamlet',
  0,
  'tavern',
  'Таверна',
  'Хозяюшка Клюква',
  'granny',
  'berry',
  4,
  10,
  'На подушке отпечаток крошечной короны. Кто же ночевал здесь вчера?',
)
room(
  'hamlet',
  1,
  'boutique',
  'Цветочная лавка',
  'Витрина',
  'dot',
  'wreath',
  5,
  15,
  'Кто-то аккуратно пришил к подкладке карман размером ровно с лягушонка.',
)
room(
  'hamlet',
  2,
  'bakery',
  'Пекарня',
  'Булочка',
  'smith',
  'berry',
  7,
  8,
  'Пирожки поднимаются, когда в печке поют. У самых пышных внутри спрятано эхо.',
)
room(
  'hamlet',
  3,
  'observatory',
  'Обсерватория',
  'Звездочёт',
  'moss',
  'wizard',
  12,
  6,
  'В окуляре вместо звёзд видно дно пруда. Под каждым камушком горит огонёк.',
)
room(
  'hideaways',
  0,
  'garden',
  'Оранжерея',
  'Листик',
  'dot',
  'straw',
  13,
  15,
  'Садовница привязала колокольчики к бутонам. По ночам здесь дают концерты.',
)
room(
  'hideaways',
  1,
  'shelter',
  'Дом друзей',
  'Смотритель',
  'tad',
  'cone',
  14,
  10,
  'В корзинке записка. «Если меня нет дома, я пошёл за тобой».',
)
room(
  'hideaways',
  2,
  'nest',
  'Домик Бусинки',
  'Бусинка',
  'bead',
  '',
  14,
  9,
  'В раковине тихо булькает. Бусинка прячет сюда самые красивые пузыри.',
)
room(
  'hideaways',
  3,
  'skyTower',
  'Студия над городом',
  'Радиорубка',
  'tad',
  'goggles',
  6,
  12,
  'В эфире слышен дождь. А над городом ни облачка.',
)
room(
  'amber',
  0,
  'hive',
  'Дом пасечницы',
  'Ирис',
  'dot',
  'berry',
  8,
  13,
  'Каждая капля янтаря в сотах гудит чуть иначе.',
  'keeper',
)
room(
  'amber',
  1,
  'letters',
  'Почта Медовки',
  'Конвертик',
  'smith',
  'captain',
  6,
  13,
  'В ящике письмо от завтрашнего меня. Бумага ещё тёплая.',
  { line: 'Письма в Зазеркалье я складываю адресом внутрь. Иначе они всё время возвращаются!' },
)
room(
  'amber',
  2,
  'apples',
  'Яблочный пресс',
  'Сладкоежка',
  'moss',
  'straw',
  15,
  8,
  'Яблоки в этой корзине умудрились созреть с одной стороны.',
  { line: 'Слышишь, как скрипит пресс? Если под него подпевать, сок становится слаще.' },
)
room(
  'amber',
  3,
  'studio',
  'Осенняя мастерская',
  'Кисточка',
  'granny',
  'wreath',
  13,
  5,
  'На всех холстах нарисован один пруд. Только в одном из них отражаюсь я.',
  { line: 'Я пишу портреты с закрытыми глазами. Так виднее, о ком ты скучаешь.' },
)
room(
  'rushlight',
  0,
  'loom',
  'Дом ткачихи',
  'Иголка',
  'granny',
  'berry',
  5,
  14,
  'Из-под станка торчит нитка. Она тянется до самого берега.',
  { line: 'Когда мои утята плывут друг за другом, на воде остаётся узор. По нему и тку.' },
)
room(
  'rushlight',
  1,
  'lantern',
  'Фонарная',
  'Тина',
  'tad',
  'straw',
  13,
  9,
  'Вместо свечек в лампах спят светлячки.',
  'keeper',
)
room(
  'rushlight',
  2,
  'chart',
  'Каютка картографа',
  'Румб',
  'smith',
  'captain',
  12,
  9,
  'На старой карте есть тропинка под водой. Она начинается под моим домом.',
  { line: 'Отсюда на восток — Медовка. А по Серебряному ручью доберёшься до самого моря.' },
)
room(
  'rushlight',
  3,
  'conservatory',
  'Школа хора',
  'Трель',
  'dot',
  'wreath',
  6,
  8,
  'На полях нотной тетради два головастика играют в догонялки.',
  { line: 'Пока все поют, я слушаю паузы. Вчера в одной из них кто-то крикнул «ау»!' },
)
room(
  'burrows',
  0,
  'ranger',
  'Лесная сторожка',
  'Лютик',
  'moss',
  'wizard',
  12,
  13,
  'Листья в гербарии дрожат в такт крыльям Сони.',
  'keeper',
)
room(
  'burrows',
  1,
  'twins',
  'Наша комната',
  'Капля',
  'dot',
  '',
  10,
  14,
  'На спинке кровати зарубки. Мы с Каплей выросли ровно на один и тот же листик.',
  'dot',
)
room(
  'burrows',
  2,
  'glasshouse',
  'Лунная оранжерея',
  'Гнездо Искрика',
  'moss',
  'wreath',
  14,
  13,
  'Сквозь потолок светит совсем другая луна.',
)
room(
  'burrows',
  3,
  'choir',
  'Зал хора',
  'Мох',
  'moss',
  '',
  6,
  8,
  'Имена на афише написаны парами. В самом низу вижу своё.',
)
export const isVenue = (k) => k === 'cottage' || Object.hasOwn(places, k)
export const porch = {
  home: [
    ['grannyHouse', -6.5, -4.55],
    ['tadHouse', 31.7, -4.55],
  ],
  festival: [
    ['grannyHouse', -7.5, -4.3],
    ['twins', 31.6, -4.3],
  ],
  glade: [['anglerHut', 30.45, -3.68]],
  woods: [['ranger', groveSites.ranger.x, groveSites.ranger.y]],
  honey: [
    ['hive', -9.4, -6.35],
    ['letters', 4.6, -6.35],
    ['apples', 20, -6.35],
    ['studio', 35, -6.35],
  ],
  reeds: [
    ['loom', -7, -6.45],
    ['lantern', 14, -6.45],
    ['chart', 21.5, -6.45],
    ['conservatory', 34, -6.45],
  ],
}
export function addDoors(s, add) {
  if (s.zone === 'home' || s.zone === 'festival') add('cottage', 7.75, 0.65, 'Мой домик')
  for (const [id, x, y] of porch[s.zone] || []) add(id, x, y, places[id].name)
  if (s.zone === 'home' && s.kills) add('smithHouse', 26.6, 0.35, places.smithHouse.name)
}
const furniture = [
  '',
  '',
  '',
  '',
  'Лапша',
  'Шёлк',
  'Радио',
  'Выпечка',
  'Чаепитие',
  'Аквариум',
  'Кровать',
  'Верстак',
  'Телескоп',
  'Папоротник',
  'Гнёздышко',
  'Корзины',
]
export function makeRoom(id, s) {
  if (id === 'cottage') return personalRoom(s)
  const def = places[id]
  const { first, second, host } = def
  const { floor, host: position, first: left, second: right } = interiorPlan(id)
  const objects = []
  function item(type, name, x, y, data = {}) {
    objects.push({ type, key: id + '/' + type, x, y, name, ...data })
  }
  item('host', host, ...position, { kind: def.kind, hat: def.hat })
  function prop(type, sprite, x, y) {
    item(type, furniture[sprite], x, y, { sprite, base: { w: 1.04, back: 1.02, front: 0.26 } })
  }
  prop('feature', first, ...left)
  prop('detail', second, ...right)
  item('leave', 'На улицу', floor.door.x, floor.door.y)
  const tip = {
    6: 'У приёмника на шкале две одинаковые частоты. На второй слышен мой голос.',
    7: 'Всё ещё горячие. Надо спросить, когда будет следующая партия.',
    8: 'Под блюдцем спрятан засушенный лист кувшинки.',
    9: 'Рыбки собираются в стайку, стоит только поднести лапку к стеклу.',
    10: 'Так и тянет свернуться калачиком и проспать до дождя.',
    11: 'Здесь даже молотки лежат по росту.',
    12: 'Кажется, с другого берега кто-то тоже смотрит в трубу.',
    13: 'На нижнем листе спит крошечная улитка. Тише!',
    14: 'Кто-то выложил из пёрышек сердечко.',
    15: 'На самой крупной ягоде отпечатались крошечные зубки.',
  }[second]
  return { ...def, floor, objects, tip, line: def.service.line }
}
export function roomBackdrop(c, room, x, y, w, h, clock = 1) {
  const im = image(room.sheet)
  if (room.home) {
    if (im?.naturalWidth) c.drawImage(im, x, y, w, h)
    const [l, top, width, height] = room.floor.rect
    c.save()
    c.translate(x, y)
    c.scale(w / width, h / height)
    c.translate(-l, -top)
    trim(c, room, clock)
    if (room.breeze) {
      c.save()
      const spot = breezeSpot(room, clock)
      c.translate(spot.x * 24, spot.y * 24)
      c.scale(1.4, 1.4)
      gust(c, 'home', clock, true)
      c.restore()
    }
    souvenirs(c, room, breezeSpot(room, 0).y * 24, clock)
    if (room.kite) {
      c.translate(12.85 * 24, breezeSpot(room, 0).y * 24)
      flying(c, clock, room.kite)
    }
    c.restore()
    return
  }
  if (im?.naturalWidth) {
    const n = im.naturalWidth / 2
    const sx = (room.cell % 2) * n + 3,
      sy = Math.floor(room.cell / 2) * n + 3
    const [, top, , height] = room.floor.rect
    const split = (h * (24 * Math.min(...room.floor.vertices.map((p) => p.y)) - top)) / height
    const wall = Math.round((n - 6) * 0.38)
    c.drawImage(im, sx, sy, n - 6, wall, x, y, w, split + 0.5)
    c.drawImage(im, sx, sy + wall, n - 6, n - 6 - wall, x, y + split, w, h - split)
  } else {
    c.fillStyle = '#653d36'
    c.fillRect(x, y, w, h)
  }
  const { floor } = room
  const [l, t, width, height] = floor.rect
  c.save()
  c.translate(x, y)
  c.scale(w / width, h / height)
  c.translate(-l, -t)
  const back = 24 * Math.min(...floor.vertices.map((p) => p.y))
  const shade = c.createLinearGradient(0, back - 20, 0, t + height)
  shade.addColorStop(0, '#2c142700')
  shade.addColorStop(0.38, '#34172b79')
  shade.addColorStop(1, '#180f22dd')
  c.save()
  contour(c, floor)
  c.rect(l, t, width, height)
  c.clip('evenodd')
  c.fillStyle = shade
  c.fillRect(l, t, width, height)
  c.restore()
  c.lineJoin = 'round'
  contour(c, floor)
  c.strokeStyle = '#5729369c'
  c.lineWidth = 5
  c.stroke()
  c.strokeStyle = ['#ffd891c4', '#d8ffd2bb', '#ffbb94d9', '#ffeabdcc'][room.cell]
  c.lineWidth = 2
  c.stroke()
  for (const p of floor.vertices) {
    c.fillStyle = '#653637'
    c.fillRect(p.x * 24 - 4, p.y * 24 - 4, 8, 8)
    c.fillStyle = '#ffe8a6'
    c.fillRect(p.x * 24 - 2, p.y * 24 - 2, 4, 4)
  }
  c.restore()
}
const mats = new Set(
  Object.values(porch)
    .flat()
    .map(([id]) => id),
)
export function drawDecor(c, o, t, s) {
  const id = o.type
  if (id === 'cottage') {
    facade(c, s.cottage?.front || 0, t)
    return true
  }
  if (o.piece) {
    drawPiece(c, o.piece, t, s.cottage?.lights ?? true)
    return true
  }
  if (id === 'ranger') {
    haze(c, 0, -34, 23 + Math.sin(t * 2) * 2, '#ffb94268')
    return true
  }
  if (id === 'leave' || mats.has(id)) {
    const leave = id === 'leave'
    c.save()
    c.fillStyle = '#4b2531'
    c.beginPath()
    c.roundRect(-22, -7, 44, 16, 5)
    c.fill()
    c.fillStyle = leave ? '#378d8a' : '#ae5538'
    c.fillRect(-20, -5, 40, 12)
    c.fillStyle = '#ffcd75'
    for (const x of [-18, 16]) c.fillRect(x, -5, 2, 12)
    c.translate(0, Math.sin(t * 3) * 1.4)
    if (leave) c.scale(1, -1)
    c.fillStyle = '#fff4ae'
    for (let i = 0; i < 4; i++) c.fillRect(-2 - i * 2, -4 + i * 2, 4 + i * 4, 2)
    c.restore()
    return true
  }
  const i = id === 'smithHouse' ? 2 : o.sprite
  if (i === undefined) return false
  const im = image('furnishings')
  if (im?.naturalWidth) {
    const n = im.naturalWidth / 4,
      w = id === 'smithHouse' ? 72 : 54
    c.drawImage(im, (i % 4) * n + 5, Math.floor(i / 4) * n + 10, n - 10, n - 16, -w / 2, -w, w, w)
  }
  return true
}
