import { hp } from './rules.js'
import { doneKey } from './trails.js'
export const pets = {
  bead: {
    name: 'Бусинка',
    kind: 'Аксолотль',
    hint: 'Подружись на празднике или у причала',
    skill: 'Лечит на 3 каждые 8 с. С четырьмя сердечками лечит на 5.',
    cooldown: 8,
    color: '#ff98a8',
  },
  duck: {
    name: 'Плюш',
    kind: 'Утёнок',
    hint: 'Собери утят для Тины в Тростинках',
    skill: 'Пускает пузырь на 3 урона каждые 3 с.',
    key: doneKey('reeds'),
    cooldown: 3,
    color: '#66e8ff',
    damage: 3,
    range: 7,
  },
  bee: {
    name: 'Жужа',
    kind: 'Шмель',
    hint: 'Принеси янтарь Ирису в Медовке',
    skill: 'Жалит вблизи на 2 урона каждые 1,4 с.',
    key: doneKey('honey'),
    cooldown: 1.4,
    color: '#ffca41',
    damage: 2,
    range: 3.6,
  },
  moth: {
    name: 'Соня',
    kind: 'Лунный мотылёк',
    hint: 'Разбуди все огоньки в Фонарном лесу',
    skill: 'Отражает один удар каждые 12 с.',
    key: doneKey('woods'),
    cooldown: 12,
    color: '#cab6ff',
    rare: true,
  },
  dragon: {
    name: 'Искрик',
    kind: 'Дракончик',
    hint: 'Загляни в Лунный сад или найди яйцо в бою',
    skill: 'Посылает звезду на 6 урона каждые 4 с.',
    key: 'starEgg',
    cooldown: 4,
    color: '#ff99d9',
    rare: true,
    damage: 6,
    range: 8,
  },
}
export const activePet = (s) => (s.bead?.follow ? 'bead' : s.pet)
export const ownsPet = (s, id) =>
  id === 'bead' ? !!s.bead : Object.hasOwn(pets, id) && s.gates.includes(pets[id].key)
export function choosePet(s, id) {
  if (id !== null && !ownsPet(s, id)) return false
  if (s.bead) s.bead.follow = id === 'bead'
  if (id && id !== 'bead') s.pet = id
  else delete s.pet
  return true
}
export function findEgg(s, boss, rand = Math.random) {
  if (s.gates.includes('starEgg') || rand() >= (boss ? 0.08 : 0.008)) return false
  s.gates.push('starEgg')
  return true
}
function power(g, id) {
  g.petWait = pets[id].cooldown
  g.buddy.joy = 0.78
  g.fx('pulse', g.buddy, 0.44, pets[id].color)
}
export function protect(g) {
  if (g.buddy?.id !== 'moth' || g.petWait > 0) return false
  power(g, 'moth')
  g.immune = 0.85
  g.sticky = 0
  g.ping('Щит Сони', g.p, '#edd3ff')
  g.ui.sound('chirp')
  return true
}
export function helpInBattle(g) {
  const { buddy: b, p, s } = g
  if (!b || g.petWait > 0 || !g.enemies.length) return
  const spec = pets[b.id]
  if (b.id === 'bead') {
    const amount = Math.min(hp(s) - s.hp, s.bead.fed && s.bead.song && s.bead.nest ? 5 : 3)
    if (amount <= 0) return
    power(g, b.id)
    s.hp += amount
    g.fx('heart', p, 1.1)
    g.ping('+' + amount, p, '#bcff8f')
    g.save()
  } else if (spec.damage) {
    const d = (e) => Math.hypot(p.x - e.x, p.y - e.y)
    const target = g.enemies
      .filter((e) => (!e.boss || e.open > 0) && e.hp > 0 && d(e) <= spec.range)
      .sort((a, b) => d(a) - d(b))[0]
    if (!target) return
    power(g, b.id)
    g.fx('bolt', b, 0.27, spec.color)
    Object.assign(g.effects.at(-1), { tx: target.x, ty: target.y })
    g.hit(target, spec.damage)
  }
}
