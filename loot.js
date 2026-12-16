// Equipment bonuses are derived from ownership and the two socket choices, never
// written into base stats. This keeps swapping and loading an old save reversible.
export const seams = {
  palladium: ['Палладий', 0, 'terraces'],
  gold: ['Золотая руда', 0, 'terraces'],
  mercury: ['Ртуть', 1, 'mistfen'],
  mithril: ['Мифрил', 1, 'mistfen'],
  titanium: ['Титан', 2, 'glacier'],
  orichalcum: ['Орихалк', 2, 'caldera'],
  obsidian: ['Обсидиан', 2, 'caldera'],
}
export const regions = {
  terraces: {
    title: 'Золотые террасы',
    short: 'Террасы',
    npc: 'Роса',
    kind: 'dot',
    hat: 'straw',
    task: 'Поливная мельница',
    want: { gold: 2, palladium: 2 },
    line: 'Колесо заржавело. Дай мне золото для оси и палладий для шестерёнок. К утру поля снова зазеленеют!',
    reply: 'Слышишь стук колеса? Удивительно, оно отбивает мелодию старого подземного хора.',
  },
  mistfen: {
    title: 'Грибной туман',
    short: 'Туман',
    npc: 'Спора',
    kind: 'moss',
    hat: 'berry',
    task: 'Зеркало тумана',
    want: { mercury: 2, mithril: 2 },
    line: 'Здесь отражения бродят сами по себе. Мне нужны капли ртути и мифрил, чтобы поймать своё.',
    reply: 'В отражении кто-то шевелит губами. Оно просит вернуть голос королю.',
  },
  glacier: {
    title: 'Ледяные ключи',
    short: 'Ключи',
    npc: 'Льдинка',
    kind: 'tad',
    hat: 'dusk',
    task: 'Тёплый источник',
    want: { titanium: 3 },
    line: 'Горячий ключ ушёл под лёд. Из титана получится крепкая труба для нашей купальни.',
    reply: 'Смотри, пар над водой сложился в корону! Значит, старый король всё ещё ждёт свой хор.',
  },
  caldera: {
    title: 'Обсидиановое жерло',
    short: 'Жерло',
    npc: 'Уголёк',
    kind: 'smith',
    hat: 'blaze',
    task: 'Голос жерла',
    want: { orichalcum: 2, obsidian: 2 },
    line: 'У жерла был свой голос. Орихалк для язычка, обсидиан для колокола — и вулкан снова запоёт.',
    reply: 'Колокол качнулся сам. За звоном прячется второй пруд. В нём даже луна бесцветная.',
  },
}
export const isRegion = (s) => Object.hasOwn(regions, s.zone)
export const charms = {
  battery: ['Катушка грозы', 'Прыжок перезаряжается на 0,15 с быстрее.'],
  compass: ['Компас Росы', 'Добыча на 25% быстрее. Одна дополнительная руда из жилы.'],
  hourglass: ['Ртутные часы', 'Перезарядка «Ква» сокращается с 2 до 1,5 с.'],
  plume: ['Перо тумана', 'Скорость ходьбы выше на 12%.'],
  ember: ['Сердце жерла', 'Еда восстанавливает ещё 4 ОЗ.'],
  aegis: ['Обсидиановая печать', 'Защита +1. Каждый удар всё ещё наносит хотя бы 1 урон.'],
  signet: ['Перстень короля', 'Урон основного заклинания +1. Победи короля хора.'],
  sunpin: [
    'Брошь четырёх земель',
    'Эхо длится на 2 с дольше. Поиск шире на 3 клетки. Помоги четырём старателям.',
  ],
  pearl: ['Жемчужина безмолвия', 'При смертельном ударе оставляет 8 ОЗ один раз за бой. Пройди Бесцветье.'],
}
export const charmPlans = [
  ['compass', { gold: 3, palladium: 3 }, 0],
  ['hourglass', { mercury: 4, palladium: 2 }, 1],
  ['plume', { mithril: 4, reed: 2 }, 1],
  ['ember', { orichalcum: 4, gold: 3 }, 2],
  ['aegis', { obsidian: 4, titanium: 4 }, 2],
].map(([key, cost, min]) => [key, cost, min, 'Артефакт · ' + charms[key][1]])
export const equipped = (s, id) => s.charms?.includes(id) === true
export const isCharm = (id) => Object.hasOwn(charms, id)
export function validCharms(s) {
  const a = s.charms
  return (
    (a === undefined ||
      (Array.isArray(a) &&
        a.length <= 2 &&
        new Set(a).size === a.length &&
        a.every((k) => typeof k === 'string' && isCharm(k) && s.items[k] === 1))) &&
    Object.keys(charms).every((k) => !s.items[k] || s.items[k] === 1)
  )
}
export function toggleCharm(s, id) {
  if (!isCharm(id) || s.items[id] !== 1 || !validCharms(s)) return false
  if (equipped(s, id)) {
    s.charms = s.charms.filter((k) => k !== id)
    return true
  }
  if (s.charms?.length === 2) return false
  ;(s.charms ??= []).push(id)
  return true
}
export const oreLevel = (id, base) => seams[id]?.[1] ?? base.indexOf(id)
export const favors = (s) => Object.keys(regions).filter((k) => s.gates.includes('prospect:' + k)).length
export function prospect(s) {
  if (!isRegion(s)) return false
  const flag = 'prospect:' + s.zone,
    requirements = Object.entries(regions[s.zone].want)
  if (s.gates.includes(flag) || !requirements.every(([id, n]) => s.items[id] >= n)) return false
  for (const [id, n] of requirements) s.items[id] -= n
  s.gates.push(flag)
  s.coins += 12
  if (favors(s) === 4) s.items.sunpin = 1
  return true
}
