import { labels, fishTypes } from './content.js'
import { count, resale, canFish } from './rules.js'
import { objects } from './world.js'
import {
  district,
  plans,
  decorCosts,
  townKeys,
  plotId,
  visiting,
  price,
  affordable,
  costLine,
  build,
  move,
  tier,
  shelfPrice,
  display,
  removeItem,
  decorate,
  nextDay,
  cashOut,
  cook,
  host,
  dishes,
  decorNames,
  guestAt,
  buySecret,
  secretGoods,
  service,
  finishParty,
} from './village.js'
import { festivalFrame, portrait } from './art.js'
import { fishIcon } from './fishing.js'

const thumbnail = (id) => {
  const i = townKeys.indexOf(id)
  return (
    '<span class="townIcon" aria-hidden="true" style="background-position:' +
    (i % 3) * 50 +
    '% ' +
    Math.floor(i / 3) * 50 +
    '%"></span>'
  )
}
const guestPortrait = (name) => {
  const who = {
    Хвостик: 'tad',
    Мох: 'moss',
    'Дед Плюх': 'angler',
    Осока: 'smith',
    Бабушка: 'granny',
    Капля: 'dot',
  }[name]
  return '<img class="guestPic" alt="" src="' + portrait(who) + '">'
}
const product = (k) =>
  fishTypes.includes(k) ? fishIcon(k) : '<span class="goods ' + k + '" aria-hidden="true"></span>'

