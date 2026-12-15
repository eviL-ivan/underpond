import { wildNames, isWild, trailGoal } from './trails.js'
import { award, canFish } from './rules.js'
import { afloat, chapter } from './guild.js'
export const shores = {
  ...wildNames,
  nursery: 'Остров мальков',
  glade: 'Заводь светлячков',
  beach: 'Ракушечный пляж',
}
export const onShore = (s) => Object.hasOwn(shores, s.zone)
export const byWater = (s) => (!isWild(s) && onShore(s)) || ['home', 'festival'].includes(s.zone)
export const returnLabel = (s) => (s.shoreFrom === 'festival' ? 'На праздник' : 'На причал')
const stars = ['starA', 'starB', 'starC']
const foundStars = (s) => stars.filter((k) => s.gates.includes(k)).length

export function shoreObjects(s, add) {
  if (isWild(s)) return
  if (s.zone !== 'nursery') add('back', 8.5, 15.8, returnLabel(s))
  if (afloat(s)) add('boat', 16, 15.5)
  if (s.zone === 'nursery') {
    add('sparkfish', 12, 8)
    add('fishing', 17.8, 12.7, canFish(s) ? 'Рыбалка' : 'За удочкой')
    add('berry', 7, 8)
    return
  }
  add('fishing', 12, 16, canFish(s) ? 'Рыбалка' : 'За удочкой')
  if (s.zone === 'glade') {
    add('angler', 15, 10.5)
    if (!canFish(s) && !s.gates.includes('float')) {
      if (s.gates.includes('ripple')) add('float', 7.2, 6.6)
      else add('rushes', 8, 7)
    }
    add('berry', 17, 6)
    add('reed', 5, 12)
  } else {
    add('crab', 10, 11)
    if (!s.gates.includes('crown')) {
      for (const [i, [x, y]] of [
        [16, 12],
        [13, 5],
        [6, 8],
      ].entries()) {
        if (!s.gates.includes(stars[i])) add(stars[i], x, y, 'Морская звёздочка')
      }
    }
    add('stone', 18, 7)
  }
}
export function shoreGoal(s, target) {
  if (isWild(s)) return trailGoal(s, target)
  const has = (k) => s.gates.includes(k)
  if (s.zone === 'nursery') {
    if (chapter(s) === 3) return target('Поговори с Искоркой', 'sparkfish')
    if (chapter(s) === 2) return target('Распутай сеть у Искорки', 'sparkfish')
    if (!canFish(s)) return target('За удочкой в заводь', 'boat')
    return chapter(s) === 0 ? target('Найди Искорку', 'sparkfish') : target('К мосткам острова', 'fishing')
  }
  if (s.zone === 'glade' && !canFish(s)) {
    if (!has('plop')) return target('Поговори с дедом Плюхом', 'angler')
    if (!has('ripple')) return target('Квакни у камышей', 'rushes')
    if (!has('float')) return target('Подбери поплавок', 'float')
    return target('Отдай поплавок Плюху', 'angler')
  }
  if (s.zone === 'beach' && !has('crown')) {
    if (!has('sand')) return target('Познакомься с Крошкой', 'crab')
    if (foundStars(s) < 3)
      return target(
        'Найди звёздочки  ' + foundStars(s) + '/3',
        stars.find((k) => !has(k)),
      )
    return target('Верни звёздочки Крошке', 'crab')
  }
  if (!canFish(s)) return target('За удочкой в заводь', 'fishing')
  if (s.zone === 'glade' && chapter(s) === 2) return target('Гильдия рыбаков', 'angler')
  return target('Порыбачить', 'fishing')
}
export function shakeRushes(g) {
  const s = g.s
  if (s.zone !== 'glade' || !s.gates.includes('plop') || s.gates.includes('ripple') || canFish(s))
    return false
  const o = g.objs.find((o) => o.type === 'rushes')
  if (!o || Math.hypot(g.p.x - o.x, g.p.y - o.y) > 2.5) return false
  s.gates.push('ripple')
  g.fx('spark', o)
  g.ui.sound('loot')
  g.save()
  return true
}
export function shoreAction(g, k) {
  if (k === 'shurik') return g.ui.visit(k)
  const { s, ui } = g
  const has = (id) => s.gates.includes(id)
  const mark = (id) => {
    if (!has(id)) s.gates.push(id)
  }
  if (s.zone === 'glade') {
    if (k === 'angler') {
      let line
      if (canFish(s))
        line = 'Пескарь клюёт даже на песенку. А если увидишь золотой огонёк под водой, это рыба-фонарик!'
      else if (has('float')) {
        mark('angler')
        award(s, 15)
        ui.sound('loot')
        line =
          'Вот он, мой поплавок! А вот твоя первая удочка. На мостках нажми на рыбку. Как только поплавок нырнёт, подсекай!'
      } else {
        mark('plop')
        line =
          'Пип, одолжишь мне своё «ква»? Мой поплавок застрял в светящемся камыше. Квакни рядом, а я пока смастерю тебе удочку.'
      }
      ui.dialog([['Дед Плюх', line]])
    } else if (k === 'rushes') {
      if (!has('plop')) ui.toast('Плюх что-то ищет. Спроси его!')
      else if (g.cd > 0) ui.toast('Переведи дух и нажми «Ква»')
      else g.croak()
    } else if (k === 'float' && has('ripple') && !has('float')) {
      mark('float')
      ui.sound('loot')
      g.ping('Поплавок!')
    }
  } else if (s.zone === 'beach') {
    if (k === 'crab') {
      let line
      if (has('crown')) line = 'Видишь, как я сияю? Это всё мои звёздочки! У воды поищи коралловых коньков.'
      else if (foundStars(s) === 3) {
        mark('crown')
        award(s, 15)
        s.coins += 18
        ui.sound('loot')
        line = 'Все три на месте! Держи 18 ракушек и жемчужную корону. Примерь её в гардеробе!'
      } else {
        mark('sand')
        line =
          'Я Крошка. Волна разбила моё созвездие! Поможешь найти на песке три морские звёздочки? Они так и просятся обратно на мой панцирь.'
      }
      ui.dialog([['Крошка', line]])
    } else if (stars.includes(k) && !has(k)) {
      mark(k)
      ui.sound('lily' + (foundStars(s) - 1))
      g.fx('spark', g.p)
      g.ping('Звёздочки ' + foundStars(s) + '/3')
    }
  }
}

export function shoreMenu(g, { menu, scroll, full, btn, close }) {
  const s = g.s
  menu('Прогулки у воды', () =>
    scroll(
      '<div class="trails">' +
        Object.entries(shores)
          .filter(([id]) => id === 'glade' || id === 'beach')
          .map(([id, title]) => {
            const glade = id === 'glade'
            const hint = glade
              ? canFish(s)
                ? 'Лови рыбку-фонарик'
                : s.gates.includes('float')
                  ? 'Отнеси поплавок Плюху'
                  : 'Найди поплавок и получи удочку'
              : s.gates.includes('crown')
                ? 'Ищи кораллового конька'
                : 'Помоги крабику собрать созвездие'
            const here = id === s.zone
            return btn(
              '<img alt="" src="./assets/' +
                id +
                '.webp"><span><strong>' +
                title +
                '</strong>' +
                hint +
                '</span>',
              () => {
                if (here) {
                  close()
                  g.ui.guide()
                } else g.go(id)
              },
              'trail ' + (glade && !canFish(s) ? 'sun' : ''),
            )
          })
          .join('') +
        '</div>' +
        (onShore(s) ? full(returnLabel(s), () => g.go(s.shoreFrom)) : ''),
    ),
  )
}
