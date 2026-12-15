import {
  ports,
  afloat,
  hasBoat,
  chapter,
  points,
  ranks,
  rank,
  signUp,
  mend,
  resolveStory,
  voyage,
  sail,
  dock,
  makeNet,
  traceNet,
  rotate,
  biteWindow,
  limit,
} from './guild.js'
import { personal } from './hero.js'
import { canFish, craft, cost, count } from './rules.js'
import { objects } from './world.js'
import { labels } from './content.js'
import { fishIcon } from './fishing.js'

const art = { home: 'dock', glade: 'glade', beach: 'beach', nursery: 'nursery' }
const names = ['Письмо на чешуе', 'Серебряная чешуйка', 'Девять узлов', 'Остров мальков', 'Голос стаи']
const words = [
  'Плюх нашёл на берегу письмо без чернил. Только мокрый след крошечного хвоста. «Пип, в этом году косяк так и не вернулся домой. Поможешь?»',
  '«Присмотрись к следующей рыбке. Если на чешуе проступит узор, сделай оттиск на этом листке». Поймай любую рыбку у мостков.',
  'На бумаге проступила карта! Вместо реки на ней девять петель. Плюх вздыхает. «Старая сеть перегородила протоку. Расплетём её вместе?»',
  'В последней петле дрожит золотая икринка. На карте проступает остров. Построй лодку на Лягушачьем причале, доплыви до Острова мальков и отыщи Искорку.',
]
const endings = {
  lantern:
    'На берегу зажёгся тёплый маячок. По ночам Искорка ведёт за ним стайку к острову. Плюх впервые за лето спокойно спит.',
  garden:
    'Из старой сети вырос сад кувшинок. Под каждым листом спрятался крошечный малёк. Теперь Плюх носит в лодке мешочек семян.',
}
const hero = (k) => '<img alt="" class="waterArt" src="./assets/' + art[k] + '.webp">'
export function waterMenus(g, { menu, scroll, full, btn, row, sound, opts, walkTo, close, trails, bag }) {
  const s = g.s
  function hall() {
    const n = chapter(s),
      next = ranks[rank(s) + 1],
      rep = points(s)
    menu('Гильдия рыбаков', () => {
      let html =
        hero(n >= 3 ? 'nursery' : 'glade') +
        '<div class="guildBar"><strong>' +
        ranks[rank(s)][1] +
        '</strong><b>★ ' +
        rep +
        '</b></div>' +
        '<progress class="respect" aria-label="Репутация" value="' +
        rep +
        '" max="' +
        (next?.[0] || 45) +
        '"></progress>' +
        '<small>' +
        (next ? 'До звания «' + next[1] + '» ещё ' + (next[0] - rep) : 'Все звания получены') +
        '</small>' +
        '<h3>' +
        names[n] +
        '</h3><p>' +
        (n === 4 ? endings[s.guild.ending] : personal(s, words[n])) +
        '</p>'
      if (!canFish(s))
        html += full('За удочкой к Плюху', () => (s.zone === 'glade' ? walkTo('angler') : trails()), true)
      else if (n === 0)
        html += full(
          'Вступить в гильдию',
          () => {
            if (signUp(s)) {
              sound('loot')
              g.save()
            }
            hall()
          },
          true,
        )
      else if (n === 1) html += full('К мосткам', () => walkTo('fishing'), true)
      else if (n === 2) html += full('Распутать сеть', net, true)
      else if (n === 3) {
        if (s.zone === 'nursery') html += full('К Искорке', () => walkTo('sparkfish'), true)
        else if (g.objs.some((o) => o.type === 'boat' || o.type === 'yard'))
          html += full(hasBoat(s) ? 'К лодке' : 'На верфь', () => walkTo(hasBoat(s) ? 'boat' : 'yard'), true)
        else
          html +=
            '<small>Закончи праздник и спустись через калитку на причал. Из поездки вернись через паузу.</small>'
      } else html += full('Распутать новую сеть', net)
      html +=
        '<h3>Звания и награды</h3>' +
        ranks
          .slice(1)
          .map(([threshold, name], i) =>
            row(
              (rep >= threshold ? '✓ ' : '') + name + ' · ' + threshold + ' ★',
              ['Три рыбки за подход к стае', 'Поплавок шире на 4% шкалы', 'Капитанская фуражка в гардеробе'][
                i
              ],
            ),
          )
          .join('') +
        '<small>Улов даёт 1 ★, новый вид приносит 3 ★. Первый рейс в каждый порт даёт 4 ★, каждые два буйка за рейс — ещё 1 ★.</small>'
      return scroll(html)
    })
  }
  function net() {
    const puzzle = makeNet(opts.random)
    let solved = false
    menu('Девять узлов', () =>
      scroll(
        '<p>Поворачивай узлы. Проведи золотую нить от катушки слева через все девять клеток к рыбке.</p>' +
          '<div class="net">' +
          puzzle.path
            .map((_, i) =>
              btn(
                '',
                () => {
                  if (!solved) {
                    puzzle.path[i] = rotate(puzzle.path[i])
                    sound('cast')
                    paint()
                  }
                },
                'knot',
                'Повернуть узел ' + (i + 1),
              ),
            )
            .join('') +
          '</div><p id="netText" aria-live="polite"></p>' +
          full('К гильдии', hall),
      ),
    )
    const tiles = document.querySelectorAll('.knot')
    function paint() {
      const { seen, won } = traceNet(puzzle)
      for (let i = 0; i < 9; i++) {
        const angle = [3, 6, 12, 9].indexOf(puzzle.path[i])
        const rotation = angle < 0 ? (puzzle.path[i] === 5 ? 0 : 90) : angle * 90
        const destination = i === (puzzle.bottom ? 6 : 8)
        tiles[i].innerHTML =
          '<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(' +
          rotation +
          ' 40 40)"><path d="M40 0V30Q40 40 ' +
          (angle < 0 ? '40 50V80' : '50 40H80') +
          '" stroke="' +
          (seen.has(i) ? '#ffd05b' : '#9edcd2') +
          '" stroke-width="9" fill="none"/></g><circle cx="40" cy="40" r="8" fill="' +
          (seen.has(i) ? '#fff3b7' : '#448d82') +
          '"/></svg>' +
          (i === 0 ? '<b>◉</b>' : destination ? fishIcon('gudgeon') : '')
        tiles[i].classList.toggle('joined', seen.has(i))
        tiles[i].classList.toggle('south', puzzle.bottom && destination)
        tiles[i].setAttribute(
          'aria-label',
          'Узел ' +
            (i + 1) +
            ' · ' +
            ['вверх', 'вправо', 'вниз', 'влево'].filter((_, j) => puzzle.path[i] & (1 << j)).join(' и ') +
            (seen.has(i) ? ' · соединён' : ''),
        )
      }
      solved = won
      let line = 'Нить проходит через ' + seen.size + ' из 9 узлов'
      if (won) {
        const first = mend(s)
        if (first) {
          g.save()
          sound('loot')
        } else sound('chirp')
        line = first ? 'Проход открыт! +12 ★ · В сети блестит икринка.' : 'Все узлы распутаны!'
      }
      document.getElementById('netText').textContent = line
    }
    paint()
  }
  function spark() {
    if (chapter(s) !== 3) return hall()
    menu('Искорка', () =>
      scroll(
        hero('nursery') +
          '<p>«Слышишь? Это не дождик. Это мои малыши стучат хвостиками. Они выросли за сетью и не знают дороги домой. Оставим им огонёк или вырастим укрытие здесь?»</p><small>Выбор навсегда изменит остров. Обе развязки дают 20 ★ и 15 ракушек.</small>' +
          full('Зажечь маячок', () => finish('lantern'), true) +
          full('Посадить кувшинки', () => finish('garden')),
      ),
    )
  }
  function finish(choice) {
    if (!resolveStory(s, choice)) return
    g.save()
    sound('loot')
    menu('Голос стаи', () =>
      scroll(
        hero('nursery') +
          '<p>' +
          endings[choice] +
          '</p><strong>+20 ★ · +15 ракушек · +25 опыта</strong>' +
          full('Посмотреть на остров', close, true) +
          full('Мои звания', hall),
      ),
    )
  }
  function port() {
    if (!hasBoat(s)) {
      const needed = Object.entries(cost(s, 'boat'))
      const ok = s.zone === 'home' && s.built.kiln && needed.every(([id, n]) => count(s, id) >= n)
      return menu('Лодочная верфь', () =>
        scroll(
          hero('home') +
            '<h3>Лодка «Кувшинка»</h3><p>Камышовый корпус, медное крепление и большой лист вместо паруса. На ней можно доплыть до Острова мальков.</p>' +
            needed.map(([id, n]) => row(labels[id], count(s, id) + ' из ' + n)).join('') +
            (!s.built.kiln ? '<small>Сначала поставь печь на причале.</small>' : '') +
            full(
              'Построить лодку',
              ok
                ? () => {
                    if (craft(s, 'boat')) {
                      g.objs = objects(s)
                      g.save()
                      sound('loot')
                      port()
                    }
                  }
                : null,
              true,
            ) +
            full('Открыть крафт', () => bag(1)) +
            full('Гильдия рыбаков', hall),
        ),
      )
    }
    if (!afloat(s)) return
    menu('Лодка «Кувшинка»', () =>
      scroll(
        '<small>Рейсов · ' +
          (s.guild?.voyages || 0) +
          '  ·  Выбери берег</small><div class="trails">' +
          ['nursery', 'home', 'glade', 'beach']
            .filter((k) => k !== s.zone)
            .map((k) => {
              const spot = biteWindow(s, Date.now(), k)
              const hint = !canFish(s)
                ? 'Исследовать берег'
                : spot.wait
                  ? 'Стая вернётся через ' + spot.wait + ' с'
                  : 'Рыбок у мостков · ' + spot.remaining + '/' + limit(s)
              return btn(
                '<img alt="" src="./assets/' +
                  art[k] +
                  '.webp"><span><strong>' +
                  ports[k] +
                  '</strong>' +
                  hint +
                  '</span>',
                () => start(k),
                'trail ' + (k === 'nursery' ? 'sun' : ''),
              )
            })
            .join('') +
          '</div>' +
          full('Гильдия рыбаков', hall),
      ),
    )
  }
  function start(dest) {
    menu(ports[dest], () =>
      scroll(
        hero(dest) +
          '<p>Веди лодку к золотым буйкам. Выбирай полосу касанием или стрелками. Если пропустишь буёк, всё равно доплывёшь.</p><small>За все шесть буйков — три ракушки. При выходе из рейса лодка останется на исходном берегу.</small>' +
          full('Отчалить', () => cross(dest), true) +
          full('Другой берег', port),
      ),
    )
  }
  function cross(dest) {
    const v = voyage(dest, opts.slow),
      arrows = ['Лево', 'Прямо', 'Право']
    menu(ports[dest], () =>
      scroll(
        '<div class="river"><canvas width="270" height="219" aria-label="Лодка на реке"></canvas><div class="buoyHint" aria-live="polite"></div></div><div class="steer">' +
          arrows.map((n, i) => btn(n, () => steer(i))).join('') +
          '</div><div class="guildBar"><b id="course"></b><span id="score"></span></div>',
      ),
    )
    const canvas = document.querySelector('.river canvas'),
      ctx = canvas.getContext('2d')
    const buttons = [...document.querySelectorAll('.steer button')]
    const cue = document.querySelector('.buoyHint'),
      counter = document.getElementById('course'),
      score = document.getElementById('score')
    function steer(i) {
      v.lane = Math.max(0, Math.min(2, i))
      buttons.forEach((b, j) => b.classList.toggle('sun', j === v.lane))
    }
    steer(1)
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect()
      steer(Math.floor(((e.clientX - r.left) * 3) / r.width))
    }
    function keys(e) {
      if (!canvas.isConnected || e.repeat) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        steer(v.lane + (e.key === 'ArrowLeft' ? -1 : 1))
      }
      if (['1', '2', '3'].includes(e.key)) steer(+e.key - 1)
    }
    window.addEventListener('keydown', keys)
    let last = 0
    function frame(t) {
      if (!canvas.isConnected) {
        window.removeEventListener('keydown', keys)
        return
      }
      const dt = Math.min(0.09, (t - last) / 1000)
      const hit = sail(v, !last || document.hidden ? 0 : dt)
      last = t
      if (hit !== undefined) sound(hit ? 'chirp' : 'cast')
      if (v.round === 6) {
        window.removeEventListener('keydown', keys)
        const reward = dock(s, v)
        if (!reward) return close()
        g.go(v.dest)
        sound('loot')
        g.ui.toast(
          'Буйки ' +
            v.score +
            '/6' +
            (reward.rep ? ' · +' + reward.rep + ' ★' : '') +
            (reward.coins ? ' · +3 ракушки' : ''),
        )
        return
      }
      const target = v.lanes[v.round]
      if (hit !== undefined || !cue.textContent) {
        cue.textContent = ['← Лево', '↑ Прямо', 'Право →'][target]
        counter.textContent = 'Буёк ' + (v.round + 1) + ' из 6'
        score.textContent = 'Собрано · ' + v.score
      }
      drawRiver(ctx, v, opts.calm)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  return { port, hall, spark, net }
}

