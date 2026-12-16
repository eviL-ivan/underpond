import { beyond, abyssMenu, depths } from './abyss.js'
import { cityMenu } from './tokyo.js'
import { inventory, dressPreview } from './inventory.js'
import { itemArt } from './treasures.js'
import { regions, seams, isRegion, favors, prospect } from './loot.js'
import { openAlbum } from './album.js'
import { sketched } from './sketches.js'
import { concert } from './chime-ui.js'
import { isCrystal } from './chimes.js'
import { kiteChoices, flyKite } from './wind.js'
import { destination, roadNames, trips, wandering } from './trails.js'
import {
  createHero,
  playerName,
  personal,
  markPie,
  profession,
  keepsake,
  mode,
  difficulties,
  setMode,
} from './hero.js'
import { chooseHero, difficultyMenu, idCard } from './hero-ui.js'
import { showJournal, victoryScene, history } from './journal.js'
import { startUpdates, checkUpdate, release } from './updates.js'
import { banks } from './village.js'
import { villageMenu } from './district.js'
import { expedition, blue, guardian, guides, tides, wardens, talent, tales } from './trials.js'
import { afterStory } from './after.js'
import { waterMenus } from './water.js'
import { isVenue } from './rooms.js'
import { atPier, canCast, biteWindow, points as fisherRep } from './guild.js'
import { fishing, fishIcon } from './fishing.js'
import { fishTypes } from './content.js'
import { shoreMenu, byWater, onShore, returnLabel } from './shores.js'
import { canFish } from './rules.js'
import { openFriends } from './friends.js'
import {
  areas,
  bosses,
  labels,
  rooms,
  npcs,
  relics,
  buildings,
  recipes,
  skills,
  questLines,
  endings,
  metals,
} from './content.js'
import {
  fresh,
  award,
  hp,
  need,
  points,
  pick,
  owned,
  count,
  craft,
  cost,
  lock,
  enough,
  trade,
  resale,
  offers,
  canEnd,
  place,
  sites,
  validPlot,
} from './rules.js'
import { Game } from './game.js'
import { showMap, updateMini } from './minimap.js'
import { cottageAction, houseBadge } from './home-ui.js'
import { pieces } from './cottage.js'
import { Painter, portrait, warmMaps, sceneFor, previewHero } from './art.js'
import { title, objective, objects, clamp, dist, roomId } from './world.js'
import { openDB, save, valid, flushed, sameProgress } from './save.js'
import { icon, logo } from './icons.js'
import { audio, sound } from './audio.js'
const $ = (id) => document.getElementById(id)
const layer = $('layer'),
  world = $('world'),
  start = $('start'),
  hud = $('hud'),
  painter = new Painter(world)
// Measure after layout changes, never during the canvas loop. This also follows
// the handedness setting, font size and the tall mine map.
const controls = [...hud.querySelectorAll('button, #joy, #health')]
let controlBounds = []
function measureControls() {
  controlBounds = controls.map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height)
}
if (typeof ResizeObserver !== 'undefined') {
  const layouts = new ResizeObserver(measureControls)
  for (const el of [hud, ...controls]) layouts.observe(el)
}
const opts = {
  mute: false,
  music: true,
  slow: false,
  roam: false,
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  left: false,
  big: false,
}
try {
  Object.assign(opts, JSON.parse(localStorage.getItem('underpond.settings') || '{}'))
} catch {}
let g,
  s,
  previous,
  slots = Array.from({ length: 3 }, () => ({})),
  slot = 0,
  stored,
  readOnly = false,
  placing = null,
  installPrompt,
  busy = false,
  active = false,
  canClose = true,
  noticeTimer
let input = { x: 0, y: 0, fire: false },
  held = new Set(),
  stick = null,
  actions = [],
  lastTap = 0
logo($('wordmark'))
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
for (let i = 0; i < 48; i++) {
  const dot = document.createElement('b')
  dot.style.cssText =
    'left:' +
    Math.random() * 100 +
    '%;top:' +
    (31 + Math.random() * 67) +
    '%;animation-delay:-' +
    Math.random() * 10 +
    's;animation-duration:' +
    (3 + Math.random() * 5) +
    's'
  $('flies').append(dot)
}
function apply() {
  $('audio').innerHTML = icon(opts.mute ? 'mute' : 'sound')
  document.body.classList.toggle('lefty', opts.left)
  document.body.classList.toggle('big', opts.big)
  document.body.classList.toggle('calm', opts.calm)
  requestAnimationFrame(measureControls)
  try {
    localStorage.setItem('underpond.settings', JSON.stringify(opts))
  } catch {}
}
apply()
function toast(txt) {
  clearTimeout(noticeTimer)
  $('notice').textContent = txt
  $('notice').className = 'show'
  noticeTimer = setTimeout(() => ($('notice').className = ''), 2200)
}
function clear() {
  held.clear()
  stick = null
  input = { x: 0, y: 0, fire: false }
  $('joy').firstElementChild.style.transform = ''
  if (g) g.goal = null
}
function menu(title, draw, { story = '', fixed = false, keep = false } = {}) {
  const y = keep ? layer.querySelector('.scroll')?.scrollTop : 0
  actions = []
  dismissNotice()
  clear()
  layer.hidden = false
  canClose = !fixed
  layer.className = story ? 'story' : ''
  const body = draw()
  layer.innerHTML =
    '<section role="dialog" aria-modal="true" aria-label="' +
    title +
    '" class="panel"><header>' +
    (story ? '<img alt="" src="' + portrait(story, story === 'pip' ? s?.hat : '', s?.hero) + '">' : '') +
    '<h2>' +
    title +
    '</h2>' +
    (fixed ? '' : btn(icon('close'), close, 'close', 'Закрыть')) +
    '</header>' +
    body +
    '</section>'
  if (y && layer.querySelector('.scroll')) layer.querySelector('.scroll').scrollTop = y
}
const scroll = (html) => '<div class="scroll">' + html + '</div>'
const btn = (txt, fn, cls = '', aria = '') =>
  '<button ' +
  (aria ? 'aria-label="' + aria + '" ' : '') +
  (fn ? 'data-go="' + (actions.push(fn) - 1) + '"' : 'disabled') +
  ' class="' +
  cls +
  '">' +
  txt +
  '</button>'
const full = (txt, fn, primary = false) => btn(txt, fn, 'full' + (primary ? ' sun' : ''))
const row = (name, sub, controls = '') =>
  '<div class="row"><div><strong>' + name + '</strong><small>' + sub + '</small></div>' + controls + '</div>'
