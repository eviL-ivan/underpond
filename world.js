import { rambleObjects, rambleGoal, isRamble } from './ramble.js'
import { mineObjects, mineGoal } from './chimes.js'
import { sketchObject } from './sketches.js'
import { windObjects } from './wind.js'
import { addDoors } from './rooms.js'
import { beyond, halls, abyssObjects, abyssGoal } from './abyss.js'
import { skyObjects, cityGoal } from './tokyo.js'
import { regions, isRegion, seams } from './loot.js'
import { regionObjects, regionGoal } from './biomes.js'
import { trailObjects } from './trails.js'
import { heroObjects } from './hero.js'
import { banks, district, villageObjects } from './village.js'
import { arenaObjects, tales } from './trials.js'
import { labels, rooms, bosses, metals, relics, buildings, areas } from './content.js'
import { shores, onShore, shoreGoal, shoreObjects } from './shores.js'
import { canFish, count, cost, owned, pick } from './rules.js'
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (v, l, h) => Math.max(l, Math.min(h, v))
export const roomId = (s) => s.d + '-' + s.room
export const title = (s) =>
  beyond(s)
    ? halls[s.zone][s.room]
    : {
        ...shores,
        ...Object.fromEntries(Object.entries(regions).map(([id, r]) => [id, r.title])),
        tokyo: 'Квакокио',
        meadow: district,
        arena: 'Арена отражений',
        festival: 'Праздник первого дождя',
        gate: 'Обратная сторона',
        home: 'Лягушачий причал',
        quarry: 'Каменоломня',
        dungeon: rooms[s.d][s.room],
        final: 'Сердце колокола',
      }[s.zone]