// A low-resolution, three-lane stream. Only the approaching buoy is time-critical.
function drawRiver(c, v, calm) {
  const k = v.t / v.period,
    flow = calm ? 0 : Math.floor((v.round + k) * 137)
  function box(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function oval(x, y, w, h, col) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(Math.round(x), Math.round(y), w, h, 0, 0, Math.PI * 2)
    c.fill()
  }
  box(0, 0, 270, 219, '#16899d')
  for (let j = 0; j < 3; j++) {
    box(j * 90 + 2, 0, 86, 219, j === v.lane ? '#2badad' : '#219aa6')
    for (let i = 0; i < 24; i++)
      box(
        j * 90 + ((i * 137) % 76),
        ((i * 97 + flow) % 226) - 3,
        7 + (i % 6),
        2,
        i % 2 ? '#8bdfd9' : '#188d9c',
      )
  }
  for (let i = 0; i < 18; i++) {
    const x = i % 2 ? 267 - (i % 5) : i % 6,
      y = ((i * 53 + flow) % 255) - 18
    oval(x, y, 10, 8, '#105d68')
    oval(x, y - 2, 9, 7, '#71bd4f')
    box(x, y - 4, 9, 2, '#43964c')
    if (i % 4 === 0) {
      oval(x + 2, y - 5, 5, 3, '#ffb0ac')
      box(x, y - 7, 4, 3, '#fff6b8')
    }
  }
  const bx = 45 + v.lanes[v.round] * 90,
    by = 33 + k * 132
  oval(bx, by + 4, 18, 5, '#b2f6d5')
  oval(bx, by + 3, 14, 4, '#339996')
  box(bx - 1, by - 23, 2, 20, '#633736')
  box(bx, by - 25, 13, 7, '#ffaf3d')
  oval(bx, by - 3, 10, 8, '#744331')
  oval(bx, by - 4, 8, 7, '#ffbd3c')
  box(bx - 8, by - 6, 17, 4, '#fff6bc')
  const x = 45 + 90 * v.x,
    y = 177
  for (let d of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(x + d * (16 + i * 2), y + i * 6, 4, 5, '#d7fada')
    box(x + d * 21 - 2, y - 7, 4, 20, '#86442c')
    box(x + d * 21 - 4, y + 11, 8, 11, '#e99e54')
  }
  for (let [w, h, col] of [
    [19, 29, '#442e35'],
    [17, 27, '#f5aa55'],
    [13, 22, '#864432'],
  ])
    oval(x, y, w, h, col)
  box(x - 14, y + 11, 29, 4, '#ffbf6d')
  box(x - 1, y - 38, 3, 29, '#743b35')
  for (let i = 0; i < 20; i++) box(x + 1, y - 40 + i, i + 3, 1, i % 4 ? '#bce750' : '#81c34d')
  oval(x, y - 3, 12, 10, '#273b3a')
  oval(x, y - 3, 10, 9, '#b2ee52')
  for (let d of [-1, 1]) {
    oval(x + d * 6, y - 9, 5, 5, '#22343b')
    oval(x + d * 6, y - 10, 3, 3, '#daff86')
  }
  box(x - 10, y + 2, 21, 5, '#ffd164')
}