layer.onclick = (e) => {
  const b = e.target.closest('button[data-go]')
  if (!b || performance.now() - lastTap < 145) return
  lastTap = performance.now()
  sound('tap')
  actions[+b.dataset.go]?.()
}
function dismissNotice() {
  clearTimeout(noticeTimer)
  $('notice').className = ''
}
function trails() {
  dismissNotice()
  shoreMenu(g, { menu, scroll, full, btn, close })
}
function friends(showPets = false) {
  if (!active || busy || placing) return
  dismissNotice()
  openFriends(g, {
    menu,
    scroll,
    full,
    btn,
    close,
    icon,
    sound,
    opts,
    portrait,
    walkTo,
    row,
    showPets: showPets === true,
    showGame: showPets === 'paws',
  })
}
function water() {
  return waterMenus(g, { menu, scroll, full, btn, row, sound, opts, walkTo, close, trails, bag })
}
function guild() {
  water().hall()
}
let leaveLake
function openLake() {
  if (!playable() || g.inside || !byWater(s)) return
  if (!atPier(g)) return toast('Подойди к удочке у воды')
  g.mining = null
  dismissNotice()
  if (!canFish(s)) return trails()
  leaveLake = fishing(s, {
    menu,
    btn,
    close,
    save: () => g.save(),
    sound,
    opts,
    icon,
    price: resale,
    trails,
    game: g,
    hall: guild,
  })
}
$('fishButton').innerHTML = fishIcon('gudgeon') + '<span>Рыбалка</span>'
$('fishButton').onclick = openLake
let levelNotice = ''
function close() {
  leaveLake?.()
  leaveLake = null
  layer.hidden = true
  canClose = true
  layer.innerHTML = ''
  clear()
  if (levelNotice) {
    toast(levelNotice)
    levelNotice = ''
  }
}
function dialog(lines, done = close) {
  let i = 0
  function show() {
    let [name, text] = lines[i],
      who = Object.keys(labels).find((k) => labels[k] === name)
    sound(240 + (name.charCodeAt(0) % 9) * 36)
    menu(
      personal(s, name),
      () =>
        scroll(
          '<p>' +
            personal(s, text) +
            '</p>' +
            btn(
              i === lines.length - 1 ? 'Хорошо' : 'Дальше  ›  ' + (i + 1) + '/' + lines.length,
              () => {
                if (++i === lines.length) {
                  close()
                  done()
                } else show()
              },
              'sun next',
            ),
        ),
      {
        story:
          name === 'Почтальонка Уля'
            ? 'ulya'
            : (trips[s.zone]?.keeper === name ? s.zone : g.inside?.host === name ? g.inside.kind : who) ||
              'pip',
        fixed: true,
      },
    )
  }
  show()
}
function swap() {
  if (busy) return
  busy = true
  clear()
  hud.classList.add('blink')
  setTimeout(() => {
    sound('croak')
    g.echo = { x: 14, y: 6, left: 5, twin: true }
    g.fx('pulse', g.echo, 1.3, '#cefafa')
  }, 520)
  setTimeout(() => {
    hud.classList.remove('blink')
    busy = false
    dialog(
      [
        ...(s.hero?.mark
          ? [
              [
                'Второй Пип',
                s.hero.mark === 'sun'
                  ? 'Семь лучей! Ты всё ещё оставляешь Капле последний?'
                  : 'А зачем ты написал моё имя на втором пироге?',
              ],
            ]
          : []),
        ['Второй Пип', 'Пф-ф! Восемь лет под водой. Дай хоть шарф поносить.'],
        ['Пип', 'Моё отражение вылезло из пруда! И… бабушка, почему ты его обнимаешь?'],
        ['Бабушка', 'Ты же обещал, что я сама ему расскажу.'],
        ['Капля', 'Пип! Осторожно, вода тянет тебя вниз!'],
      ],
      () => {
        busy = true
        world.classList.add('turn')
        sound('croak')
        setTimeout(() => {
          s.step = 3
          g.go('gate')
        }, 660)
        setTimeout(() => {
          busy = false
          world.classList.remove('turn')
          dialog([
            [
              'Хвостик',
              'Эй, жёлтый шарф! Помоги открыть калитку! Встань на светящуюся плиту, квакни и беги ко мне, пока твоё эхо держит её.',
            ],
          ])
        }, 1360)
      },
    )
  }, 1410)
}
function myHome(editor = false) {
  if (g.inside?.id === 'cottage') return ui.cottageAction(editor ? 'desk' : 'tea')
  if (s.zone === 'home' || s.zone === 'festival') walkTo('cottage')
  else toast('Домик у Камышового причала')
}
function guide() {
  let [txt, o] = objective(g)
  if (o === 'decorate') return myHome(true)
  if (o === 'craft') {
    bag(1)
    return
  }
  if (!o) {
    toast(txt)
    return
  }
  if (beyond(s)) {
    if (o.type?.startsWith('statue')) {
      if (dist(g.p, o) < 1.7) g.croak()
      else g.towards(o)
    } else if (g.boss?.stage === 'echo') toast('Оставь эхо у колокола и отбеги к королеве')
    else if (g.enemies.length) toast('Удерживай «Чары» рядом с врагом и уходи из кругов')
    else g.towards(o)
    return
  }
  if (expedition(s)) {
    if (g.boss.open > 0) return toast('Подойди и удерживай «Чары»')
    if (g.boss.warden === 1) return toast('Прыгай, когда кольцо станет золотым')
    const o = g.objs[g.boss.warden === 3 && g.echo && dist(g.echo, g.objs[0]) < 1.6 ? 1 : g.boss.mark]
    if (o) g.towards(o)
    return
  }
  if (g.boss) {
    toast(
      [
        'Квакай у столба. Отойди и атакуй, когда щит исчезнет.',
        'Квакни возле указанной книги. Когда щит исчезнет, атакуй.',
        'В красном круге оставь эхо и отпрыгни. Дождись трёх нот.',
      ][s.d],
    )
    return
  }
  if (g.enemies.length) {
    toast('Удерживай «Чары» рядом с врагом и избегай красных кругов')
    return
  }
  if (o.type === 'pad' && dist(g.p, o) < 1.25) g.croak()
  else g.towards(o)
}
function enter() {
  warmMaps(s)
  close()
  placing = null
  hud.classList.remove('placing')
  $('placeName').textContent = title(s)
  if (beyond(s)) {
    const dark = s.zone === 'hush'
    if (s.room === 1)
      dialog([
        [
          g.boss.name,
          dark
            ? 'Квакни у отмеченной статуи. Оставь там эхо и отбеги на три клетки, пока я слушаю. Мой щит исчезнет.'
            : 'Квакай у статуи с меткой, чтобы снять мой щит. Во второй половине песни ответь двумя нотами подряд!',
        ],
      ])
    else if (s.room === 2)
      dialog([
        [
          'Певчий Квинт',
          dark
            ? 'Глубина «' +
              depths[s.d] +
              '» пройдена! Осколки голоса в рюкзаке · ' +
              s.items.shard +
              '/9. Жемчужина безмолвия спасёт тебя раз за бой, если её надеть.'
            : 'Король отдал тебе перстень. За его троном открылось Бесцветье. ' +
              (s.kills >= 2 ? 'Портал уже открыт.' : 'Ключ к нему спрятан в архиве.'),
        ],
      ])
    else toast(dark ? 'Уводи тени эхом. Уходи из колец!' : 'Мелодия Квинта · Лист, Роса, Луна')
  } else if (expedition(s)) {
    const id = guardian(s),
      r = expedition(s)
    menu(wardens[id], () =>
      scroll(
        '<div class="depthHero"><b>Бой ' +
          (r.index + 1) +
          '/4 · ' +
          tides[r.tide] +
          '</b></div><p>' +
          guides[id] +
          '</p><small>' +
          talent(s) +
          '</small>' +
          full('Начать бой', close, true) +
          full('К причалу', () => g.go('home')),
      ),
    )
  } else if (s.zone === 'dungeon') {
    const tips = [
      'Позови у медного столба, отойди и атакуй, когда улитка раскроется.',
      'Найди книгу по названию и квакни рядом, чтобы снять щит.',
      'Оставь эхо в красном круге и уйди. Пережди три ноты и атакуй.',
    ]
    if (s.room === 4) dialog([[bosses[s.d], tips[s.d]]])
    else toast('Зал ' + (s.room + 1) + ' из 5 · ' + title(s))
  } else if (s.zone === 'home' && s.built.post && s.letters > 0) toast('В почтовом ящике письмо от Капли')
  else toast(title(s))
}
function victory(first) {
  $('placeName').textContent = title(s)
  const d = s.d
  if (first)
    dialog(
      [
        ...victoryScene(s, d),
        ...(d === 0 && keepsake(s)
          ? [
              [
                'Пип',
                'Между шестерёнками записка. «' +
                  keepsake(s).place +
                  '». Поищу там. В дневнике появилась просьба.',
              ],
            ]
          : []),
      ],
      () => {
        toast('+20 ракушек • +65 опыта')
        if (d === 2) finale()
      },
    )
  else toast('Победа! Возвращение на причал')
}
function defeat(n) {
  menu(
    'Снова на лапках',
    () =>
      scroll(
        '<p>Добыча у тебя. Попробуем ещё раз?</p>' +
          full('Продолжить', close, true) +
          (n >= 2
            ? full('Медленные атаки • ' + (opts.slow ? 'Вкл' : 'Выкл'), () => {
                opts.slow = !opts.slow
                apply()
                defeat(n)
              })
            : '') +
          full('Вернуться на причал', () => g.go('home')),
      ),
    { fixed: true },
  )
}
function after(win) {
  $('placeName').textContent = title(s)
  dismissNotice()
  afterStory(g, { menu, scroll, full, btn, row, sound, confirmBox }, win)
}
function finale() {
  if (s.end >= 0) return after()
  const miss = buildings
    .slice(1)
    .filter((id) => !s.built[id])
    .map((id) => labels[id])
  menu('Кому пора домой', () =>
    scroll(
      endings
        .map(([label, txt], i) =>
          row(
            label,
            personal(s, txt) + (i === 2 && miss.length ? ' Ещё нужны ' + miss.join(', ') + '.' : ''),
            btn(
              'Выбрать',
              canEnd(s, i)
                ? () =>
                    confirmBox(
                      label,
                      personal(s, txt),
                      () => {
                        if (!canEnd(s, i)) return
                        s.end = i
                        award(s, 25)
                        g.save()
                        sound('loot')
                        dialog(
                          [
                            ['Капля', endings[i][2]],
                            [blue(s) ? 'Второй Пип' : 'Пип', tales[i][1]],
                          ],
                          () => after(),
                        )
                      },
                      finale,
                    )
                : null,
            ),
          ),
        )
        .join('') + full('Пока вернуться в деревню', close),
    ),
  )
}
function confirmBox(title, txt, yes, no) {
  menu(title, () => scroll('<p>' + txt + '</p>' + full('Подтвердить', yes, true) + full('Отмена', no)), {
    fixed: true,
  })
}
function map() {
  menu('Подземелья', () =>
    scroll(
      areas
        .map((a, i) => {
          let ready = s.hand && i <= s.kills
          return (
            '<div class="destination wing' +
            i +
            '">' +
            row(
              a,
              !s.hand
                ? 'Создай жезл пузырей'
                : i > s.kills
                  ? 'Пройди предыдущее подземелье'
                  : (s.kills > i ? 'Пройдено • ' : '') +
                    labels[metals[i]] +
                    (pick(s) < i ? ' • нужна ' + labels['pick' + i] : ''),
              btn('Войти', ready ? () => g.go('dungeon', i) : null, 'sun'),
            ) +
            '</div>'
          )
        })
        .join('') +
        (s.built.ferry && s.seen.includes('0-4') ? full('Паром к Улитке', () => g.go('dungeon', 0, 4)) : '') +
        full('Капелла лягушек', () => visit('temple')) +
        full('Каменоломня', () => g.go('quarry')) +
        full('Рудные тропы', mineMenu) +
        full('Прогулки у воды', trails),
    ),
  )
}
function mineMenu() {
  menu('Рудные тропы', () =>
    scroll(
      '<small>Помоги старателям · ' +
        favors(s) +
        '/4. Награда — Брошь четырёх земель. Новая смена начинается после возвращения на причал.</small>' +
        Object.entries(regions)
          .map(([id, r]) => {
            const keys = Object.keys(r.want),
              level = seams[keys[0]][1]
            return (
              '<div class="mineRow" style="background-image:linear-gradient(90deg,#122b33ed,#153039a3),url(assets/' +
              id +
              '.webp)">' +
              row(
                r.title,
                keys.map((k) => labels[k]).join(' · ') +
                  '<br>' +
                  (s.gates.includes('prospect:' + id) ? '✓ ' : '') +
                  (level > pick(s) ? 'Нужна ' + labels['pick' + level] : r.npc + ' · ' + r.task),
                btn(
                  s.zone === id ? 'К жителю' : 'Идти',
                  () => (s.zone === id ? walkTo('surveyor') : g.go(id)),
                  'sun',
                ),
              ) +
              '</div>'
            )
          })
          .join('') +
        (s.zone !== 'home' ? full('На причал', () => g.go('home')) : ''),
    ),
  )
}
function survey() {
  const r = regions[s.zone],
    flag = 'asked:' + s.zone
  if (!s.gates.includes(flag)) {
    s.gates.push(flag)
    g.save()
  }
  const done = s.gates.includes('prospect:' + s.zone),
    needs = Object.entries(r.want)
  menu(
    r.npc,
    () =>
      scroll(
        '<h3>' +
          r.task +
          '</h3><p>' +
          (done ? r.reply : r.line) +
          '</p>' +
          (done
            ? full('Рудные тропы', mineMenu)
            : needs
                .map(([k, n]) =>
                  row(
                    '<span class="recipeIcon">' + itemArt(k) + labels[k] + '</span>',
                    count(s, k) + '/' + n,
                    btn('Найти', g.objs.some((o) => o.type === k) ? () => walkTo(k) : null),
                  ),
                )
                .join('') +
              full(
                'Передать материалы · +12 ракушек',
                needs.every(([k, n]) => count(s, k) >= n)
                  ? () => {
                      if (!prospect(s)) return
                      award(s, 18)
                      g.save()
                      sound('loot')
                      survey()
                      if (favors(s) === 4) toast('Брошь четырёх земель в рюкзаке!')
                    }
                  : null,
                true,
              )),
      ),
    { story: s.zone },
  )
}
function visit(k) {
  if (['temple', 'portal', 'chorister'].includes(k))
    return abyssMenu(g, k, { menu, scroll, full, btn, row, close })
  if (k === 'airport' || (s.zone === 'tokyo' && k !== 'bead' && k !== 'shelter'))
    return cityMenu(g, k, { menu, scroll, full, walkTo, opts, sound })
  if (k === 'minecart') return mineMenu()
  if (k === 'surveyor') return survey()
  if (k === 'shurik') return friends('paws')
  if (k === 'shelter') return friends(true)
  if (s.zone === 'meadow' && k !== 'bead')
    return villageMenu(g, k, { menu, btn, full, row, scroll, sound, opts, walkTo, close, confirmBox })
  if (k === 'boat' || k === 'yard') return water().port()
  if (k === 'sparkfish') return water().spark()
  if (k === 'angler') return guild()
  if (k === 'bead' || k === 'nest') return friends()
  if (k === 'fishing') return openLake()
  if (k === 'kiln') return bag(1)
  if (k === 'finish') return finale()
  if (k === 'ferry') return map()
  if (k === 'choir' || k === 'post') {
    const letters = [
      'Бабушка поливает твою кувшинку. Я тоже. Наверное, хватит. Капля.',
      'У твоего брата тоже есть веснушка над левой лапой.',
      'Я научилась свистеть через камышинку. Слышишь?',
      'На кухне теперь три маленьких стула. Один для меня и два для вас.',
    ]
    return dialog([
      [
        'Капля',
        k === 'choir' ? 'Теперь нас слышно даже с другого берега!' : letters[Math.max(0, s.letters - 1)],
      ],
    ])
  }
  if (k === 'granny')
    return menu('Труба бабушки', () =>
      scroll(
        '<p>«Слышно меня, внучек? Если хочешь попробовать другие умения, загляни в зеркальце».</p>' +
          full('Вернуть очки умений', () => {
            s.skills = [0, 0, 0]
            g.save()
            bag(2)
          }),
      ),
    )
  const i = npcs.indexOf(k)
  if (i === -1) return
  const id = buildings[i + 1],
    newPlan = s.found.includes(relics[i]) && !s.plans.includes(id)
  if (newPlan) {
    s.plans.push(id)
    sound('loot')
    g.save()
  }
  const txt = s.built[id]
    ? [
        'Всем по билету! Тебе два. Вдруг ещё встретишь себя?',
        'Я получила первое письмо. Оказалось, всё это время мне отвечали.',
        'Наконец-то нашлось место для каждого голоса.',
      ][i]
    : questLines[i][Number(s.plans.includes(id))]
  sound(270 + i * 75)
  menu(
    labels[k],
    () =>
      scroll(
        '<p>' +
          txt +
          '</p>' +
          (i < 2 ? full('Магазин', () => shop(k), true) : '') +
          (s.plans.includes(id) && !s.built[id]
            ? full('Чертёж • ' + labels[id], () => {
                s.pin = id
                bag(1)
              })
            : '') +
          full('До встречи!', close),
      ),
    { story: k },
  )
}
function shop(k) {
  menu(labels[k] + ' • ' + s.coins + ' ракушек', () =>
    scroll(
      '<h3>Купить</h3>' +
        Object.entries(offers(s, k))
          .map(([id, [price, n]]) =>
            row(
              labels[id] + ' × ' + n,
              'В сумке ' + count(s, id),
              btn(
                price + ' ' + icon('shell'),
                s.coins >= price && !(id === 'bun' && count(s, id) >= 3)
                  ? () => order(k, id, true, price)
                  : null,
                'sun',
              ),
            ),
          )
          .join('') +
        '<h3>Продать за ракушки</h3>' +
        (Object.keys(resale).some((id) => count(s, id)) ? '' : '<p>Принеси рыбу, ягоды или руду.</p>') +
        (s.village?.houses.boutique
          ? '<small>В своей лавке можно продать дороже, если подождать до утра.</small>'
          : '') +
        Object.entries(resale)
          .filter(([id]) => count(s, id))
          .map(([id, price]) =>
            row(
              labels[id],
              'В сумке ' + count(s, id),
              btn('+' + price + ' ' + icon('shell'), count(s, id) ? () => order(k, id, false, price) : null),
            ),
          )
          .join(''),
    ),
  )
}
function order(k, id, buy, price) {
  confirmBox(
    labels[id],
    (buy ? 'Купить × ' + offers(s, k)[id][1] : 'Продать × 1') +
      ' за ' +
      price +
      '? На счету будет ' +
      (s.coins + (buy ? -price : price)) +
      ' ракушек.',
    () => {
      if (trade(s, k, id, 1, buy)) {
        g.save()
        sound('loot')
      }
      shop(k)
    },
    () => shop(k),
  )
}
function walkTo(id) {
  if (g.inside && !g.objs.some((o) => o.type === id)) g.leaveRoom()
  const to = g.objs.find((o) => o.type === id)
  if (!to) return toast('Здесь пока никого нет')
  close()
  g.towards(to)
}
function requests() {
  let main = ''
  if (s.zone === 'home') {
    main +=
      '<h3>Сходить в гости</h3>' +
      ['tad', 'granny', 'smith', 'moss']
        .filter((k) => g.objs.some((o) => o.type === k))
        .map((k) =>
          row(
            labels[k],
            {
              tad: 'Лавка Хвостика',
              smith: 'Рудная лавка',
              granny: 'Зеркальце умений',
              moss: 'Эстрада',
            }[k],
            btn('Идти', () => walkTo(k)),
          ),
        )
        .join('')
  }
  if (s.village?.land && ['home', 'festival'].includes(s.zone)) {
    main += '<h3>Новые тропинки</h3>'
    for (const bank of banks.slice(0, s.village.land)) {
      const stash = g.objs.filter((o) => o.x === bank.x && bank.goods.includes(o.type))
      main += row(
        bank.name,
        stash.map((o) => labels[o.type]).join(' · ') || 'Припасы собраны',
        btn(
          'Идти',
          stash.length
            ? () => {
                close()
                g.towards(stash[0])
              }
            : null,
        ),
      )
    }
  }
  main += '<h3>Проекты жителей</h3>'
  buildings
    .slice(1)
    .forEach(
      (id, i) =>
        (main += row(
          labels[id],
          s.built[id]
            ? 'Готово'
            : s.plans.includes(id)
              ? 'Создай на причале'
              : s.found.includes(relics[i])
                ? 'Отнеси находку • ' + labels[npcs[i]]
                : labels[relics[i]] + ' • ' + rooms[i][0],
        )),
    )

  return main
}
function bag(tab = 0, keep = false, view = {}) {
  if (tab === 3) return diary()
  const tabs = ['Вещи', 'Крафт', 'Умения', 'Дневник']
  function redraw() {
    g.save()
    bag(tab, true)
  }
  menu(
    'Рюкзак • ур. ' + s.level,
    () => {
      let main = ''
      if (tab === 0) {
        main =
          inventory(g, view, {
            btn,
            icon,
            change: (next, stay = false) => bag(0, stay, next),
            crafting: () => bag(1),
            startBuild,
            friends,
            sound,
          }) + '<section class="travel"><h3>Быстрые переходы</h3>'
        if (s.end >= 0)
          main +=
            '<p>' +
            talent(s) +
            '</p>' +
            (s.zone === 'home' ? full('Арена отражений', () => after(), true) : '')
        if (['home', 'festival'].includes(s.zone))
          main += full('Цветочная слобода', () => g.go('meadow'), true)
        if (g.objs.some((o) => o.type === 'balloon'))
          main += full(
            s.zone === 'windvale' ? returnLabel(s) : 'На шаре в Долину ветра',
            () => walkTo('balloon'),
            true,
          )
        if (s.zone === 'meadow')
          main +=
            full('Управлять слободой', () => visit('board'), true) +
            full(s.villageFrom === 'home' ? 'На причал' : 'На праздник', () => g.go(s.villageFrom))
        if (s.zone === 'home' || s.zone === 'quarry' || isRegion(s)) main += full('Рудные тропы', mineMenu)
        if (s.zone === 'home' || s.zone === 'tokyo')
          main += full(
            s.zone === 'tokyo' ? 'Аэропорт · домой' : 'Аэропорт · Квакокио',
            () => walkTo('airport'),
            true,
          )
        if (s.zone === 'home') main += full('Капелла лягушек', () => walkTo('temple'))
        if (s.zone === 'home') main += full('Постройки · найти или перенести', projects, true)
        if (destination(s, 'hike'))
          main += full('Идти · ' + roadNames[destination(s, 'hike')], () => walkTo('hike'), true)
        if (g.objs.some((o) => o.type === 'shelter')) main += full('К Дому друзей', () => walkTo('shelter'))
        main += full(playerName(s) + ' и Бусинка', friends)
        if (byWater(s)) {
          main += full('Гильдия рыбаков · ' + fisherRep(s) + ' ★', guild)
          if (g.objs.some((o) => o.type === 'boat' || o.type === 'yard'))
            main += full(s.items.boat ? 'К лодке' : 'На верфь', () => walkTo(s.items.boat ? 'boat' : 'yard'))
          main += full('К мосткам', () => walkTo('fishing')) + full('Прогулки у воды', trails)
        }
        main += '</section>'
      } else if (tab === 1) {
        main =
          '<small>' +
          (s.zone === 'home' ? 'Все материалы доступны на причале.' : 'Создавать вещи можно на причале.') +
          '</small>'
        for (let [k, , , info] of recipes) {
          const reason = lock(s, k),
            made = reason === 'Уже создано',
            can = !reason && s.zone === 'home' && enough(s, k)
          const needs = Object.entries(cost(s, k))
            .map(([i, n]) => labels[i] + ' ' + count(s, i) + '/' + n)
            .join(' · ')
          let controls =
            buildings.includes(k) && count(s, k)
              ? btn('Поставить', s.zone === 'home' ? () => startBuild(k) : null, 'sun')
              : can
                ? btn(
                    'Создать',
                    () => {
                      if (craft(s, k)) {
                        g.save()
                        sound('loot')
                        if (buildings.includes(k)) return startBuild(k)
                        bag(1, true)
                        toast(labels[k] + ' • готово')
                      }
                    },
                    'sun',
                  )
                : !reason
                  ? btn(s.pin === k ? 'Снять' : 'Найти', () => {
                      s.pin = s.pin === k ? '' : k
                      g.save()
                      close()
                    })
                  : ''
          main += row(
            '<span class="recipeIcon">' + itemArt(k) + labels[k] + '</span>',
            info + '<br><b>' + (made ? 'Готово' : needs) + '</b>' + (reason && !made ? '<br>' + reason : ''),
            controls,
          )
        }
      } else if (tab === 2) {
        main =
          '<p>Опыт ' +
          (s.level === 10 ? 'МАКС' : s.xp + ' / ' + need(s)) +
          ' · Свободно очков ' +
          points(s) +
          '</p>'
        skills.forEach(([n, ...list], i) => {
          main += row(
            n + '  ' + s.skills[i] + '/3',
            list.map((line, j) => (s.skills[i] > j ? '✓ ' : '') + line).join('<br>'),
            btn(
              '+1',
              points(s) > 0 && s.skills[i] < 3
                ? () => {
                    s.skills[i]++
                    sound('loot')
                    redraw()
                  }
                : null,
            ),
          )
        })
      }
      return (
        '<div class="tabs">' +
        tabs.map((v, i) => btn(v, () => bag(i), i === tab ? 'sun' : '')).join('') +
        '</div>' +
        scroll(main)
      )
    },
    { keep },
  )
  const panel = layer.querySelector('.panel')
  panel.classList.add('packPanel')
  if (tab === 0) {
    dressPreview(s, previewHero)
    panel.querySelector('.inspection')?.scrollIntoView({ block: 'nearest' })
  }
}
function projects() {
  menu('Постройки', () =>
    scroll(
      buildings
        .map((id) => {
          const plot = s.built[id]
          if (!plot)
            return row(
              labels[id],
              count(s, id) ? 'В рюкзаке' : 'Нужен крафт',
              btn(count(s, id) ? 'Поставить' : 'Крафт', () => (count(s, id) ? startBuild(id) : bag(1))),
            )
          return row(
            labels[id],
            {
              kiln: 'Ремесло и плавка',
              ferry: 'Паром к Улитке',
              post: 'Письма Капли',
              choir: 'Выступление хора',
            }[id],
            '<div class="buildActions">' +
              btn('Найти', () => locate(id), 'sun') +
              btn('Перенести', () => startBuild(id)) +
              '</div>',
          )
        })
        .join('') +
        '<small>Выбери участок на земле или пролистай свободные места. Перенос бесплатный.</small>',
    ),
  )
}
function locate(id) {
  if (g.inside) g.leaveRoom()
  close()
  const o = g.objs.find((o) => o.type === id)
  if (!o) return
  g.focus = o
  g.focusUntil = g.t + 9
  g.towards({ x: o.x + (o.x < 12 ? 1.35 : -1.35), y: o.y })
  g.fx('pulse', o, 1)
  toast(labels[id] + ' · ' + playerName(s) + ' идёт к постройке')
}
function startBuild(id) {
  if (g.inside) g.leaveRoom()
  close()
  dismissNotice()
  g.focus = null
  const plots = []
  for (let j = 5; j <= 17; j++) for (let i = 2; i <= 21; i++) if (validPlot(s, id, i, j)) plots.push([i, j])
  if (!plots.length) return toast('Освободи место на причале')
  const [a, b] = sites[id],
    old = s.built[id]
  const [x, y] = old ? [old.x, old.y] : plots.find(([i, j]) => i === a && j === b) || plots[0]
  placing = { id, x, y, rotation: old?.rotation || 0, plots }
  hud.classList.add('placing')
  showBuild()
}
function showBuild() {
  const { id, x, y, rotation, plots } = placing,
    ok = validPlot(s, id, x, y)
  const k = plots.findIndex(([i, j]) => i === x && j === y)
  $('build').hidden = false
  $('build').innerHTML =
    '<p>' +
    labels[id] +
    ' · ' +
    (ok ? 'Место ' + (k + 1) + ' из ' + plots.length : id === 'ferry' ? 'Выбери берег' : 'Здесь занято') +
    '</p>' +
    '<button id="prevPlot" aria-label="Предыдущий участок">◀</button><button id="rotate">Поворот</button><button id="nextPlot" aria-label="Следующий участок">▶</button><br>' +
    '<button id="cancel">Отмена</button><button class="sun" id="put" ' +
    (ok ? '' : 'disabled') +
    '>' +
    (s.built[id] ? 'Перенести' : 'Поставить') +
    '</button>'
  const step = (i) => {
    const p = plots[(Math.max(0, k) + i + plots.length) % plots.length]
    placing.x = p[0]
    placing.y = p[1]
    showBuild()
  }
  $('prevPlot').onclick = () => step(-1)
  $('nextPlot').onclick = () => step(1)
  $('rotate').onclick = () => {
    placing.rotation = (rotation + 1) % 4
    showBuild()
  }
  $('cancel').onclick = cancelBuild
  $('put').onclick = () => {
    if (!place(s, id, x, y, rotation)) return
    g.save()
    g.objs = objects(s)
    cancelBuild()
    sound('loot')
    locate(id)
  }
}
function cancelBuild() {
  placing = null
  $('build').hidden = true
  hud.classList.remove('placing')
}
function settings() {
  menu('Настройки', () =>
    scroll(
      Object.entries({
        mute: 'Без звука',
        music: 'Музыка',
        left: 'Левая рука',
        calm: 'Меньше движения',
        big: 'Крупный текст',
        slow: 'Медленные атаки врагов',
      })
        .map(([k, v]) =>
          row(
            v,
            '',
            btn(
              opts[k] ? 'Вкл' : 'Выкл',
              () => {
                opts[k] = !opts[k]
                apply()
                audio(opts)
                settings()
              },
              opts[k] ? 'sun' : '',
            ),
          ),
        )
        .join('') +
        (active ? heroActions() : '') +
        full('Установить на телефон', install) +
        '<small class="version">Сборка · ' +
        release.slice(0, 8) +
        '</small>' +
        full('Проверить обновления', () => checkUpdate(toast)) +
        (slots[slot].legacy
          ? full('Скачать копию до выбора героя', () =>
              download(slots[slot].legacy, 'underpond-original.json'),
            )
          : '') +
        full('Загрузить сохранение из файла', importFile) +
        (active || stored ? full('Скачать сохранение', exportFile) : '') +
        (previous
          ? full('Восстановить прошлый шаг', () =>
              confirmBox(
                'Восстановить игру',
                'Заменить текущее сохранение предыдущим?',
                () => begin(previous),
                settings,
              ),
            )
          : '') +
        (active || stored ? full('Герои · новая игра', selectSlot) : '') +
        full('Готово', close, true),
    ),
  )
}
function help() {
  menu('Как играть', () =>
    scroll(
      '<p>Ты — лягушонок в жёлтом шарфе. Сегодня твой день рождения!</p>' +
        row(
          'Дневник · J',
          'Книжка под кнопкой паузы открывает записи, просьбы и атлас. На мостках загляни в рюкзак. В меню привала можно сменить сложность истории.',
        ) +
        row(
          'Карта · M',
          'Нажми мини-карту под дневником, выбери цель на рисунке или в списке. Белая стрелка показывает тебя, золотой ромб — цель задания.',
        ) +
        row(
          'Движение',
          'Веди джойстик, коснись места или нажми на задание. На компьютере работают WASD и стрелки.',
        ) +
        row(
          'В гостях',
          'На празднике и у причала кнопка «Домой» ведёт к твоему домику. Нажми «Обустроить домик» внутри или клавишу H. Перетаскивай вещи или выбери предмет и нажми на «+». Загляни в «Чаепитие» за подарками. Коснись дома или коврика со стрелкой. Внутри можно осмотреть вещи и поговорить с хозяином. Чтобы выйти, пройди по нижнему коврику или выбери «Выйти на улицу» в меню паузы.',
        ) +
        row(
          'Действие · E',
          'Коснись предмета или нажми жёлтую кнопку рядом. Добыча идёт сама. Во время боя удерживай для атаки.',
        ) +
        row('Прыжок · Пробел', 'Прыгай в направлении движения через опасные круги.') +
        row(
          'Рыбалка · F',
          'Верни поплавок деду Плюху в Заводи светлячков. Подойди к удочке у воды. После поклёвки держи метку в зелёной зоне. Стая возвращается через минуту. Другие берега живут по своему расписанию.',
        ) +
        row(
          'Друзья · P',
          'Нажми на свой портрет. Подружись с Бусинкой и пой с ней на кувшинках. В гардеробе можно примерить шапки.',
        ) +
        row(
          'Лодка и гильдия',
          'В рюкзаке открой гильдию рыбаков. На верфи у причала построй лодку. В рейсе меняй полосу касанием или стрелками.',
        ) +
        row(
          'Цветочная слобода',
          'Ищи арку в цветах на празднике или на причале. Открой слободу через рюкзак или коснись участка. В Заводи найдётся камыш для болотца. Торговцы приезжают лишь в некоторые дни. Расписание видно в обсерватории.',
        ) +
        row('Ква · Q', 'Эхо останется на плите, отвлечёт босса или покажет скрытую руду.') +
        row(
          'Рюкзак · B',
          'На причале создавай вещи, в походе ешь булочки и улучшай навыки. Esc открывает паузу.',
        ) +
        full('Понятно', close, true),
    ),
  )
}
function pause() {
  g.save()
  menu('Привал', () =>
    scroll(
      '<p>' +
        (g.inside?.name || title(s)) +
        '</p>' +
        full('Продолжить', close, true) +
        (g.inside ? full('Выйти на улицу', () => g.leaveRoom()) : '') +
        (['festival', 'home'].includes(s.zone)
          ? full(g.inside?.id === 'cottage' ? 'Обустроить домик' : 'Мой домик', () => myHome(true))
          : '') +
        (g.inside?.id === 'cottage' ? full('Чаепитие', () => myHome()) : '') +
        full('Дневник', diary) +
        heroActions() +
        (s.zone === 'meadow'
          ? full('Управлять слободой', () => visit('board')) +
            full(s.villageFrom === 'home' ? 'На причал' : 'На праздник', () => g.go(s.villageFrom))
          : '') +
        (onShore(s) ? full(returnLabel(s), () => g.go(s.shoreFrom)) : '') +
        (byWater(s) ? full('Прогулки у воды', trails) : '') +
        full('Как играть', help) +
        full('Настройки', settings) +
        (beyond(s) || isRegion(s) || ['quarry', 'dungeon', 'arena'].includes(s.zone)
          ? full('Вернуться на причал', () => g.go('home'))
          : '') +
        full('В главное меню', () => {
          close()
          active = false
          start.hidden = false
          hud.hidden = true
          showPlay()
        }),
    ),
  )
}
function exportFile() {
  download(active ? s : stored, 'underpond.json')
}
function download(data, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function importFile() {
  let f = document.createElement('input')
  f.type = 'file'
  f.accept = '.json'
  f.onchange = async () => {
    try {
      const data = JSON.parse(await f.files[0].text())
      if (!valid(data)) throw Error()
      confirmBox('Загрузить игру', 'Заменить сохранение данными из файла?', () => begin(data), settings)
    } catch {
      toast('Не получилось прочитать сохранение')
    }
  }
  f.click()
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e
})
async function install() {
  if (installPrompt) {
    await installPrompt.prompt()
    installPrompt = null
    return
  }
  menu('На главный экран', () =>
    scroll(
      '<p>Открой игру в браузере телефона. На iPhone выбери «Поделиться» и «На экран Домой». На Android ищи «Установить» или «Добавить на главный экран» в меню браузера.</p><p>Для переноса прогресса скачай сохранение в настройках.</p>' +
        full('Готово', close, true),
    ),
  )
}
function warning(txt) {
  $('warning').textContent = txt
  $('warning').hidden = false
}
let latestLevel = 0,
  saveError = false
