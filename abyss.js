import { award, hp } from './rules.js'
import { pacing } from './hero.js'
export const beyond = (s) => s.zone === 'chorus' || s.zone === 'hush'
export const halls = {
  chorus: ['Капелла лягушек', 'Тронный зал', 'Порог тишины'],
  hush: ['Бесцветье', 'Чёрный прилив', 'Озеро голосов'],
}
export const depths = ['Шёпот', 'Сумерки', 'Затмение']
export const abyssSprites = {
  temple: 72,
  portal: 64,
  chorister: 45,
  ghost: 41,
  statue0: 46,
  statue1: 46,
  statue2: 46,
}
const notes = ['Роса', 'Лист', 'Луна'],
  tune = [1, 0, 2]
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const bestDepth = (s) => depths.filter((_, i) => s.gates.includes('hush:' + i)).length
export function canDescend(s, d) {
  return (
    Number.isInteger(d) &&
    d >= 0 &&
    d <= 2 &&
    s.kills >= 2 &&
    s.gates.includes('king') &&
    (!d || (s.end >= 0 && s.gates.includes('hush:' + (d - 1))))
  )
}
export function validAbyss(s) {
  if (s.items.shard > 9) return false
  if (!beyond(s)) return true
  if (!s.hand || s.room > 2) return false
  if (s.zone === 'chorus')
    return (
      s.kills >= 1 &&
      s.d === 0 &&
      (s.room === 0 || s.gates.includes('voices')) &&
      (s.room !== 2 || s.gates.includes('king'))
    )
  return canDescend(s, s.d) && (s.room !== 2 || s.gates.includes('hush:' + s.d))
}
export function abyssObjects(s, add) {
  if (s.zone === 'home') add('temple', 20, 1, 'Капелла лягушек')
  if (!beyond(s)) return
  add('back', 12, 16.9, 'На причал')
  if (s.room === 2) {
    if (s.zone === 'chorus') add('portal', 12, 7, 'В Бесцветье')
    add('chorister', s.zone === 'chorus' ? 8 : 12, 10, 'Певчий Квинт')
    return
  }
  if (s.zone === 'hush' && s.room === 0) return
  if (s.room === 0) add('chorister', 12, 6, 'Певчий Квинт')
  for (const [i, [x, y]] of [
    [7.5, 9],
    [12, 12],
    [16.5, 9],
  ].entries())
    add('statue' + i, x, y, notes[i])
}
export function prepareAbyss(g) {
  const s = g.s,
    dark = s.zone === 'hush'
  g.phrase = 0
  if (s.room === 2) return
  if (s.room === 0) {
    if (!dark) return
    for (let i = 0; i < 3 + s.d; i++) {
      const max = 16 + 4 * s.d
      g.enemies.push({
        sprite: i % 2 ? 'eye' : 'shade',
        kind: i % 2 ? 5 : 2,
        x: [7, 15, 18, 11, 5][i],
        y: [8, 5, 11, 8, 13][i],
        max,
        hp: max,
        wait: 1 + i * 0.36,
        flash: 0,
      })
    }
    return
  }
  const max = dark ? 124 + 38 * s.d : 94
  g.boss = {
    boss: true,
    sprite: dark ? 'queen' : 'king',
    name: dark ? 'Тихая королева' : 'Король хора',
    x: 12,
    y: 7,
    kind: 0,
    max,
    hp: max,
    open: 0,
    round: 0,
    wait: 1.75,
    flash: 0,
    mark: dark ? 2 : 0,
    stage: 'listen',
    answered: false,
    beat: 0,
  }
  g.enemies.push(g.boss)
}
const statue = (g, i) => g.objs.find((o) => o.type === 'statue' + i)
export function abyssGoal(g, target) {
  const { s, boss: b } = g
  if (s.room === 2)
    return s.zone === 'chorus' ? target('За портал', 'portal') : target('Вернуться с наградой', 'back')
  if (!s.room) {
    if (s.zone === 'hush') return ['Тени · ' + g.enemies.length, g.enemies[0]]
    if (s.gates.includes('voices')) return target('За голосом Квинта', 'chorister')
    const i = tune[g.phrase]
    return target('Ква у статуи «' + notes[i] + '» · ' + g.phrase + '/3', 'statue' + i)
  }
  if (b.open > 0) return ['Щит снят · ' + Math.ceil(b.open) + ' с', b]
  if (b.stage === 'echo') return ['Отойди от эха на 3 клетки', b]
  return ['Ква · ' + notes[b.mark], statue(g, b.mark)]
}
export function abyssCall(g) {
  const { s, boss: b, p } = g
  const i = notes.findIndex((_, j) => {
    const o = statue(g, j)
    return o && near(o, p) < 1.8
  })
  if (i < 0) return
  if (!b) {
    if (s.gates.includes('voices')) return
    if (tune[g.phrase] !== i) {
      g.phrase = 0
      g.ui.toast('Сначала Лист, затем Роса и Луна')
      return
    }
    g.ui.sound('lily' + i)
    g.fx('music', p, 1.1)
    if (++g.phrase === 3) {
      s.gates.push('voices')
      g.ui.toast('Квинт снова поёт!')
      g.save()
    }
    return
  }
  if (b.open > 0 || b.stage === 'echo') return
  if (i !== b.mark) {
    g.strike(p, 1.45, 1.5)
    return
  }
  g.ui.sound('lily' + i)
  if (s.zone === 'hush') {
    b.stage = 'echo'
    b.beacon = g.echo
    g.strike(p, 1.9, 1.55)
  } else if (!b.answered && b.hp <= b.max / 2) {
    b.answered = true
    b.mark = (b.mark + 2) % 3
    g.ui.toast('Вторая нота! Ищи ' + notes[b.mark])
    g.strike(p, 1.55, 1.4)
  } else g.expose(4.7)
}
export function abyssBattle(g) {
  const { s, p, boss: b } = g,
    dark = s.zone === 'hush',
    hard = b.hp <= b.max / 2
  if (b.open > 0) return
  if (b.stage === 'open') {
    b.stage = 'listen'
    b.answered = false
    b.mark = (b.mark + (hard ? 2 : 1)) % 3
    b.wait = 0.55
  }
  if (b.stage === 'echo') {
    if (!g.echo || g.echo !== b.beacon) b.stage = 'listen'
    else if (near(p, b.beacon) >= 3) {
      g.fx('pulse', b, 1, '#ffffff')
      g.expose(5.2 - 0.35 * s.d)
      return
    }
  }
  if (b.wait > 0) return
  // The king plays a chord across the hall. The queen mirrors the player,
  // following one step later and adding a cross of shadows at higher tides.
  const delay = (g.ui.opts.slow ? 2 : 1) * pacing(s).time
  b.beat++
  g.strike(p, hard ? 1.95 : 1.6, 1.35)
  if (dark) {
    if (hard || s.d) g.strike({ x: 24 - p.x, y: p.y }, 1.7, 1.78)
    if (s.d >= 1) g.strike({ x: p.x, y: 20 - p.y }, 1.45, 2)
    if (s.d === 2) for (const d of [-1, 1]) g.strike({ x: p.x + d * 2.9, y: p.y }, 1.22, 2.38)
  } else if (hard || b.beat % 2 === 0) {
    const y = b.beat % 2 ? 11.8 : 8.5
    for (let i = 0; i < 5; i++) g.strike({ x: 6 + 3 * i, y }, 1.45, 1.7 + i * 0.16)
  }
  b.wait = (hard ? 2.45 : 3.1) * delay
}
export function finishAbyss(g, e) {
  const s = g.s,
    dark = s.zone === 'hush'
  if (!e.boss) {
    if (!g.enemies.length) g.go('hush', s.d, 1)
    return
  }
  const key = dark ? 'hush:' + s.d : 'king',
    first = !s.gates.includes(key)
  if (first) {
    s.gates.push(key)
    if (!dark) s.items.signet = 1
    else if (!s.d) s.items.pearl = 1
    s.coins += dark ? 24 : 16
    award(s, dark ? 22 : 16)
  }
  if (dark) s.items.shard = Math.min(9, (s.items.shard || 0) + 1 + s.d)
  s.hp = hp(s)
  g.go(s.zone, s.d, 2)
}
export function abyssMenu(g, k, { menu, scroll, full, btn, row, close }) {
  const s = g.s
  if (k === 'temple') {
    const won = s.gates.includes('king')
    menu('Капелла лягушек', () =>
      scroll(
        '<div class="depthHero chapel">Голос под прудом</div><p>Певчий Квинт пропал. Из колодца тянется его последняя нота. Кто-то на дне допевает за него.</p>' +
          '<small>' +
          (won
            ? '✓ Перстень короля получен'
            : s.kills
              ? 'Награда за первую победу — Перстень короля.'
              : 'Сначала пройди Колокольную мельницу.') +
          '</small>' +
          (won ? full('К порталу', () => g.go('chorus', 0, 2), true) : '') +
          full(won ? 'Снова к королю' : 'Спуститься', s.hand && s.kills ? () => g.go('chorus') : null, !won),
      ),
    )
  } else if (k === 'chorister') {
    if (s.room === 0)
      menu(
        'Певчий Квинт',
        () =>
          scroll(
            '<p>' +
              (s.gates.includes('voices')
                ? 'Получилось! Король забрал у меня голос, чтобы заглушить стук с той стороны. Там скребётся моё отражение.'
                : 'Помоги спеть колыбельную. Коснись статуй по порядку. Лист ловит Росу и прячет Луну.') +
              '</p>' +
              (s.gates.includes('voices')
                ? full('В тронный зал', () => g.go('chorus', 0, 1), true)
                : full('Лист · Роса · Луна', close, true)),
          ),
        { story: 'chorister' },
      )
    else
      menu(
        'Певчий Квинт',
        () =>
          scroll(
            '<p>' +
              (s.zone === 'chorus'
                ? 'По ту сторону озера тишина ест песни. Если услышишь мой голос, не отвечай из темноты. Оставь эхо и беги.'
                : 'Я наконец услышал себя. Отнеси осколки на Небесную башню в Квакокио. Там мой голос сможет долететь до дома.') +
              '</p>' +
              full('Хорошо', close, true),
          ),
        { story: 'chorister' },
      )
  } else if (k === 'portal') {
    menu('Бесцветье', () =>
      scroll(
        '<div class="depthHero night">Пруд без отражений</div><p>Чёрно-белый мир. Тени охотятся за эхом. Первая победа вернёт Квинту голос и принесёт Жемчужину безмолвия.</p>' +
          depths
            .map((name, i) =>
              row(
                name + (s.gates.includes('hush:' + i) ? ' ✓' : ''),
                canDescend(s, i)
                  ? ['Три тени · 1 осколок', 'Четыре тени · 2 осколка', 'Пять теней · 3 осколка'][i]
                  : !i
                    ? 'Сначала пройди архив'
                    : s.end < 0
                      ? 'После финала истории'
                      : 'Пройди предыдущую глубину',
                btn('Войти', canDescend(s, i) ? () => g.go('hush', i) : null, 'sun'),
              ),
            )
            .join('') +
          '<small>Осколки принимают на Небесной башне. В рюкзаке помещается девять.</small>',
      ),
    )
  }
}