export function objects(s) {
  const a = []
  function add(type, x, y, name = labels[type], hidden = false) {
    const key = [s.zone, s.zone === 'dungeon' ? roomId(s) : '', type, x, y].join('/')
    if (!s.taken.includes(key) && (!relics.includes(type) || !s.found.includes(type)))
      a.push({ type, x, y, key, name, hidden })
  }
  heroObjects(s, add)
  skyObjects(s, add)
  abyssObjects(s, add)
  if (isRegion(s)) regionObjects(s, add)
  if (s.zone === 'home') add('minecart', 4, 1, 'Рудные тропы')
  if (s.zone === 'quarry') add('minecart', 5.3, 6.6, 'Рудные тропы')
  if (s.zone === 'meadow') villageObjects(s, add)
  if (s.zone === 'festival') add('meadow', 17.2, 8.3, 'Слобода')
  if (s.zone === 'home') {
    // Keep the new gate clear of structures placed before the hamlet existed.
    const x = [3.35, 20.9, 8.65, 15].find(
      (x) => !Object.values(s.built).some((h) => Math.abs(x - h.x - 0.5) < 2.5 && h.y < 7),
    )
    add('meadow', x ?? 3.35, 4.6, 'Слобода')
  }
  if (s.zone === 'arena') arenaObjects(s, add)
  if (onShore(s)) shoreObjects(s, add)
  if (['home', 'festival'].includes(s.zone)) add('fishing', 11, 16.3, canFish(s) ? 'Рыбалка' : 'За удочкой')
  if (s.zone === 'festival') {
    if (!s.bead?.follow) add('bead', 14.7, 12)
    add('berry', 8.4, 12.7)
    add('glade', 7.85, 15.45, shores.glade)
    add('beach', 16, 15.45, shores.beach)
    if (!s.step) add('pie', 10, 10)
    add('granny', 14, 8)
    add('dot', 8, 6)
    add('bell', 12, 5)
  } else if (s.zone === 'gate') {
    add('pad', 9, 11)
    add('door', 14, 9)
    add('tad', 16, 8)
  } else if (s.zone === 'home') {
    if (s.bead?.nest) add('nest', -1.5, 16.5)
    if (!s.bead?.follow) {
      if (s.built.kiln || s.bead?.nest) add('bead', s.bead?.nest ? 0.6 : 8.5, 16.6)
      else add('bead', 14.7, 10)
    }
    add('glade', 3.3, 10, shores.glade)
    add('beach', 21, 10.3, shores.beach)
    add(s.items.boat ? 'boat' : 'yard', 15, 16.9)
    add('quarry', 6, 7)
    add('bridge', 12, 5, 'Подземелья')
    add('tad', 6, 11)
    add('granny', 18, 9, 'Труба бабушки')
    if (s.kills) add('smith', 18, 6)
    if (s.kills > 1) add('moss', 17, 12)
    if (s.kills === 3) add('finish', 13, 15, s.end >= 0 ? 'Арена отражений' : labels.finish)
    add('reed', 9, 14)
    add('reed', 12, 14)
    add('stone', 15, 14)
    add('berry', 7, 15)
    add('berry', 17, 16)
    for (let id of buildings)
      if (s.built[id]) {
        let { x, y } = s.built[id]
        add(id, x + 0.5, y + (id === 'kiln' ? 0.5 : 0))
      }
  } else if (s.zone === 'quarry') {
    add('back', 12, 16.7)
    add('copper', 9, 9)
    add('copper', 15, 8)
    add('stone', 13, 5)
    add('reed', 5, 11)
    add('reed', 18, 12)
    add('berry', 7, 6)
    add('copper', 19, 6, 'Тайная жила', true)
  } else if (s.zone === 'dungeon') {
    const d = s.d,
      r = s.room
    add('back', 12, 16.7)
    if (r < 4) add('exit', 12, 5, rooms[d][r + 1])
    if (!r) {
      add(metals[d], 8, 10)
      add(metals[d], 16, 8)
      add(relics[d], 12, 7, labels[relics[d]], d === 2)
      if (!d) add('valve', 14, 6)
      if (d === 2) add('clue', 11, 7, 'Светящиеся цветы')
    }
    if (r === 1) {
      add(metals[d], 7, 7)
      add(metals[d], 16, 11)
      add(metals[d], 10, 10, 'Тайная жила', true)
      add('berry', 17, 5)
    }
    if (r === 3) {
      add('pad', 8, 10, d === 1 ? 'Каталог' : 'Плита')
      if (d === 2) add('pad', 16, 10, 'Плита')
      if (d === 1) add('clue', 16, 7, 'Тайник', !s.gates.includes('book'))
    }
    if (r === 4 && d === 0) add('postBoss', 9, 8, 'Столб')
    if (r === 4 && d === 1)
      for (let k = 0; k < 3; k++) add('book', 7 + 5 * k, 8, ['Луна', 'Лист', 'Звезда'][k])
  }
  if (s.zone === 'home' || s.zone === 'festival') {
    for (const bank of banks.slice(0, s.village?.land || 0))
      bank.goods.forEach((id, i) => add(id, bank.x, i ? 14.2 : 5.2, labels[id] + ' · ' + bank.name))
  }
  addDoors(s, add)
  windObjects(s, add)
  mineObjects(s, add)
  sketchObject(s, add)
  rambleObjects(s, add)
  trailObjects(s, add)
  return a
}
export function lockExit(g) {
  const s = g.s
  if (g.enemies.length) return 'Победи врагов'
  if (s.room === 0 && !s.d && !s.gates.includes('plug')) return 'Вытащи пробку у выхода'
  if (s.room === 3 && !s.gates.includes(roomId(s)))
    return [
      'Оставь эхо на плите',
      'Позови у каталога и открой тайник',
      'Оставь эхо на одной плите и встань на другую',
    ][s.d]
  return ''
}
export function objective(g) {
  const s = g.s,
    a = g.objs.filter((o) => !o.hidden)
  const target = (txt, t) => [txt, a.find((o) => o.type === t)]
  if (g.inside?.id === 'cottage') {
    const guest = a.find((o) => o.type === 'guest')
    return guest ? ['Чай · ' + guest.name, guest] : ['Обустроить домик', 'decorate']
  }
  if (g.inside)
    return g.inside.served ? target('Выйти на улицу', 'leave') : target('Подойти · ' + g.inside.host, 'host')
  if (s.zone === 'meadow')
    return target(
      (s.village.till ? 'Касса · ' + s.village.till : 'День ' + s.village.day) +
        ' · ' +
        s.village.gold +
        ' зол. · Слобода',
      'board',
    )
  if (beyond(s)) return abyssGoal(g, target)
  if (s.zone === 'tokyo') return cityGoal(s, target)
  if (isRegion(s)) return regionGoal(s, a, target)
  if (s.zone === 'arena') return [g.bossHint, g.boss]
  if (isRamble(s.zone)) return rambleGoal(s, target)
  if (onShore(s)) return mineGoal(g, target) || shoreGoal(s, target)
  if (s.zone === 'festival')
    return [
      target('Забери два пирога', 'pie'),
      target('Отнеси пироги бабушке', 'granny'),
      target('У колокола нажми «Ква»', 'bell'),
    ][s.step]
  if (s.zone === 'gate')
    return s.gates.includes('rescue')
      ? target('Поговори с Хвостиком', 'tad')
      : g.echo && dist(g.echo, a[0]) < 1.6
        ? target('Пройди через калитку!', 'door')
        : target('Встань на плиту и квакай', 'pad')
  if (s.zone === 'quarry')
    return a.find((o) => o.type === 'copper')
      ? target('Добудь медь', 'copper')
      : target('Вернись к печи', 'back')
  if (s.zone === 'home') {
    if (s.end >= 0 && !s.pin)
      return target(s.depths?.wins ? 'Новый круг отражений' : tales[s.end][0], 'finish')
    if (!owned(s, 'kiln')) {
      if (count(s, 'reed') < 4)
        return a.some((o) => o.type === 'reed')
          ? target('Собери камыш  ' + count(s, 'reed') + '/4', 'reed')
          : target('За камышом в каменоломню', 'quarry')
      if (count(s, 'stone') < 2)
        return a.some((o) => o.type === 'stone')
          ? target('Добудь 2 камня', 'stone')
          : target('За камнем в каменоломню', 'quarry')
      return ['Создай печь в рюкзаке', 'craft']
    }
    if (!s.built.kiln) return ['Установи печь', 'craft']
    if (!s.hand && !count(s, 'cBar') && count(s, 'copper') < 2)
      return target('Отправляйся за медью', 'quarry')
    if (!s.hand) return target(count(s, 'cBar') ? 'Создай жезл пузырей' : 'Выплавь медный слиток', 'kiln')
    if (s.pin) {
      if (s.pin === 'soup' && !Object.keys(cost(s, 'soup')).some((k) => count(s, k)))
        return target('Поймай рыбу для ухи', 'fishing')
      let missing = Object.entries(cost(s, s.pin)).find(([id, n]) => count(s, id) < n)
      if (!missing) return target('Сделай • ' + labels[s.pin], 'kiln')
      let k = missing[0]
      if (seams[k]) return target(labels[k] + ' · ' + regions[seams[k][2]].short, 'minecart')
      return target(
        'Найди • ' + labels[k],
        a.find((o) => o.type === k)
          ? k
          : k.endsWith('Bar')
            ? 'kiln'
            : ['copper', 'stone', 'reed'].includes(k)
              ? 'quarry'
              : 'bridge',
      )
    }
    return s.kills === 3 ? target('Реши судьбу братьев', 'finish') : target(areas[s.kills], 'bridge')
  }
  if (s.zone === 'dungeon') {
    if (s.room === 4) return [g.bossHint || bosses[s.d], g.boss]
    if (g.enemies.length) return ['Победи врагов • ' + g.enemies.length, g.enemies[0]]
    if (!s.room && a.some((o) => relics.includes(o.type)))
      return target('Найди • ' + labels[relics[s.d]], relics[s.d])
    if (!s.room && s.d === 2 && !s.found.includes('note')) return target('Квакни у цветов', 'clue')
    if (s.room === 3 && lockExit(g)) {
      if (s.d === 1 && s.gates.includes('book')) return target('Открой тайник', 'clue')
      let plates = a.filter((o) => o.type === 'pad')
      return [lockExit(g), plates.find((p) => !g.echo || dist(p, g.echo) > 1.6)]
    }
    return target(lockExit(g) || 'Перейди дальше', lockExit(g) ? 'valve' : 'exit')
  }
  return ['Ударь в колокол']
}