function persist(state) {
  if (active && state.level > latestLevel && latestLevel > 0) {
    sound('loot')
    const message = 'Уровень ' + state.level + '! Новое очко умений'
    if (layer.hidden) toast(message)
    else levelNotice = message
  }
  latestLevel = state.level
  stored = state
  const record = slots[slot]
  if (record.current && !sameProgress(record.current, state)) {
    previous = record.previous = record.current
    if (!record.current.hero && state.hero) record.legacy = record.current
  }
  record.current = structuredClone(state)
  record.corrupt = false
  $('journal').classList.toggle('unread', !!state.hero && history(state).length > (state.hero.read || 0))
  if (!readOnly)
    save(
      state,
      () => {
        saveError = true
        warning('Не удалось сохранить. Скачай прогресс в настройках.')
      },
      slot,
    )
}
const ui = {
  album(id, first) {
    openAlbum(g, { menu, scroll, full, btn, close }, id, first)
  },
  chimeGame() {
    concert(g, { menu, scroll, full, btn, sound, opts, close })
  },
  launch() {
    menu('Письмо на ветру', () =>
      scroll(
        '<img class="windPostcard" src="./assets/windvale.webp" alt="Мост над облаками"><p>Бумажный змей расправил крылья. Что услышат внизу, когда зашуршит его хвост?</p>' +
          kiteChoices
            .map((k, i) =>
              full(
                (i ? 'Листик' : 'Ложечка') + ' · «' + k.title + '»',
                () => {
                  close()
                  if (flyKite(g, k.key))
                    dialog([
                      ['Пип', k.note],
                      [
                        'Клёпа',
                        'Летит! Я повешу маленького змея и у тебя в домике. А наш полетел в Медовку, прямо к старой вагонетке.',
                      ],
                    ])
                },
                !i,
              ),
            )
            .join(''),
      ),
    )
  },
  cottageAction(key) {
    return cottageAction(g, key, {
      menu,
      btn,
      scroll,
      full,
      dialog,
      close,
      sound,
      toast,
      diary,
      portrait,
      friends,
    })
  },
  floor() {
    close()
    const name = g.inside?.name || title(s)
    $('placeName').textContent = name
    toast(name)
  },
  choosePie,
  after,
  dialog,
  toast,
  opts,
  sound,
  enter,
  guide() {
    if (wandering(g)) return localMap()
    guide()
  },
  visit,
  map,
  swap,
  victory,
  defeat,
  persist,
}
function showPlay() {
  $('play').disabled = false
  $('saves').hidden = !stored
  if (stored) $('saves').innerHTML = idCard(stored) + '<b>Герои ›</b>'
  $('play').innerHTML = icon('play') + (stored ? 'Продолжить' : 'Начать игру')
}
function begin(data, selected = slot) {
  close()
  slot = selected
  lag = 0
  previous = slots[slot].previous
  levelNotice = ''
  cancelBuild()
  s = structuredClone(data)
  latestLevel = s.level
  active = true
  start.hidden = true
  hud.hidden = false
  audio(opts)
  g = new Game(s, ui)
  warmMaps(s)
  g.save()
  $('placeName').textContent = g.inside?.name || title(s)
  if (g.inside) return
  if (g.boss) enter()
  else if (!s.hero && !s.gates.includes('heroLater')) legacyIntro()
  else if (s.zone === 'festival' && s.hero && s.step === 1 && !s.hero.mark) choosePie()
  else if (s.zone === 'festival' && !s.step) toast(playerName(s) + ', забери два пирога у воды!')
}
$('play').onclick = () => (stored ? begin(stored) : newHero(slot))
$('saves').onclick = selectSlot
for (const key of ['trailWest', 'trailEast'])
  $(key).onclick = () => {
    if (playable()) walkTo(key)
  }
