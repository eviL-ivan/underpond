import { itemArt, stamp } from './treasures.js'
import { charms } from './loot.js'

export const landmarks = { airport: 76, skyTower: 119, ramenBar: 78, tech: 83, boutiqueSky: 77 }
export const shops = {
  ramenBar: {
    title: 'Лапшичная Ёси',
    name: 'Рамэн с лотосом',
    item: 'ramen',
    cost: 9,
    text: 'Восстанавливает 18 ОЗ. Можно взять две порции с собой.',
    line: 'Слышишь, как булькает бульон? В детстве башня напевала эту мелодию каждую ночь.',
  },
  tech: {
    title: 'Ток и Ква',
    name: charms.battery[0],
    item: 'battery',
    cost: 42,
    text: charms.battery[1],
    line: 'После грозы антенна принимает только кваканье. Вот вторая нота. Только не намочи её!',
  },
  boutiqueSky: {
    title: 'Бутик Сакуры',
    name: 'Неоновые очки',
    item: 'goggles',
    cost: 24,
    text: 'Примеришь сразу. Сменить можно в гардеробе.',
    line: 'Мы зашили ноту в подкладку. Встряхни рукав. Ну вот, теперь и он поёт!',
  },
}
export function skyObjects(s, add) {
  if (s.zone === 'home') add('airport', -1, 0, 'В Квакокио')
  if (s.zone !== 'tokyo') return
  add('airport', -1, 15, 'Аэропорт')
  add('ramenBar', 3, 4, 'Лапшичная')
  add('skyTower', 14, 0, 'Небесная башня')
  add('tech', 27, 7, 'Ток и Ква')
  add('boutiqueSky', 19, 17, 'Сакура')
  add('pilot', 4, 15, 'Капитан Юдзу')
}
export const missingNotes = (s) => Object.keys(shops).filter((k) => !s.gates.includes('note:' + k))
export function cityGoal(s, target) {
  if (!s.gates.includes('yuzu')) return target('Встреча с Юдзу', 'pilot')
  const left = missingNotes(s)
  if (left.length) return target('Ноты города · ' + (3 - left.length) + '/3', left[0])
  if (!s.gates.includes('broadcast')) return target('Запусти башню', 'skyTower')
  return target('Рейс на причал', 'airport')
}
export function visitCity(s, k) {
  if (s.zone !== 'tokyo') return false
  const flag =
    k === 'pilot' ? 'yuzu' : k === 'skyTower' ? 'broadcast' : Object.hasOwn(shops, k) ? 'note:' + k : null
  if (!flag || s.gates.includes(flag)) return false
  if (k === 'skyTower') {
    if (!s.gates.includes('yuzu') || missingNotes(s).length) return false
    s.coins += 16
  }
  s.gates.push(flag)
  return true
}
export function purchase(s, k) {
  if (s.zone !== 'tokyo' || !Object.hasOwn(shops, k)) return false
  const { item, cost } = shops[k]
  if (
    s.coins < cost ||
    (item === 'goggles' ? s.gates.includes(item) : (s.items[item] || 0) >= (item === 'ramen' ? 2 : 1))
  )
    return false
  if (item === 'goggles') {
    s.gates.push(item)
    s.hat = item
  } else s.items[item] = (s.items[item] || 0) + 1
  s.coins -= cost
  return true
}
export function exchange(s, item) {
  if (s.zone !== 'tokyo') return false
  if (item === 'shroud' && s.items.shard >= 5 && !s.gates.includes('shroud')) {
    s.items.shard -= 5
    s.gates.push('shroud')
    s.hat = 'shroud'
  } else if (item === 'ramen' && s.items.shard >= 1 && !(s.items.ramen >= 2)) {
    s.items.shard--
    s.items.ramen = (s.items.ramen || 0) + 1
  } else return false
  return true
}
export function cityMenu(g, k, { menu, scroll, full, walkTo, opts, sound }) {
  const s = g.s
  if (k === 'airport') {
    const back = s.zone === 'tokyo',
      to = back ? 'Лягушачий причал' : 'Квакокио'
    menu('Лягушка Эйр', () =>
      scroll(
        '<div class="skyView ' +
          (back ? 'inbound' : '') +
          '">' +
          itemArt('plane') +
          '<b>KV–07 · ' +
          to +
          '</b></div><p>' +
          (back
            ? 'Юдзу уже прогревает мотор. Все покупки полетят с нами.'
            : 'Лягушачий Токио! Над облаками видны огни башен, а у самого трапа пахнет лапшой.') +
          '</p><small>Билет туда и обратно бесплатный.</small>' +
          full(
            'Лететь · ' + to,
            () => {
              menu(
                'Рейс KV–07',
                () =>
                  scroll(
                    '<div class="skyView ' +
                      (back ? 'inbound' : '') +
                      '"><div class="air">' +
                      itemArt('plane') +
                      '</div><b>' +
                      to +
                      '</b></div><div class="runway"><i></i></div>' +
                      full('Сразу к посадке', land),
                  ),
                { fixed: true },
              )
              const strip = document.querySelector('.runway')
              const timer = setTimeout(land, opts.calm ? 550 : 3300)
              function land() {
                clearTimeout(timer)
                if (strip.isConnected) g.fly()
              }
            },
            true,
          ),
      ),
    )
    return
  }
  const changed = visitCity(s, k)
  if (changed) {
    g.save()
    sound(k === 'skyTower' ? 'loot' : 'lily1')
  }
  const left = missingNotes(s),
    done = s.gates.includes('broadcast')
  const next = () => {
    const id = cityGoal(s, (_, id) => id)
    return full('К следующей точке · ' + g.exterior.find((o) => o.type === id).name, () => walkTo(id))
  }
  if (k === 'pilot' || k === 'skyTower') {
    const redeem = (item) => () => {
      if (!exchange(s, item)) return
      g.save()
      sound('loot')
      cityMenu(g, k, { menu, scroll, full, walkTo, opts, sound })
    }
    menu(
      k === 'pilot' ? 'Капитан Юдзу' : 'Небесная башня',
      () =>
        scroll(
          '<div class="skyView">' +
            (k === 'skyTower' ? '<canvas class="panorama" width="630" height="235"></canvas>' : '') +
            itemArt(k === 'pilot' ? 'plane' : 'skyTower') +
            '<b>Ночное радио · ' +
            (3 - left.length) +
            '/3</b></div><p>' +
            (done
              ? (changed ? 'В небе вспыхнули сотни окон. Из каждого раздалось «ква»! +16 ракушек. ' : '') +
                'На частоте 7,7 снова слышен хор города. Даже на причале его ловят ложкой в кастрюле.'
              : 'Башня замолчала в грозу. Собери три ноты в магазинах и верни их на антенну. Покупать ничего не нужно.') +
            '</p>' +
            (k === 'skyTower' && s.gates.includes('king')
              ? '<small>Осколки голоса · ' +
                (s.items.shard || 0) +
                '/9</small>' +
                (s.gates.includes('shroud')
                  ? '<p>✓ Плащ Квинта в гардеробе</p>'
                  : full('Плащ Квинта · 5 осколков', s.items.shard >= 5 ? redeem('shroud') : null, true)) +
                full(
                  'Рамэн · 1 осколок',
                  s.items.shard >= 1 && !(s.items.ramen >= 2) ? redeem('ramen') : null,
                )
              : '') +
            next(),
        ),
      k === 'pilot' ? { story: 'angler' } : {},
    )
    if (k === 'skyTower') document.querySelector('.panorama').getContext('2d').drawImage(towers(), 0, 0)
    return
  }
  const shop = shops[k]
  if (!shop) return
  const { item, cost, title, name, line, text } = shop
  const owned = item === 'goggles' ? s.gates.includes(item) : s.items[item] >= (item === 'ramen' ? 2 : 1)
  menu(title, () =>
    scroll(
      '<small>♫ Ноты города · ' +
        (3 - left.length) +
        '/3 · ' +
        s.coins +
        ' ракушек</small><p>' +
        line +
        '</p><h3 class="recipeIcon">' +
        itemArt(item) +
        name +
        '</h3><p>' +
        text +
        '</p>' +
        full(
          owned ? (item === 'ramen' ? 'Уже две порции' : 'Куплено') : 'Купить · ' + cost + ' ракушек',
          owned || s.coins < cost
            ? null
            : () => {
                if (!purchase(s, k)) return
                sound('loot')
                g.save()
                cityMenu(g, k, { menu, scroll, full, walkTo, opts, sound })
              },
          true,
        ) +
        next(),
    ),
  )
}
export function drawSky(c, k, t, s) {
  const w = landmarks[k]
  if (!w) return false
  c.save()
  const hue = k === 'tech' ? '#65faff' : k === 'airport' ? '#ffcd56' : '#ff75cf'
  c.fillStyle = hue + '55'
  c.beginPath()
  c.ellipse(0, 0, w * 0.49, w * 0.12, 0, 0, Math.PI * 2)
  c.fill()
  if (k === 'skyTower' && s.gates.includes('broadcast')) {
    c.strokeStyle = '#ffecaeaa'
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.arc(0, -w * 0.82, 4 + ((t * 14 + 12 * j) % 36), 0, Math.PI * 2)
      c.stroke()
    }
  }
  stamp(c, k, w)
  if (k === 'airport') stamp(c, 'plane', 36, 27, -1 + Math.sin(t * 3) * 2)
  if (k === 'ramenBar')
    for (let j = 0; j < 4; j++) {
      c.fillStyle = '#ffe9cb9c'
      c.beginPath()
      c.arc(-6 + j * 4 + Math.sin(t * 4 + j) * 2, -63 - ((t * 15 + j * 7) % 21), 3, 0, Math.PI * 2)
      c.fill()
    }
  c.restore()
  return true
}

