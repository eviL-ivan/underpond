import { labels, armor, weapons, buildings, fishTypes, relics } from './content.js'
import { charms, equipped, isCharm, toggleCharm, regions, seams } from './loot.js'
import { hp, guard, need, recipe, resale, pick, count } from './rules.js'
import { itemArt } from './treasures.js'
import { fishIcon } from './fishing.js'
import { playerName, profession } from './hero.js'
import { previewHero } from './art.js'
import { blue } from './trials.js'
const filters = ['Все', 'Шмот', 'Чары', 'Запасы', 'Улов']
const gear = [...weapons, ...armor, 'rod', 'pick1', 'pick2', 'boat']
const food = ['bun', 'soup', 'ramen']
const details = {
  shard: 'Из Бесцветья. За 5 осколков на Небесной башне в Квакокио дают плащ Квинта.',
  reed: 'Для печи, лодки и дождевика.',
  stone: 'Строительный материал для печи, верфи и домика.',
  berry: 'Две ягоды для булочки. Одной можно угостить Бусинку.',
  copper: 'Выплавь медный слиток в печи.',
  iron: 'Для сумеречных слитков.',
  moon: 'Для лунных слитков.',
}
export const category = (k) => (isCharm(k) ? 2 : gear.includes(k) ? 1 : fishTypes.includes(k) ? 4 : 3)
export function stacks(s, filter = 0) {
  return [
    ...new Set([
      ...Object.keys(s.items).filter((k) => count(s, k) > 0 && Object.hasOwn(labels, k)),
      ...s.found,
    ]),
  ]
    .filter((k) => !filter || category(k) === filter)
    .sort((a, b) => category(a) - category(b) || labels[a].localeCompare(labels[b], 'ru'))
}
export const healing = (s, id) =>
  food.includes(id) ? { bun: 12, soup: 20, ramen: 18 }[id] + (equipped(s, 'ember') ? 4 : 0) : 0
export const strength = (s) =>
  s.hand ? { wand: 6, chime: 9, kite: 8 }[s.hand] + Number(equipped(s, 'signet')) : 0
export function useItem(s, k) {
  if (!count(s, k)) return false
  if (isCharm(k)) return toggleCharm(s, k)
  if (food.includes(k)) {
    if (s.hp >= hp(s)) return false
    s.hp = Math.min(hp(s), s.hp + healing(s, k))
    s.items[k]--
  } else if (weapons.includes(k)) s.hand = k
  else if (armor.includes(k)) s.wear = k
  else return false
  return true
}
function info(s, k) {
  if (isCharm(k)) return charms[k][1]
  if (seams[k])
    return (
      regions[seams[k][2]].title + ' · ' + regions[seams[k][2]].npc + '. Нужна для украшений и поручений.'
    )
  if (food.includes(k)) return 'Восстановит ' + healing(s, k) + ' ОЗ.'
  if (relics.includes(k)) return 'Памятная находка. Подробности в дневнике.'
  if (fishTypes.includes(k)) return 'Для ухи или таверны. Хвостик даст ' + resale[k] + ' ракушек.'
  return recipe(k)?.[3] || details[k] || 'Материал'
}
const sprite = (k) => (fishTypes.includes(k) ? fishIcon(k) : itemArt(k))
const rarity = (k) =>
  isCharm(k)
    ? 'relic'
    : ['moon', 'stars', 'mBar', 'kite', 'mithril', 'obsidian', 'orichalcum'].includes(k)
      ? 'epic'
      : ['iron', 'iBar', 'rain', 'chime', 'pick2', 'titanium', 'mercury'].includes(k)
        ? 'rare'
        : 'basic'