$('journal').onclick = () => {
  if (playable()) diary()
}
$('audio').onclick = () => {
  opts.mute = !opts.mute
  apply()
  audio(opts)
  sound('tap')
}
$('settings').onclick = settings
$('help').onclick = help
$('vitals').onclick = () => {
  if (playable()) friends()
}
function toggleWalk() {
  opts.roam = !opts.roam
  g.focus = null
  apply()
  close()
  toast(opts.roam ? 'Прогулка · Подойди поближе, чтобы увидеть название' : 'Подсказки включены')
}
$('quest').onclick = () => (wandering(g) ? toggleWalk() : guide())
$('house').onclick = () => {
  if (playable()) myHome()
}
function localMap() {
  if (playable()) showMap(g, sceneFor(s), { menu, scroll, btn, row, close, toggleWalk })
}
$('mini').onclick = localMap
$('pause').onclick = pause
$('bag').onclick = () => bag()
const playable = () => active && layer.hidden && !busy && !placing
const joy = $('joy')
function onStick(e) {
  if (stick !== e.pointerId) return
  const b = joy.getBoundingClientRect(),
    dx = ((e.clientX - b.left) / b.width) * 2 - 1,
    dy = ((e.clientY - b.top) / b.height) * 2 - 1,
    m = Math.max(1, Math.hypot(dx, dy))
  input.x = dx / m
  input.y = dy / m
  joy.firstElementChild.style.transform = 'translate(' + input.x * 60 + '%,' + input.y * 60 + '%)'
}
joy.onpointerdown = (e) => {
  if (playable()) {
    stick = e.pointerId
    joy.setPointerCapture(stick)
    onStick(e)
  }
}
joy.onpointermove = onStick
joy.onlostpointercapture = (e) => {
  if (e.pointerId === stick) {
    stick = null
    input.x = input.y = 0
    joy.firstElementChild.style.transform = ''
  }
}
world.onpointerdown = (e) => {
  const { x, y } = painter.coords(e.clientX, e.clientY)
  if (placing) {
    const kiln = placing.id === 'kiln'
    placing.x = clamp(Math.round(x - 0.5), kiln ? 8 : 2, kiln ? 14 : 21)
    placing.y = clamp(Math.round(y - (kiln ? 0.5 : 0)), kiln ? 6 : 5, kiln ? 12 : 17)
    showBuild()
  } else if (playable()) g.tap(x, y)
}
$('hop').onpointerdown = () => {
  if (playable()) g.hop()
}
$('croak').onpointerdown = () => {
  if (playable()) g.croak()
}
$('action').onpointerdown = (e) => {
  if (!playable()) return
  $('action').setPointerCapture(e.pointerId)
  input.fire = true
  g.action()
}
$('action').onlostpointercapture = () => (input.fire = false)
window.addEventListener('keydown', (e) => {
  const k = e.code
  if (e.repeat) return
  if (k === 'Escape') {
    if (!layer.hidden) {
      if (canClose) close()
    } else if (placing) cancelBuild()
    else if (playable()) pause()
    return
  }
  if (!playable()) return
  if (k === 'Space') {
    e.preventDefault()
    g.hop()
  }
  if (k === 'KeyE') g.action()
  if (k === 'KeyQ') g.croak()
  if (k === 'KeyB') bag()
  if (k === 'KeyJ') diary()
  if (k === 'KeyH') myHome(true)
  if (k === 'KeyM') localMap()
  if (k === 'KeyF') openLake()
  if (k === 'KeyP') friends()
  if (playable()) held.add(k)
})
window.addEventListener('keyup', (e) => held.delete(e.code))
window.addEventListener('blur', clear)
window.addEventListener('pagehide', () => {
  if (active) g.save()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clear()
    if (playable()) pause()
  }
})
function hudText(id, html) {
  let el = $(id)
  if (el.dataset.value !== html) {
    el.innerHTML = html
    el.dataset.value = html
  }
}
function actionLabel(k) {
  if (k === 'sketch') return sketched(s) ? 'Альбом' : 'Рисовать'
  if (isCrystal(k)) return g.mining ? 'Добыча' : 'Добыть'
  if (k === 'echoArch') return s.gates.includes('echoRide') ? 'Войти' : 'Ква'
  if (k === 'echoCart') return 'Сесть'
  if (k === 'skiff') return 'Плыть'
  if (k === 'organ') return 'Играть'
  if (k === 'sleepy') return 'Осмотр'
  if (k === 'klepa') return 'Говорить'
  if (k === 'balloon') return 'Лететь'
  if (k === 'launch') return 'Змей'
  if (k === 'ridge') return 'Идти'
  if (k === 'spool') return 'Взять'
  if (isVenue(k)) return 'Войти'
  if (k === 'leave') return 'Выйти'
  if (k === 'host' || k === 'guest') return 'Говорить'
  if (k?.startsWith('decor-')) return pieces[k.slice(6)].verb
  if (k === 'feature' || k === 'detail') return 'Осмотр'
  if (g.mining) return 'Добыча'
  if (k?.startsWith('statue') && !g.target) return 'Ква'
  if (g.enemies.length) return 'Чары'
  if (!k) return wandering(g) ? 'Карта' : 'К цели'
  if (k === 'pilot' || k === 'surveyor') return 'Говорить'
  if (k === 'keepsake') return 'Изучить'
  if (k.startsWith('shortcut'))
    return s.hero.role === 'maker' && s.hero.routes.includes(s.zone) ? 'Перейти' : profession(s).action
  if (k === 'meadow' || k === 'board') return 'Слобода'
  if (k.startsWith('lot')) return 'Строить'
  if (k === 'back' && s.zone === 'meadow') return 'Назад'
  if (k === 'wagon') return 'Торг'
  if (k === 'seal') return 'Ква'
  if (k?.startsWith('letter')) return 'Забрать'
  if (k === 'snail') return 'Почта'
  if (k === 'shurik') return 'Играть'
  if (k === 'bead') return s.bead ? 'Бусинка' : 'Дружить'
  if ([...npcs, 'granny', 'angler', 'crab'].includes(k)) return 'Говорить'
  if (['rushes', 'pad', 'bell', 'book'].includes(k)) return 'Ква'
  if (k === 'float' || k.startsWith('star') || ['reed', 'berry', 'pie', ...relics].includes(k)) return 'Взять'
  if (metals.includes(k) || seams[k] || k === 'stone') return 'Добыть'
  if (k === 'fishing') return !canFish(s) ? 'Удочка' : biteWindow(s).wait ? 'Отлив' : 'Ловить'
  if (k === 'ferry') return 'Паром'
  if (k === 'post') return 'Почта'
  if (k === 'choir') return 'Слушать'
  if (k === 'boat') return 'Плыть'
  if (k === 'yard') return 'Верфь'
  if (k === 'sparkfish') return 'Слушать'
  if (k === 'kiln') return 'Крафт'
  if (['exit', 'bridge', 'quarry'].includes(k)) return 'Войти'
  if (k === 'beach' || k === 'glade' || destination(s, k) || k === 'moonDoor') return 'Идти'
  if (k === 'keeper') return 'Говорить'
  if (k?.startsWith('lost')) return 'Собрать'
  if (k === 'back') return onShore(s) ? 'Назад' : 'Домой'
  return 'Открыть'
}
let lastFace
function refresh() {
  world.classList.toggle('silent', s.zone === 'hush')
  hud.classList.toggle('silent', s.zone === 'hush')
  const roam = wandering(g)
  $('house').hidden =
    roam || !!placing || !['home', 'festival'].includes(s.zone) || (!!g.inside && g.inside.id !== 'cottage')
  if (!$('house').hidden) hudText('house', houseBadge(s.cottage?.front) + (g.inside ? 'Чаепитие' : 'Домой'))
  $('mini').hidden = !!placing
  if (!placing) updateMini($('mini'), g, sceneFor(s))
  for (const key of ['trailWest', 'trailEast']) {
    const road = destination(g.view, key),
      el = $(key)
    el.hidden = !road || !!placing || roam
    if (road) {
      const name = roadNames[road]
      const label =
        s.zone === 'stream'
          ? key === 'trailWest'
            ? '↓ ' + name
            : name + ' ↑'
          : key === 'trailWest'
            ? '‹ ' + name
            : name + ' ›'
      if (el.textContent !== label) el.textContent = label
      el.classList.toggle('walking', g.goal?.object?.type === key)
    }
  }
  $('fishButton').hidden = placing !== null || !byWater(s) || !canCast(g)
  $('journal').hidden = placing !== null || !$('fishButton').hidden
  const id =
    (s.hat || 'plain') +
    s.end +
    blue(s) +
    s.hero?.skin +
    s.hero?.pack +
    s.hero?.role +
    JSON.stringify(s.hero?.face) +
    playerName(s)
  if (lastFace !== id) {
    lastFace = id
    $('face').src = portrait(blue(s) ? 'twin' : 'pip', s.hat, s.hero)
    $('vitals').setAttribute('aria-label', playerName(s) + ' · Питомцы и гардероб')
  }
  let txt = objective(g)[0]
  hudText('quest', roam ? icon('map') + 'К заданию' : icon('star') + txt)
  hudText(
    'numbers',
    '<b>' +
      (blue(s) ? '☾ ' : 'Ур. ') +
      s.level +
      '</b>' +
      icon('heart') +
      '<span>' +
      s.hp +
      '/' +
      hp(s) +
      '</span>' +
      icon('shell') +
      s.coins,
  )
  $('health').hidden = !g.boss
  hud.classList.toggle('duel', !!g.boss)
  if (g.boss) {
    const tag = g.boss.name || (expedition(s) ? wardens[guardian(s)] : bosses[s.d])
    const score = g.boss.hp + ' / ' + g.boss.max
    hudText(
      'health',
      '<span>' + tag + '</span><b>' + (g.boss.hp <= g.boss.max / 2 ? 'II' : 'I') + ' · ' + score + '</b>',
    )
  }
  $('action').lastElementChild.textContent = actionLabel(g.nearest?.type)
  $('hop').classList.toggle('wait', g.hopcd > 0 && !(s.hero?.role === 'scout' && g.jump > 0 && !g.rebound))
  $('croak').classList.toggle('wait', g.cd > 0)
}
let last = 0,
  lag = 0
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.09, (now - last) / 1000)
  last = now
  if (!active || (!layer.hidden && !layer.classList.contains('story'))) return
  if (playable()) {
    const down = (a, b) => Number(held.has(a) || held.has(b))
    const cmd = {
      x: input.x + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
      y: input.y + down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp'),
      fire: input.fire || held.has('KeyE'),
    }
    lag += dt
    while (lag >= 1 / 60 && playable()) {
      g.tick(1 / 60, cmd)
      lag -= 1 / 60
    }
  }
  if (busy) {
    g.t += dt
    g.effects = g.effects.filter((v) => (v.life -= dt) > 0)
  }
  painter.draw(g, placing, opts, controlBounds)
  refresh()
}
requestAnimationFrame(frame)
async function init() {
  if (navigator.locks)
    await new Promise((ready) =>
      navigator.locks
        .request('underpond-save', { ifAvailable: true }, (lock) => {
          if (!lock) {
            readOnly = true
            warning('Другая вкладка сохраняет игру. Здесь доступен только экспорт.')
          }
          ready()
          if (lock) return new Promise(() => {})
        })
        .catch(ready),
    )
  try {
    const data = await openDB()
    slots = data.slots
    slot = data.selected
    stored = data.current
    previous = data.previous
    if (data.corrupt)
      menu(
        'Повреждённое сохранение',
        () =>
          scroll(
            (previous ? full('Открыть резервную копию', () => begin(previous), true) : '') +
              full('Начать заново', () => newHero(slot)),
          ),
        { fixed: true },
      )
  } catch {
    saveError = true
    warning('Нет доступа к памяти. Скачай прогресс в настройках.')
  }
  showPlay()
  startUpdates({
    atStart: () => !active && layer.hidden,
    toast,
    apply: async () => {
      if (busy || !layer.hidden || placing) return toast('Закрой меню и закончи действие перед обновлением.')
      if (active) {
        if (readOnly || saveError) return toast('Скачай сохранение в настройках перед обновлением.')
        g.save()
        busy = true
        await flushed()
        if (saveError) {
          busy = false
          return
        }
      }
      location.reload()
    },
  })
}
init()

