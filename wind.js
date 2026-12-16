import { at } from './walkmaps.js'

export const kiteChoices = [
  {
    key: 'supper',
    title: 'Пора домой',
    tint: '#ffa982',
    note: 'Я привязал к хвосту змея маленькую ложку. Теперь, когда бабушка зовёт к столу, даже в облаках пахнет пирогом.',
  },
  {
    key: 'brave',
    title: 'Я рядом',
    tint: '#66f7eb',
    note: 'Мы с Клёпой сделали из листика свисток. Если кому-то внизу страшно, ветер тихонько отвечает ему с неба.',
  },
]
export const kite = (s) => kiteChoices.find((k) => s.gates?.includes('kite:' + k.key))
export function windObjects(s, add) {
  const id = s.zone
  if (['festival', 'home'].includes(id)) add('balloon', 17.2, 0.25, 'Долина ветра')
  if (id === 'honey') add('ridge', 24, 17.7, 'Долина ветра')
  if (id !== 'windvale') return
  add('balloon', 6.25, 20.15, s.shoreFrom === 'festival' ? 'На праздник' : 'На причал')
  add('klepa', 10.1, 16.25, 'Клёпа')
  add('ridge', 81.3, 21.5, 'В Медовку')
  if (!s.gates.includes('spool')) add('spool', 10, 34.8, 'Катушка')
  add('launch', 72, 14.05, kite(s) ? 'Воздушный змей' : 'Вишня')
  add('berry', 63, 4.6)
  add('reed', 43.8, 36.4)
}
// Return by the matching landmark, including the first trip across the ridge.
export function windArrival(zone, previous) {
  if (zone === 'chimes') return at(461, 1250)
  if (zone === 'honey' && previous === 'chimes') return { x: 16.5, y: 17.65 }
  if (zone === 'windvale') return previous === 'honey' ? at(1554, 406) : at(194, 382)
  if (previous === 'windvale') {
    if (zone === 'honey') return { x: 21, y: 18 }
    if (['home', 'festival'].includes(zone)) return { x: 17.2, y: 2.55 }
  }
}
export function windGoal(s, target) {
  if (!s.gates.includes('kite:met')) return target('Клёпа у мельницы', 'klepa')
  if (!s.gates.includes('spool')) return target('Катушка в подсолнухах', 'spool')
  if (!kite(s)) return target('Запусти змея у вишни', 'launch')
  return target('Через арку в Медовку', 'ridge')
}
export function flyKite(g, id) {
  const { s } = g
  if (
    s.zone !== 'windvale' ||
    !s.gates.includes('spool') ||
    !s.gates.includes('kite:met') ||
    kite(s) ||
    !kiteChoices.some((k) => k.key === id)
  )
    return false
  s.gates.push('kite:' + id)
  const post = g.objs.find((o) => o.type === 'launch')
  post.name = 'Воздушный змей'
  g.fx('heart', post, 1.3)
  g.ui.sound('loot')
  g.save()
  return true
}
export function windAction(g, key) {
  const { s, ui } = g
  if (key === 'balloon') {
    g.go(s.zone === 'windvale' ? s.shoreFrom : 'windvale')
    return true
  }
  if (key === 'ridge') {
    g.go(s.zone === 'honey' ? 'windvale' : 'honey')
    return true
  }
  if (s.zone !== 'windvale') return false
  const met = s.gates.includes('kite:met'),
    spool = s.gates.includes('spool')
  if (key === 'klepa') {
    if (!met) s.gates.push('kite:met')
    ui.dialog([
      [
        'Клёпа',
        kite(s)
          ? 'Видишь, как он машет хвостом? Он вчера научился писать в небе букву «К»!'
          : spool
            ? 'Ты нашёл мою катушку! Под большой вишней у восточной арки спит бумажный змей. Привяжи ему хвост.'
            : 'Я сшила змея из двух писем, а ветер унёс мою катушку. Глянь за маленьким мостиком в подсолнухах на юге.',
      ],
      ...(!met
        ? [
            [
              'Клёпа',
              'Когда найдёшь, неси прямо к вишне за облачным мостом. Нам нужно придумать, что он скажет тем, кто внизу.',
            ],
          ]
        : []),
    ])
  } else if (key === 'spool') {
    if (!spool) {
      s.gates.push('spool')
      g.objs = g.objs.filter((o) => o.type !== 'spool')
      g.fx('spark', g.p)
      ui.sound('lily1')
      ui.toast(met ? 'К вишне на востоке!' : 'На катушке написано «Клёпа»')
    }
  } else if (key === 'launch') {
    if (!met || !spool) ui.toast(met ? 'Нужна катушка из подсолнухов' : 'Спроси Клёпу у мельницы')
    else if (kite(s)) ui.dialog([['Пип', kite(s).note]])
    else ui.launch()
  } else return false
  g.save()
  return true
}