const worn = (s, id) => s.hand === id || s.wear === id || equipped(s, id)
export function inventory(g, v, { btn, icon, change, crafting, startBuild, friends, sound }) {
  const s = g.s,
    filter = v.filter || 0,
    items = stacks(s, filter),
    id = items.includes(v.id) ? v.id : null
  const select = (k) => change({ filter: k ? category(k) : 2, id: k })
  function slot(k, label, empty) {
    return btn(
      k ? sprite(k) : icon(empty),
      () => (k ? select(k) : change({ filter: empty === 'star' ? 2 : 1 })),
      'socket ' + (k ? rarity(k) : 'vacant'),
      label + ' · ' + (labels[k] || 'пусто'),
    )
  }
  const xp = s.level === 10 ? 100 : Math.floor((s.xp / need(s)) * 100)
  const header =
    '<div class="paper"><div class="sockets">' +
    slot(s.hand, 'В руке', 'echo') +
    slot(s.wear, 'Одежда', 'bag') +
    '</div>' +
    '<div class="mannequin">' +
    btn('<canvas width="112" height="80"></canvas>', friends, 'outfit', 'Изменить внешность') +
    '<strong>' +
    playerName(s) +
    (s.hero ? ' · ' + profession(s).name : '') +
    '</strong></div>' +
    '<div class="sockets">' +
    slot(s.charms?.[0], 'Артефакт 1', 'star') +
    slot(s.charms?.[1], 'Артефакт 2', 'star') +
    '</div></div>' +
    '<div class="experience" aria-label="Опыт ' +
    xp +
    '%"><i style="width:' +
    xp +
    '%"></i></div>' +
    '<div class="packStats"><b>' +
    icon('heart') +
    ' ' +
    s.hp +
    '/' +
    hp(s) +
    '</b><b>Урон ' +
    strength(s) +
    '</b><b>Защ. ' +
    guard(s) +
    '</b><b>' +
    icon('shell') +
    ' ' +
    s.coins +
    '</b></div>'
  const groups =
    '<div class="pockets">' +
    filters.map((name, i) => btn(name, () => change({ filter: i }), i === filter ? 'sun' : '')).join('') +
    '</div>'
  const cells = items
    .map((k) =>
      btn(
        sprite(k) + (count(s, k) > 1 ? '<b>' + count(s, k) + '</b>' : '') + (worn(s, k) ? '<em>✓</em>' : ''),
        () => change({ filter, id: id === k ? null : k }, true),
        'stack ' + rarity(k) + (k === id ? ' chosen' : ''),
        labels[k] + ' × ' + (count(s, k) || 1),
      ),
    )
    .join('')
  let panel = ''
  if (id) {
    let action = '',
      detail = info(s, id)
    const use = () => {
      if (!useItem(s, id)) return
      sound('loot')
      g.save()
      change({ filter, id }, true)
    }
    if (isCharm(id)) {
      const blocked = !worn(s, id) && s.charms?.length === 2
      if (blocked) detail += ' Сними один из двух артефактов.'
      action = btn(worn(s, id) ? 'Снять' : 'Надеть', blocked ? null : use, 'sun')
    } else if (weapons.includes(id) || armor.includes(id)) {
      const delta = weapons.includes(id)
        ? strength({ ...s, hand: id }) - strength(s)
        : guard({ ...s, wear: id }) - guard(s)
      if (delta)
        detail =
          (delta > 0 ? '+' : '') + delta + (weapons.includes(id) ? ' к урону. ' : ' к защите. ') + detail
      action = btn(worn(s, id) ? 'Надето' : 'Надеть', worn(s, id) ? null : use, 'sun')
    } else if (food.includes(id)) action = btn('Съесть', s.hp < hp(s) ? use : null, 'sun')
    else if (buildings.includes(id))
      action = btn('Поставить', s.zone === 'home' ? () => startBuild(id) : null, 'sun')
    else if (category(id) === 1) detail += ' Используется автоматически.'
    else if (!relics.includes(id) && id !== 'shard') action = btn('Крафт', crafting)
    panel =
      '<div class="inspection"><div><strong>' +
      labels[id] +
      '</strong><small>' +
      detail +
      '</small></div>' +
      action +
      '</div>'
  }
  const hint =
    filter === 2
      ? 'Два слота справа. Создай артефакты в печи или найди у хранителей.'
      : 'Пока пусто. Нажми на задание, чтобы найти первые материалы.'
  const spare = Math.max(0, Math.ceil(Math.max(5, items.length) / 5) * 5 - items.length)
  return (
    header +
    groups +
    '<div class="itemGrid">' +
    cells +
    '<i class="emptyCell"></i>'.repeat(spare) +
    '</div>' +
    panel +
    (!items.length ? '<small>' + hint + '</small>' : '') +
    '<div class="packFoot"><span>' +
    ['Ракушечная кирка', 'Медная кирка', 'Сумеречная кирка'][pick(s)] +
    '</span><span>Артефакты ' +
    (s.charms?.length || 0) +
    '/2</span></div>'
  )
}
export function dressPreview(s) {
  const canvas = document.querySelector('#layer .mannequin canvas')
  if (!canvas) return
  previewHero(canvas, s.hero || { skin: 0, role: 'singer' }, 0.4, s.hat, blue(s), s.wear, s.hand)
}