// Build a small skyline once. The observation deck and the high-rises beside
// the pedestrian district use matching silhouettes, signs and lit windows.
let skyline
function towers() {
  if (skyline) return skyline
  skyline = document.createElement('canvas')
  skyline.width = 630
  skyline.height = 235
  const c = skyline.getContext('2d')
  for (const depth of [0, 1, 2])
    for (let i = 0; i < 17; i++) {
      const h = Math.round(68 + 124 * (0.5 + 0.5 * Math.sin(i * 62.1 + depth * 18)) - depth * 25)
      const x = i * 41 - 20 + depth * 7,
        y = 235 - h,
        w = 29 + (i % 4) * 4
      const color = ['#87fefa', '#ff6dc5', '#fdbd64', '#9388ff'][(depth + i) % 4]
      c.fillStyle = ['#534893', '#322b74', '#171735'][depth]
      c.fillRect(x + 4, y - 8, w - 12, 9)
      c.fillRect(x + 10, y - 20, 2, 15)
      c.fillRect(x, y, w, h)
      c.fillStyle = '#13152ea8'
      c.fillRect(x + w - 9, y, 9, h)
      c.fillStyle = '#ff567d'
      c.fillRect(x + 10, y - 21, 2, 2)
      c.fillStyle = color
      c.fillRect(x, y, w, 2)
      c.fillRect(x + w - 9, y, 1, h)
      for (let j = 5; j < h; j += 6)
        for (let k = 3; k < w - 10; k += 6) {
          c.globalAlpha = 0.13 + 0.87 * Math.pow(Math.sin(j * 3 + k * 13 + i), 4)
          c.fillRect(x + k, y + j, 4, 3)
        }
      c.globalAlpha = 1
      if (depth === 2 && i % 3 === 0) {
        c.fillStyle = '#181132'
        c.fillRect(x - 2, y + 5, 21, 24)
        c.strokeStyle = color
        c.strokeRect(x - 2, y + 5, 21, 24)
        c.fillStyle = color
        c.fillRect(x + 1, y + 13, 15, 10)
        for (const a of [2, 10]) {
          c.fillRect(x + a, y + 10, 5, 4)
          c.fillStyle = '#26162d'
          c.fillRect(x + a + 1, y + 11, 3, 3)
          c.fillStyle = color
        }
        c.fillStyle = '#26162d'
        c.fillRect(x + 5, y + 18, 7, 2)
      }
    }
  return skyline
}
export function avenues(c, t) {
  c.save()
  const bg = towers()
  // The skyline meets the curb instead of ending halfway up the buildings.
  c.save()
  c.beginPath()
  c.moveTo(-295, -325)
  c.lineTo(905, -325)
  c.lineTo(905, 109)
  c.lineTo(720, 72)
  c.lineTo(336, -72)
  c.lineTo(-24, 24)
  c.lineTo(-295, 77)
  c.closePath()
  c.clip()
  for (let i = 0; i < 3; i++) c.drawImage(bg, -300 + i * 410, -304, 414, 430)
  c.restore()
  for (const [x, y, a] of [
    [11, 8, 0.55],
    [19, 10, -0.62],
    [6, 14, -0.92],
    [22, 6, 0.45],
  ]) {
    c.save()
    c.translate(24 * x, 24 * y)
    c.rotate(a)
    c.fillStyle = '#ffeef950'
    for (let i = -4; i <= 4; i++) c.fillRect(-28, i * 9, 56, 5)
    c.fillStyle = '#231b47'
    c.fillRect(-39, -42, 4, 40)
    c.fillRect(-46, -64, 18, 28)
    c.fillStyle = t % 8 < 4 ? '#66ffb5' : '#ff657d'
    c.fillRect(-42, t % 8 < 4 ? -48 : -60, 10, 9)
    c.restore()
  }
  c.restore()
}