function diary() {
  dismissNotice()
  if (s.hero) {
    const read = history(s).length
    if (s.hero.read !== read) {
      s.hero.read = read
      g.save()
    }
  }
  showJournal(g, {
    menu,
    scroll,
    full,
    btn,
    row,
    close,
    dialog,
    guide,
    walkTo,
    bag,
    friends,
    trails,
    guild,
    adopt,
    requests,
    portrait,
    visit,
  })
}
function choosePie() {
  const job = profession(s)
  const pickMark = (mark) => {
    if (!markPie(s, mark)) return
    g.save()
    sound('loot')
    dialog(
      [
        ['Пип', job.clue],
        [
          'Капля',
          mark === 'sun'
            ? 'Ты рисуешь шесть лучиков, а я добавлю седьмой. Если пирог уплывёт, свой рисунок я узнаю!'
            : 'Подписано! Только почему в воде уже видно твоё имя? Я ещё не опустила пирог.',
        ],
      ],
      () => toast('Новая запись в дневнике'),
    )
  }
  menu(
    'Два пирога',
    () =>
      scroll(
        '<p>«' +
          playerName(s) +
          ', давай пометим второй пирог! Каждый год он куда-то девается».</p>' +
          full('Подписать · ' + playerName(s), () => pickMark('name'), true) +
          full('Нарисовать солнце', () => pickMark('sun')),
      ),
    { story: 'dot', fixed: true },
  )
}
function heroActions() {
  if (!s.hero) return full('Выбрать героя', adopt, true)
  return (
    full(
      'Сложность · ' + difficulties[mode(s)].name,
      s.zone === 'arena'
        ? null
        : () => {
            difficultyMenu(
              s,
              { menu, scroll, btn, row, full },
              (value) => {
                if (setMode(s, value)) {
                  g.save()
                  sound('loot')
                }
                pause()
              },
              pause,
            )
          },
    ) + (s.zone === 'arena' ? '<small>На арене действует сложность круга.</small>' : '')
  )
}
function legacyIntro() {
  menu(
    'Твоя история',
    () =>
      scroll(
        '<p>На причале появились три новых класса. Можно выбрать имя и облик, сохранив все постройки, вещи и задания.</p>' +
          full('Выбрать героя', adopt, true) +
          full('Пока играть за Пипа', () => {
            s.gates.push('heroLater')
            g.save()
            close()
            toast('Выбор героя доступен в дневнике')
          }),
      ),
    { fixed: true },
  )
}
function adopt() {
  if (s.hero) return
  chooseHero(
    { menu, scroll, full, btn, opts, sound },
    (draft) => {
      const original = structuredClone(s)
      if (!createHero(s, draft)) return
      slots[slot].legacy = original
      const discovered = g.objs.filter((o) => !o.hidden).map((o) => o.key)
      g.objs = objects(s)
      for (const o of g.objs) if (discovered.includes(o.key)) o.hidden = false
      close()
      g.save()
      if (s.zone === 'festival' && s.step === 1 && !s.hero.mark) choosePie()
      else toast(playerName(s) + ' · ' + profession(s).name)
    },
    s,
  )
}
function newHero(index) {
  chooseHero({ menu, scroll, full, btn, opts, sound }, (draft) => {
    const state = fresh()
    if (!createHero(state, draft)) return
    const play = () => begin(state, index)
    if (slots[index].current || slots[index].corrupt)
      confirmBox(
        'Заменить историю?',
        'Будет заменено прохождение № ' +
          (index + 1) +
          ' · ' +
          playerName(slots[index].current) +
          '. Остальные герои останутся.',
        play,
        selectSlot,
      )
    else play()
  })
}
function selectSlot() {
  menu('Мои герои', () =>
    scroll(
      slots
        .map(({ current, corrupt }, i) => {
          if (!current)
            return full(
              (corrupt ? 'Повреждённая история' : 'Новый герой') + ' · ' + (i + 1),
              () => newHero(i),
              !corrupt,
            )
          return (
            '<div class="savedHero"><div>' +
            idCard(current) +
            '</div><small>' +
            difficulties[mode(current)].name +
            ' · ' +
            objectiveSummary(current) +
            '</small>' +
            '<div class="turns">' +
            btn('Новая игра', () => newHero(i)) +
            btn(
              i === slot ? 'Продолжить' : 'Играть',
              () => {
                if (active && i === slot) close()
                else begin(current, i)
              },
              'sun',
            ) +
            '</div></div>'
          )
        })
        .join('') +
        '<small>Три независимых прохождения на этом устройстве. Копию выбранной истории можно скачать в настройках.</small>',
    ),
  )
}
function objectiveSummary(data) {
  const pages = history(data)
  return pages.at(-1).title
}
