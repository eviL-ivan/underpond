// Both trails use the same path coordinates. u measures distance from the
// entrance. The second coordinate is a signed offset from the curving spine.
export const hikes = {
  fern: {
    name: 'Папоротниковая тропа',
    from: 'woods',
    to: 'honey',
    ground: 'woods',
    item: 'Письмо',
    goal: 'Собери письма',
    stops: [
      [19, -3.7],
      [51, 4],
      [84, -3.5],
    ],
    length: 108,
  },
  stream: {
    name: 'Серебряный ручей',
    from: 'reeds',
    to: 'beach',
    ground: 'reeds',
    item: 'Бутылочка',
    goal: 'Вылови почту',
    stops: [
      [21, 3.8],
      [46, -4.2],
      [78, 3.5],
    ],
    length: 98,
  },
}
export const isHike = (s) => Object.hasOwn(hikes, s.zone)
export const hikeFrom = (s) => (s.zone === 'woods' ? 'fern' : s.zone === 'reeds' ? 'stream' : null)
export const extent = (s) => (s.zone === 'stream' ? [-182, -2480, 940, 3020] : [-48, -244, 3264, 968])
export const progress = (s, o) => (s.zone === 'stream' ? 10 - o.y : o.x - 12)
export const centre = (s, u) =>
  s.zone === 'stream'
    ? 3 * Math.sin(u * 0.163) + 1.2 * Math.sin(u * 0.31)
    : 4 * Math.sin(u * 0.12) - 1.2 * Math.sin(u * 0.24)
export function radius(s, u) {
  let size = 2.7 + 0.48 * Math.sin(0.31 * u)
  for (const [stop] of hikes[s.zone].stops) size += 3.1 * Math.exp(-(((u - stop) / 5.8) ** 2))
  if (u > hikes[s.zone].length - 14) size += 2.6 * Math.min(1, (u + 14 - hikes[s.zone].length) / 5)
  return size
}
export function point(s, u, offset = 0) {
  const v = centre(s, u) + offset
  return s.zone === 'stream' ? { x: 12 + v, y: 10 - u } : { x: 12 + u, y: 10 + v }
}
export function constrain(s, pos) {
  const u = Math.max(0, Math.min(progress(s, pos), hikes[s.zone].length))
  const mid = point(s, u),
    r = radius(s, u)
  const offset = s.zone === 'stream' ? pos.x - mid.x : pos.y - mid.y
  return point(s, u, Math.min(r, Math.max(-r, offset)))
}
// Follow the next bend rather than getting stuck aiming straight at a distant marker.
export function ahead(s, p, goal) {
  const u = progress(s, p),
    delta = progress(s, goal) - u
  return Math.abs(delta) < 3 ? goal : point(s, u + Math.sign(delta) * 2.5)
}
const key = (id, i) => 'postcard:' + id + ':' + i
const left = (s, id) => [0, 1, 2].filter((i) => !s.gates.includes(key(id, i)))
export const delivered = (s, id) => s.gates.includes('mail:' + id)
export const mailCount = (s) => Object.keys(hikes).filter((id) => delivered(s, id)).length
export function camp(s) {
  const id = s.zone,
    i = left(s, id)[0]
  if (i === 0 || delivered(s, id)) return point(s, 5)
  return point(s, hikes[id].stops[(i ?? 3) - 1][0])
}
export function hikeObjects(s, add, names) {
  const id = s.zone,
    r = hikes[id]
  function place(type, u, v, label) {
    const p = point(s, u, v)
    add(type, p.x, p.y, label)
  }
  place('trailWest', 1, 0, names[r.from])
  place('trailEast', r.length - 1, 0, names[r.to])
  place('snail', r.length - 8, s.zone === 'stream' ? -2.6 : -1.6, 'Улиточная почта')
  for (const i of left(s, id)) place('letter' + i, ...r.stops[i], r.item)
  for (const [i, [u, v]] of r.stops.entries()) place(i === 1 ? 'reed' : 'berry', u, -v * 0.8)
  if (!s.gates.includes('cache:' + id)) place('cache', r.length - 9, 3.5, 'Тайник')
}
export function hikeGoal(s, target) {
  const id = s.zone,
    r = hikes[id],
    todo = left(s, id)
  if (todo.length) return target(r.goal + ' · ' + (3 - todo.length) + '/3', 'letter' + todo[0])
  if (!delivered(s, id)) return target('Доставь почту', 'snail')
  return target(id === 'stream' ? 'К морю' : 'В Медовку', 'trailEast')
}
export function hikeAction(g, k, award) {
  const { s, ui } = g,
    id = s.zone
  if (/^letter[012]$/.test(k)) {
    const i = Number(k.at(-1)),
      flag = key(id, i)
    if (s.gates.includes(flag)) return true
    s.gates.push(flag)
    ui.sound('lily' + i)
    g.fx('spark', g.p)
    g.ping('Почта · ' + (3 - left(s, id).length) + '/3', { x: g.p.x, y: g.p.y - 1.1 })
  } else if (k === 'snail') {
    if (left(s, id).length)
      ui.dialog([
        [
          'Почтальонка Уля',
          id === 'stream'
            ? 'Ищи бутылочки там, где ручей разливается. Их три!'
            : 'Ветер разнёс мою почту! Обыщи три полянки на тропе.',
        ],
      ])
    else if (delivered(s, id))
      ui.dialog([['Почтальонка Уля', 'Тс-с! Слышишь шёпот в раковине? Это наши письма читают за ужином.']])
    else {
      s.gates.push('mail:' + id)
      s.coins += 12
      award(s, 15)
      ui.sound('loot')
      ui.dialog([
        [
          'Почтальонка Уля',
          id === 'stream'
            ? 'Бутылочки приплыли со дна! Кто-то написал на каждой «С днём рождения» и нарисовал два одинаковых шарфа.'
            : 'Три конверта, а письмо одно. Посмотри на просвет. «Отражения тоже ждут писем». От кого же это?..',
        ],
        [
          'Почтальонка Уля',
          'За доставку 12 ракушек. ' +
            (mailCount(s) === 2
              ? 'Ты прошёл оба пути! В гардеробе тебя ждёт почтовая кепка.'
              : 'Найди мою вторую станцию ' +
                (id === 'stream' ? 'на Папоротниковой тропе в лесу.' : 'у Серебряного ручья в Тростинках.')),
        ],
      ])
    }
  } else return false
  return true
}