export function villageMenu(
  g,
  key,
  { menu, btn, full, row, scroll, sound, opts, walkTo, close, confirmBox },
) {
  const s = g.s,
    v = s.village
  const purse = () =>
    '<div class="purse"><b>День ' +
    v.day +
    '</b><span>' +
    s.coins +
    ' ракушек</span><strong>' +
    v.gold +
    ' зол.</strong></div>'
  const balance = () =>
    '<small>Курс обмена · 20 ракушек за 1 золото. Заказы по вкусу гостей приносят золото.</small>'
  const actions = (name, fn) => menu(name, () => purse() + scroll(fn() + full('В слободу', board)))
  const save = () => {
    g.objs = objects(s)
    g.save()
    sound('loot')
  }
  const act = (fn, back) => () => {
    if (fn()) save()
    back()
  }
  const arrow = (k) => () => walkTo(k)
  const costButton = (title, cost, fn) =>
    row(title, costLine(s, cost), btn('Выбрать', affordable(s, cost) ? fn : null, 'sun'))
  const wait = () =>
    confirmBox(
      'До утра',
      'Вещи на витрине купят, постояльцы уедут и в таверну заглянут новые гости. Готовые блюда останутся на кухне.',
      () => {
        nextDay(s)
        save()
        board()
      },
      board,
    )
  function board() {
    const merchant = visiting(v)
    menu(
      district,
      () =>
        purse() +
        scroll(
          '<div class="meadowBanner"><strong>Открыто участков · ' +
            (2 + 2 * v.land) +
            '/6</strong></div>' +
            (v.till
              ? full(
                  'Забрать выручку · ' + v.till,
                  act(() => cashOut(s), board),
                  true,
                )
              : '') +
            (merchant ? full('У повозки · ' + merchant, arrow('wagon'), true) : '') +
            Array.from({ length: 2 + 2 * v.land }, (_, i) => {
              const id = plotId(v, i)
              return row(
                (id ? thumbnail(id) : '') + (i + 1) + '. ' + (id ? plans[id][0] : 'Свободный участок'),
                id ? plans[id][1] : 'Выбрать постройку',
                btn(id ? 'Идти' : 'Строить', id ? arrow(id) : () => choose(i), 'sun'),
              )
            }).join('') +
            (v.land < 2
              ? costButton(
                  v.land ? 'Открыть восток' : 'Открыть запад',
                  price(v, 'land'),
                  act(() => build(s, 'land'), board),
                )
              : '') +
            '<small>Каждое расширение добавляет ещё два участка и мостки для сбора припасов у края родного берега.</small>' +
            full('До утра', wait, true) +
            full('Купить золото · 20 ракушек', s.coins >= 20 ? act(() => service(s, 'mint'), board) : null) +
            balance() +
            full(s.villageFrom === 'home' ? 'Вернуться на причал' : 'На праздник', () => g.go(s.villageFrom)),
        ),
    )
  }
  function choose(i) {
    actions('Участок ' + (i + 1), () =>
      townKeys
        .filter((k) => !tier(v, k))
        .map((id) => {
          const cost = price(v, id)
          return (
            '<div class="planName">' +
            thumbnail(id) +
            '<strong>' +
            plans[id][0] +
            '</strong><small>' +
            plans[id][1] +
            '</small></div>' +
            row(
              'Материалы',
              costLine(s, cost),
              btn(
                'Строить',
                affordable(s, cost)
                  ? act(
                      () => build(s, id, i),
                      () => locate(id),
                    )
                  : null,
                'sun',
              ),
            )
          )
        })
        .join(''),
    )
  }
  function locate(id) {
    if (g.inside) g.leaveRoom()
    const o = g.objs.find((o) => o.type === id)
    close()
    g.focus = o
    g.focusUntil = g.t + 10
    g.towards({ x: o.x + (o.x > 12 ? -1.5 : 1.5), y: o.y })
    g.ui.toast(plans[id][0] + ' · Участок ' + (v.houses[id].plot + 1))
  }
  function reposition(id) {
    actions(
      'Куда перенести?',
      () =>
        '<small>На занятом участке постройки поменяются местами бесплатно.</small>' +
        Array.from({ length: 2 + 2 * v.land }, (_, i) =>
          v.houses[id].plot === i
            ? ''
            : full(
                'Участок ' + (i + 1) + ' · ' + (plotId(v, i) ? plans[plotId(v, i)][0] : 'свободно'),
                act(
                  () => move(v, id, i),
                  () => locate(id),
                ),
              ),
        ).join(''),
    )
  }
  function room(id, fn) {
    const l = tier(v, id),
      cost = price(v, id)
    actions(
      plans[id][0] + (['tavern', 'boutique'].includes(id) ? ' · ур. ' + l : ''),
      () =>
        fn() +
        (cost && ['tavern', 'boutique'].includes(id)
          ? costButton(
              id === 'tavern' ? 'Ещё комната и +2 за гостя' : 'Ещё полка, декор и +15% к цене',
              cost,
              act(
                () => build(s, id),
                () => show(id),
              ),
            )
          : '') +
        full('Перенести', () => reposition(id)),
    )
  }
  function shop() {
    room(
      'boutique',
      () =>
        '<div class="windowShop ' +
        v.decor.map((i) => ['lights', 'flowers', 'lamp'][i]).join(' ') +
        '">' +
        Array.from({ length: tier(v, 'boutique') }, (_, i) => {
          const k = v.shelf[i]
          return btn(
            k ? product(k) + '<span>' + labels[k] + '</span><b>' + shelfPrice(v, k) + ' рак.</b>' : '+ Товар',
            k ? act(() => removeItem(s, i), shop) : stock,
          )
        }).join('') +
        '</div>' +
        '<small>Коснись товара, чтобы снять его. Вещи купят утром или после возвращения из каменоломни или подземелья. Выручка останется в кассе.</small>' +
        (v.till
          ? full(
              'Забрать · ' + v.till,
              act(() => cashOut(s), shop),
              true,
            )
          : '') +
        full('Выставить товар', v.shelf.length < tier(v, 'boutique') ? stock : null, true) +
        full('До утра', wait) +
        '<h3>Декор · по +8% к базовой цене</h3>' +
        decorNames
          .map((name, i) => {
            const cost = decorCosts[i]
            return v.decor.includes(i) || v.stored.includes(i)
              ? row(
                  name,
                  v.decor.includes(i) ? 'На витрине' : 'На хранении',
                  btn(
                    v.decor.includes(i) ? 'Снять' : 'Поставить',
                    act(() => decorate(s, i), shop),
                  ),
                )
              : i >= tier(v, 'boutique')
                ? row(name, 'Нужен уровень ' + (i + 1))
                : costButton(
                    name,
                    cost,
                    act(() => decorate(s, i), shop),
                  )
          })
          .join(''),
    )
  }
  function stock() {
    const items = Object.keys(resale).filter((id) => count(s, id))
    actions(
      'Что выставить?',
      () =>
        (items
          .map((id) =>
            row(
              labels[id] + ' × ' + count(s, id),
              'Обычная цена ' + resale[id] + ' · Витрина ' + shelfPrice(v, id),
              btn(
                'Выставить',
                act(() => display(s, id), shop),
                'sun',
              ),
            ),
          )
          .join('') || '<p>Принеси улов, ягоды или руду.</p>') + full('К витрине', shop),
    )
  }
  function tavern() {
    room(
      'tavern',
      () =>
        '<small>Гостей принято · ' +
        v.orders +
        ' · Блюд на кухне · ' +
        v.meals.length +
        '/6</small>' +
        full('На кухню', kitchen, true) +
        Array.from({ length: tier(v, 'tavern') }, (_, i) => {
          const [name, quote, preferred] = guestAt(v, i)
          if (v.served.includes(i)) return row('☾ ' + name, 'Спит в комнате ' + (i + 1))
          return row(
            guestPortrait(name) + name,
            '«' + quote + '»<br>Любит · ' + dishes[preferred],
            btn('Принять', v.meals.length ? () => serve(i) : null, 'sun'),
          )
        }).join('') +
        '<small>Подойдёт любое блюдо. За любимое гость оставит 1 золото и ещё 3 ракушки. При повышении уровня растёт плата за ночлег.</small>' +
        full('До утра', wait),
    )
  }
  function kitchen() {
    actions(
      'Кухня',
      () =>
        '<small>Готово · ' +
        v.meals.length +
        '/6. Цена улова входит в оплату за ужин.</small>' +
        row(
          'Ягодный пирожок',
          'Ягоды × ' + (tier(v, 'bakery') ? 1 : 2),
          btn(
            'Испечь',
            v.meals.length < 6 && count(s, 'berry') >= (tier(v, 'bakery') ? 1 : 2)
              ? act(() => cook(s, 2), kitchen)
              : null,
          ),
        ) +
        (fishTypes
          .filter((k) => count(s, k) > 0)
          .map((k) =>
            row(
              labels[k] + ' × ' + count(s, k),
              'Уха · 1 рыбка. Для запекания добавь ягоду.',
              '<div class="buildActions">' +
                btn('Сварить', v.meals.length < 6 ? act(() => cook(s, 0, k), kitchen) : null) +
                btn(
                  'Запечь',
                  v.meals.length < 6 && count(s, 'berry') ? act(() => cook(s, 1, k), kitchen) : null,
                ) +
                '</div>',
            ),
          )
          .join('') || '<p>Загляни на мостки за свежей рыбой.</p>') +
        full('В таверну', tavern, true),
    )
  }
  function serve(slot) {
    const [guest, , favorite] = guestAt(v, slot)
    actions(
      guest,
      () =>
        v.meals
          .map((m, i) =>
            row(
              dishes[m.id],
              (m.fish ? labels[m.fish] + ' · ' : '') +
                (m.id === favorite ? 'Любимое блюдо!' : 'Обычный ужин'),
              btn(
                'Подать',
                () => {
                  const got = host(s, slot, i)
                  if (!got) return
                  save()
                  actions(
                    guest,
                    () =>
                      '<p>' +
                      (got.match
                        ? '«Вот это вкус! Прямо как дома. Оставлю монетку под подушкой».'
                        : '«Спасибо за горячий ужин. Разбудишь с первым дождём?»') +
                      '</p><strong>+' +
                      got.coins +
                      ' ракушек' +
                      (got.match ? ' · +1 золото' : '') +
                      '</strong>' +
                      full('В таверну', tavern, true),
                  )
                },
                'sun',
              ),
            ),
          )
          .join('') + full('В таверну', tavern),
    )
  }
  function merchant() {
    actions(
      visiting(v),
      () =>
        '<p>' +
        (visiting(v) === 'Слива'
          ? '«В этот берет я когда-то посадила кувшинку. Смотри, прижилась!»'
          : '«Считаю звёзды над прудом. Вчера их было на одну больше. Глянь, где она теперь блестит!»') +
        '</p><small>Повозка уедет утром.</small>' +
        secretGoods
          .map(([who, name, id, cost], i) =>
            who !== visiting(v)
              ? ''
              : id === 'koi' && !canFish(s)
                ? row(name, 'Сначала получи удочку в Заводи')
                : id === 'moon' && s.kills < 2
                  ? row(name, 'Сначала пройди архив')
                  : s.gates.includes(id)
                    ? row(name, 'Есть в гардеробе')
                    : costButton(
                        name,
                        cost,
                        act(() => buySecret(s, i), merchant),
                      ),
          )
          .join(''),
    )
  }
  function show(id) {
    if (id === 'board') return board()
    if (id === 'wagon') return merchant()
    if (id.startsWith('lot')) return choose(+id.slice(3))
    if (id === 'tavern') return tavern()
    if (id === 'boutique') return shop()
    if (id === 'bog')
      return room(
        id,
        () =>
          '<p>Капля уже развесила шары. Пора собрать хор! Жми «Ква!» или пробел, когда звезда загорается золотым. За первые шесть попаданий в одном танце — праздничный колпак и 1 золото.</p><strong>Лучший танец · ' +
          v.best +
          '/8</strong>' +
          full('Созвать всех!', party, true),
      )
    if (id === 'garden')
      return room(
        id,
        () =>
          '<p>Посади одну камышинку. На ней вырастет гроздь из трёх ягод. Следующий урожай созреет после похода в каменоломню или подземелье.</p>' +
          full(
            v.picked ? 'Уже собрано' : 'Собрать · 1 камыш',
            !v.picked && count(s, 'reed')
              ? act(
                  () => service(s, id),
                  () => show(id),
                )
              : null,
            true,
          ) +
          full('До утра', wait),
      )
    if (id === 'bakery')
      return room(
        id,
        () =>
          '<p>Теперь пирожок в таверне стоит одну ягоду. Здесь можно испечь булочку для похода.</p>' +
          full(
            'Булочка · 1 ягода',
            count(s, 'bun') < 3 && count(s, 'berry')
              ? act(
                  () => service(s, 'bun'),
                  () => show(id),
                )
              : null,
            true,
          ) +
          '<small>В сумке · ' +
          count(s, 'bun') +
          '/3</small>',
      )
    if (id === 'observatory')
      return room(
        id,
        () =>
          '<h3>Следы колёс под звёздами</h3>' +
          Array.from({ length: 6 }, (_, i) => {
            const day = v.day + i
            return visiting({ day }) ? row('День ' + day, visiting({ day })) : ''
          }).join('') +
          '<p>Раз в день можно вернуть ушедшие стаи к мосткам.</p>' +
          full(
            'Позвать рыб · 4 ракушки',
            v.stars !== v.day &&
              s.coins >= 4 &&
              Object.values(s.guild?.spots || {}).some((o) => o.until > Date.now())
              ? act(
                  () => service(s, id),
                  () => show(id),
                )
              : null,
            true,
          ) +
          full('До утра', wait),
      )
  }
  function party() {
    menu('Праздник лягушек', () =>
      scroll(
        '<canvas width="336" height="250" class="party" aria-label="Жители танцуют у болотца"></canvas><div class="beat" aria-live="polite"></div><button class="full sun" id="sing">Ква!</button>',
      ),
    )
    const canvas = document.querySelector('.party'),
      pad = document.getElementById('sing'),
      status = document.querySelector('.beat')
    let t = 0,
      last = 0,
      score = 0,
      played = -1,
      hit = -1
    const gap = opts.slow ? 1.32 : 1
    function tap() {
      const beat = Math.round(t / gap) - 2
      if (beat < 0 || beat >= 8 || hit === beat || Math.abs(t / gap - beat - 2) > 0.28) return sound('hop')
      hit = beat
      score++
      sound('croak')
      status.textContent = 'В такт! · ' + score + '/8'
    }
    function space(e) {
      if (e.code === 'Space' && !e.repeat && canvas.isConnected) {
        e.preventDefault()
        tap()
      }
    }
    window.addEventListener('keydown', space)
    pad.onclick = tap
    function frame(now) {
      if (!canvas.isConnected) {
        window.removeEventListener('keydown', space)
        return
      }
      if (last && !document.hidden) t += Math.min(0.07, (now - last) / 1000)
      last = now
      const beat = Math.round(t / gap) - 2
      if (beat >= 8) {
        window.removeEventListener('keydown', space)
        const prize = finishParty(s, score)
        save()
        actions(
          'Болото поёт!',
          () =>
            '<h3>В такт · ' +
            score +
            '/8</h3><p>Бабушка танцевала так, что у Хвостика улетела шляпа! Бусинка поймала её за ленту.</p>' +
            (prize ? '<strong>Праздничный колпак · +1 золото</strong>' : '') +
            full('Ещё танец', party, true),
        )
        return
      }
      if (Math.floor(t / gap) !== played) {
        played = Math.floor(t / gap)
        if (played % 2 === 0) sound('croak')
        sound('lily' + [0, 1, 2, 1, 0, 2, 1, 2, 0, 1][played])
        if (played < 2) status.textContent = 'Приготовься…'
      }
      const phase = t / gap - Math.round(t / gap)
      if (beat >= 0 && hit !== beat)
        status.textContent = (Math.abs(phase) <= 0.28 ? 'Квакай!' : 'Слушай…') + ' · ' + score + '/8'
      pad.classList.toggle('onbeat', beat >= 0 && Math.abs(phase) <= 0.28)
      festivalFrame(canvas, s, t, phase, opts.calm)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  show(key)
}
