import { mailCount, isHike, constrain } from './hikes.js'
import { validPaws } from './paws.js'
import { activePet, ownsPet } from './pets.js'
import { award, count } from './rules.js'

// A missing companion is an ordinary save from before Pip met Bead.
export const hearts = (s) => (s.bead ? 1 + Number(s.bead.fed) + Number(s.bead.song) + Number(s.bead.nest) : 0)
export const outfits = [
  ['plain', 'Без шапки', 'Тот самый шарф', () => true],
  ['shroud', 'Плащ Квинта', 'Обменяй 5 осколков на Небесной башне', (s) => s.gates.includes('shroud')],
  ['goggles', 'Неоновые очки', 'В бутике «Сакура» в Квакокио', (s) => s.gates.includes('goggles')],
  ['cone', 'Шишка', (s) => 'Раунды с Шуршиком · ' + (s.paws?.rounds || 0) + '/3', (s) => s.paws?.rounds >= 3],
  ['ribbon', 'Бант', (s) => 'Победы над Шуршиком · ' + (s.paws?.wins || 0) + '/5', (s) => s.paws?.wins >= 5],
  ['mailCap', 'Почтовая кепка', (s) => 'Почта Ули · ' + mailCount(s) + '/2', (s) => mailCount(s) === 2],
  ['daisy', 'Ромашка', 'Подружись с Бусинкой', (s) => !!s.bead],
  ['berry', 'Земляничка', 'Поделись ягодой', (s) => s.bead?.fed],
  ['straw', 'Панамка', 'Поймай первую рыбку', (s) => Object.keys(s.catchbook || {}).length > 0],
  ['wizard', 'Звездочёт', 'Пройди мельницу', (s) => s.kills > 0],
  ['captain', 'Фуражка', 'Заслужи 45 ★ в гильдии', (s) => s.guild?.rep >= 45],
  ['beret', 'Кувшиновый берет', 'Поищи повозку Сливы', (s) => s.gates.includes('beret')],
  ['dusk', 'Ночная диадема', 'Поищи повозку Звездочёта', (s) => s.gates.includes('dusk')],
  ['partyHat', 'Праздничный колпак', 'Попади в такт 6 раз на болотце', (s) => s.gates.includes('partyHat')],
  ['comet', 'Комета', 'Редкая находка у врагов', (s) => s.gates.includes('comet')],
  ['mirror', 'Корона зеркала', 'Победи четырёх стражей', (s) => s.depths?.wins > 0],
  ['blaze', 'Пламенный венец', 'Пройди шторм', (s) => s.depths?.best === 3],
  ['pearl', 'Жемчужная корона', 'Помоги Крошке на пляже', (s) => s.gates.includes('crown')],
  ['wreath', 'Венок дружбы', 'Собери четыре сердечка', (s) => hearts(s) === 4],
]
export function canWear(s, id) {
  return outfits.some(([key, , , open]) => key === id && open(s))
}
export function validCompanion(s) {
  if (!validPaws(s.paws)) return false
  if (
    s.bead !== undefined &&
    (!s.bead || !['follow', 'fed', 'song', 'nest'].every((k) => typeof s.bead[k] === 'boolean'))
  )
    return false
  if (
    s.pet !== undefined &&
    (typeof s.pet !== 'string' || s.pet === 'bead' || s.bead?.follow || !ownsPet(s, s.pet))
  )
    return false
  return s.hat === undefined || canWear(s, s.hat)
}
export function bond(s, action) {
  const b = s.bead
  if (action === 'invite') {
    if (b || !['festival', 'home'].includes(s.zone)) return false
    delete s.pet
    s.bead = { follow: true, fed: false, song: false, nest: false }
    if (!s.hat) s.hat = 'daisy'
  } else if (!b) return false
  else if (action === 'follow') {
    delete s.pet
    b.follow = !b.follow
    return true
  } else if (action === 'snack' && !b.fed && count(s, 'berry') >= 1) {
    s.items.berry--
    b.fed = true
  } else if (action === 'song' && !b.song) {
    b.song = true
  } else if (
    action === 'nest' &&
    !b.nest &&
    s.zone === 'home' &&
    s.built.kiln &&
    count(s, 'reed') >= 2 &&
    count(s, 'stone') >= 1
  ) {
    s.items.reed -= 2
    s.items.stone--
    b.nest = true
  } else return false
  if (hearts(s) === 4) award(s, 25)
  return true
}
// A short repeat-after-me tune. A miss restarts only the current phrase.
export function newSong(rand = Math.random) {
  const notes = [Math.floor(rand() * 3)]
  while (notes.length < 5) notes.push((notes.at(-1) + 1 + Math.floor(rand() * 2)) % 3)
  return { notes, length: 3, index: 0 }
}
export function sing(song, note) {
  if (song.index === 5) return 'done'
  if (song.notes[song.index] !== note) {
    song.index = 0
    return 'miss'
  }
  song.index++
  if (song.index < song.length) return 'again'
  if (song.length === 5) return 'won'
  song.index = 0
  song.length++
  return 'next'
}
export function positionBuddy(game) {
  const { s, p } = game
  const id = activePet(s)
  if (!id) return null
  return { id, x: p.x - 1.22, y: p.y + 0.5, dir: 1, step: 0, moving: false, joy: 0 }
}
export function follow(game, dt) {
  const b = game.buddy,
    p = game.p
  if (!b) return
  b.joy = Math.max(0, b.joy - dt)
  const dx = p.x - b.x,
    dy = p.y - b.y,
    d = Math.hypot(dx, dy)
  if (Math.abs(dx) > 0.15) b.dir = dx < 0 ? -1 : 1
  b.moving = d > 1.3
  if (b.moving) {
    const shift = Math.min(dt * 7.4, d - 1.25)
    b.x += (dx * shift) / d
    b.y += (dy * shift) / d
    b.step += dt * 12
  }
  if (d < 1) {
    b.x += (p.x < 12 ? 1 : -1) * dt * 2.7
    b.y += dt * 1.6
  }
  if (isHike(game.s)) Object.assign(b, constrain(game.s, b))
}
