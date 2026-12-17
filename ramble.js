import { at } from './walkmaps.js'
import { award } from './rules.js'

export const fishSpots = [
  [459, 324],
  [734, 765],
  [1218, 463],
]
export const bubbles = ['koiFirst', 'koiSecond', 'koiThird']
export const freed = (s) => bubbles.filter((k) => s.gates.includes(k)).length
export const isRamble = (id) => id === 'spring' || id === 'owl'
export const rambleStart = (id) => (id === 'spring' ? at(151, 496) : id === 'owl' ? at(492, 1320) : null)
export function rambleObjects(s, add) {
  function place(k, x, y, name) {
    const p = at(x, y)
    add(k, p.x, p.y, name)
  }
  if (s.zone === 'spring') {
    place('toWoods', 51, 499, 'В лес')
    place('lotusKeeper', 223, 528, 'Кувша')
    fishSpots.forEach(([x, y], i) => {
      const k = bubbles[i]
      if (!s.gates.includes(k)) place(k, x, y, ['Искра', 'Плюшка', 'Хвостик-комета'][i])
    })
  }
  if (s.zone === 'owl') {
    place('toWoods', 491, 1453, 'В лес')
    place('ugu', 521, 1217, 'Угу')
    place('starLens', 625, 207, 'Телескоп')
  }
}
export function rambleGoal(s, target) {
  if (s.zone === 'spring' && !s.gates.includes('lotusGift')) {
    if (!s.gates.includes('metKuvsha')) return target('Кувша у купели', 'lotusKeeper')
    if (freed(s) < 3)
      return target(
        'Квакни у рыбки · ' + freed(s) + '/3',
        bubbles.find((k) => !s.gates.includes(k)),
      )
    return target('За лотосом к Кувше', 'lotusKeeper')
  }
  if (s.zone === 'owl' && !s.gates.includes('moonGift')) {
    if (!s.gates.includes('metUgu')) return target('Сова на мостках', 'ugu')
    return target('Найди созвездие', 'starLens')
  }
  return target('Вернуться в лес', 'toWoods')
}
function remember(g, k) {
  if (g.s.gates.includes(k)) return false
  g.s.gates.push(k)
  g.save()
  return true
}
function souvenir(g, k) {
  const s = g.s
  if (s.gates.includes(k)) return false
  s.gates.push(k)
  award(s, 8)
  g.fx('heart', g.p, 1.4)
  g.ui.sound('loot')
  g.save()
  return true
}
export function singToKoi(g) {
  if (g.s.zone !== 'spring' || !g.s.gates.includes('metKuvsha')) return false
  const fish = g.objs.find((o) => bubbles.includes(o.type) && Math.hypot(g.p.x - o.x, g.p.y - o.y) < 2.65)
  if (!fish || !remember(g, fish.type)) return false
  g.fx('pulse', fish, 1, '#ffbacc')
  g.ui.sound('lily' + bubbles.indexOf(fish.type))
  g.ui.toast(fish.name + ' на воле!  ' + freed(g.s) + '/3')
  g.release = { id: bubbles.indexOf(fish.type), at: g.t }
  return true
}
// Each dial moves one star along its own orbit. The sky can be played again without repeating the reward.
export const aligned = (dials) => Array.isArray(dials) && dials.length === 3 && dials.every((n) => n === 0)
export function finishLens(g, dials) {
  if (!aligned(dials) || g.s.zone !== 'owl' || !g.s.gates.includes('metUgu')) return false
  const lens = g.objs.find((o) => o.type === 'starLens')
  if (!lens || Math.hypot(g.p.x - lens.x, g.p.y - lens.y) > 2) return false
  return souvenir(g, 'moonGift')
}
export function rambleAction(g, k) {
  const { s, ui } = g
  if (s.zone === 'woods' && (k === 'springGate' || k === 'owlGate')) {
    g.go(k === 'springGate' ? 'spring' : 'owl')
    return true
  }
  if (!isRamble(s.zone)) return false
  if (k === 'toWoods') g.go('woods')
  else if (s.zone === 'spring' && k === 'lotusKeeper') {
    if (remember(g, 'metKuvsha')) {
      ui.dialog([
        [
          'Кувша',
          'Я научила своих карпов пускать пузыри. А как вылезать, забыла! Квакни рядом с каждым. Только потише, а то Плюшка начнёт икать.',
        ],
        [
          'Кувша',
          'Искра у северных цветов, Плюшка на южном берегу. А Хвостик-комета поплыл к рассвету, на восток.',
        ],
      ])
    } else if (freed(s) < 3) ui.toast('Найди пузыри и нажми «Ква» рядом · ' + freed(s) + '/3')
    else if (souvenir(g, 'lotusGift'))
      ui.dialog([
        [
          'Кувша',
          'Смотри, они сложили из пузырьков твою мордочку! Забирай ночник-лотос. Он уже цветёт у тебя дома.',
        ],
      ])
    else ui.dialog([['Кувша', 'Плюшка теперь пускает только квадратные пузыри. На всякий случай.']])
  } else if (bubbles.includes(k)) {
    if (!s.gates.includes('metKuvsha')) ui.toast('Кувша у входа знает, как помочь.')
    else if (g.cd > 0) ui.toast('Набери воздуха и нажми «Ква»')
    else g.croak()
  } else if (s.zone === 'owl' && k === 'ugu') {
    if (remember(g, 'metUgu'))
      ui.dialog([
        [
          'Угу',
          'Каждую ночь я считаю звёзды. Вчера дошёл до трёх и чихнул. Теперь у Малого Головастика хвост на лбу!',
        ],
        [
          'Угу',
          'Беги по мосткам наверх. Совмести три звезды с метками в телескопе. Я подержу лестницу. И клюв.',
        ],
      ])
    else
      ui.dialog([
        [
          'Угу',
          s.gates.includes('moonGift')
            ? 'А я всё думал, кто мне по ночам машет хвостиком.'
            : 'За длинным мостом поверни налево, прямо под купол.',
        ],
      ])
  } else if (k === 'starLens') {
    if (s.gates.includes('metUgu')) ui.telescope()
    else ui.toast('Сначала спроси Угу на нижней площадке.')
  } else return false
  return true
}
