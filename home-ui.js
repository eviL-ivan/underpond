import {
  cottage,
  guests,
  needsGuest,
  invite,
  finishTea,
  pieces,
  locked,
  finishLock,
  finishes,
  roofs,
  rugs,
  arrange,
  estimate,
  supply,
  furnish,
  personalRoom,
  atSquare,
  squares,
  pieceAt,
  scenes,
} from './cottage.js'
import { image, spritePos, facade, drawPiece, carpet } from './cottage-art.js'
import { roomBackdrop, drawDecor } from './rooms.js'
import { hp } from './rules.js'
import { labels } from './content.js'
import { fishIcon } from './fishing.js'

const ids = Object.keys(pieces)
export function houseBadge(front = 0) {
  return (
    '<i class="cottageIcon" aria-hidden="true" style="background-position:' + spritePos(front, 2) + '"></i>'
  )
}
function furnitureIcon(k) {
  return (
    '<i class="decorIcon" aria-hidden="true" style="background-position:' +
    spritePos(ids.indexOf(k), 4) +
    '"></i>'
  )
}
function material(id) {
  return { coins: 'Золото', cBar: 'Слиток', copper: 'Медь' }[id] || labels[id]
}
function price(cost) {
  return Object.entries(cost)
    .map(([k, n]) => material(k) + ' ×' + n)
    .join(' · ')
}
function preview(canvas, room, front) {
  const { home: h } = room
  const [l, top, w, height] = room.floor.rect
  const paint = () => {
    if (!canvas.isConnected) return
    const c = canvas.getContext('2d')
    if (front) {
      c.setTransform(6, 0, 0, 6, canvas.width / 2, canvas.height - 21)
      c.clearRect(-50, -100, 100, 110)
      facade(c, h.front, 2)
      return
    }
    c.setTransform(
      canvas.width / w,
      0,
      0,
      canvas.height / height,
      (-l * canvas.width) / w,
      (-top * canvas.height) / height,
    )
    roomBackdrop(c, room, l, top, w, height)
    for (const o of room.objects) {
      if (o.type === 'guest') continue
      c.save()
      c.translate(o.x * 24, o.y * 24)
      c.scale(1.45, 1.45)
      if (o.piece) drawPiece(c, o.piece, 1, h.lights)
      else {
        c.translate(0, -5)
        drawDecor(c, o, 1)
      }
      c.restore()
    }
  }
  paint()
  for (const key of front ? ['homestead'] : [room.sheet, 'keepsakes']) {
    const im = image(key)
    if (!im.complete) im.addEventListener('load', paint, { once: true })
  }
}
function editHouse(g, ui) {
  const { s } = g
  let draft = structuredClone(cottage(s)),
    tab = 'items',
    selected = '',
    message = '',
    pay = false
  const history = []
  ui.menu('Мой домик', () => '<div id="designer"></div>')
  const el = document.getElementById('designer')
  const placed = (k) => Object.hasOwn(draft.layout, k)
  const remember = () => {
    history.push(structuredClone(draft))
    if (history.length > 60) history.shift()
  }
  const control = (key, label, cls = '', attrs = '') =>
    '<button type="button" class="' + cls + '" data-home="' + key + '" ' + attrs + '>' + label + '</button>'
  function stage(room) {
    if (tab === 'front')
      return '<div class="exteriorPreview"><canvas width="600" height="600"></canvas></div>'
    const [l, t, w, h] = room.floor.rect
    const targets =
      tab !== 'items'
        ? ''
        : squares
            .map((i) => {
              const k = pieceAt(draft, i),
                { x, y } = atSquare(i, draft.wall)
              const pos = 'left:' + (100 * (x * 24 - l)) / w + '%;top:' + (100 * (y * 24 - 27 - t)) / h + '%'
              if (!k && !selected) return ''
              return control(
                'slot/' + i,
                k ? '' : '+',
                'spot ' + (k === selected ? 'picked' : k ? 'placed' : 'open'),
                'style="' +
                  pos +
                  '" aria-label="' +
                  (k ? pieces[k].name : 'Свободное место') +
                  ' · ' +
                  (i + 1) +
                  '"',
              )
            })
            .join('')
    return (
      '<div class="dollhouse" style="--ratio:' +
      w / h +
      '"><canvas width="' +
      w * 2 +
      '" height="' +
      h * 2 +
      '"></canvas>' +
      targets +
      '</div>'
    )
  }
  function catalog() {
    if (tab === 'items')
      return (
        '<div class="decorList">' +
        ids
          .map((k) => {
            const item = pieces[k],
              needs = locked(s, k)
            const mark = needs ? '?' : placed(k) ? '✓' : item.cost && !draft.made.includes(k) ? '✦' : ''
            return control(
              'piece/' + k,
              furnitureIcon(k) + '<span>' + item.name + '</span>' + (mark ? '<b>' + mark + '</b>' : ''),
              'choice ' + (needs ? 'locked ' : '') + (selected === k ? 'chosen' : ''),
              'aria-pressed="' + (selected === k) + '"',
            )
          })
          .join('') +
        '</div>'
      )
    function swatches(key, options, visual) {
      return (
        '<div class="swatches ' +
        key +
        '">' +
        options
          .map((name, i) => {
            const lock = finishLock(s, key, i)
            return control(
              key + '/' + i,
              visual(i) + '<span>' + name + '</span>' + (lock ? '<b>?</b>' : ''),
              'choice ' + (lock ? 'locked ' : '') + (draft[key] === i ? 'chosen' : ''),
              'aria-pressed="' + (draft[key] === i) + '"',
            )
          })
          .join('') +
        '</div>'
      )
    }
    if (tab === 'front') return swatches('front', roofs, (i) => houseBadge(i))
    return (
      swatches('wall', finishes, (i) => '<img alt="" src="./assets/' + scenes[i].sheet + '.webp">') +
      swatches('rug', rugs, (i) => '<canvas data-rug="' + i + '" width="144" height="94"></canvas>') +
      control(
        'lights',
        draft.lights ? '✦ Гирлянда горит' : '✧ Зажечь гирлянду',
        'garland',
        'aria-pressed="' + draft.lights + '"',
      )
    )
  }
  function render(reset = false) {
    const scroll = reset ? 0 : el.querySelector('.choices')?.scrollTop || 0
    const focus = document.activeElement?.dataset.home
    const bill = estimate(s, draft),
      cost = Object.entries(bill)
    const enough = cost.every(([key, n]) => supply(s, key) >= n)
    const picked = pieces[selected]
    const help =
      message ||
      (picked
        ? (picked.cost && !draft.made.includes(selected) ? price(picked.cost) + ' · ' : '') +
          (placed(selected) ? picked.name + ' · Переместить' : 'Нажми на «+»')
        : tab === 'items'
          ? 'Выбери вещь или перетащи её в комнате'
          : tab === 'front'
            ? roofs[draft.front] + ' · Вид с улицы'
            : finishes[draft.wall] + ' · ' + rugs[draft.rug])
    const room = personalRoom({ cottage: draft, gates: s.gates })
    const saveText = !enough
      ? 'Не хватает'
      : pay
        ? 'Создать и сохранить'
        : cost.length
          ? 'Создать…'
          : 'Сохранить'
    const expense = cost
      .map(
        ([key, n]) =>
          '<span class="' +
          (supply(s, key) < n ? 'short' : '') +
          '">' +
          material(key) +
          ' ' +
          supply(s, key) +
          '/' +
          n +
          '</span>',
      )
      .join(' ')
    el.innerHTML =
      '<div class="layoutPreview"><div class="homeStage">' +
      stage(room) +
      '</div><div class="designTip"><span role="status">' +
      help +
      '</span>' +
      (picked && placed(selected) ? control('remove', 'Убрать') : '') +
      '</div></div>' +
      '<div class="samples"><div class="designTabs">' +
      [
        ['items', 'Мебель'],
        ['wall', 'Отделка'],
        ['front', 'Фасад'],
      ]
        .map(([key, title]) =>
          control('tab/' + key, title, tab === key ? 'sun' : '', 'aria-pressed="' + (tab === key) + '"'),
        )
        .join('') +
      '</div><div class="choices">' +
      catalog() +
      '</div>' +
      (expense
        ? '<div class="bill">' + (pay ? 'Списать · ' + price(bill) : 'Есть / нужно · ' + expense) + '</div>'
        : '') +
      '<div class="homeSave">' +
      control('undo', pay ? 'Назад' : 'Отменить ход', '', !history.length && !pay ? 'disabled' : '') +
      control('save', saveText, 'sun', enough ? '' : 'disabled') +
      '</div></div>'
    preview(el.querySelector('.homeStage canvas'), room, tab === 'front')
    for (const canvas of el.querySelectorAll('[data-rug]')) {
      const c = canvas.getContext('2d')
      c.translate(72, 47)
      carpet(c, +canvas.dataset.rug)
      if (!+canvas.dataset.rug) {
        c.fillStyle = '#956843'
        c.fillRect(-28, -4, 56, 8)
      }
    }
    el.querySelector('.choices').scrollTop = scroll
    if (focus) el.querySelector('[data-home="' + focus + '"]')?.focus({ preventScroll: true })
  }
  function choose(k) {
    message = locked(s, k)
    selected = message || selected === k ? '' : k
  }
  function move(k, index) {
    if (index === draft.layout[k]) return
    remember()
    if (!arrange(draft, k, index)) {
      history.pop()
      message = 'Сначала найди свободное место или убери вещь'
      return
    }
    message = index === null ? 'Вещь в коллекции' : pieces[k].name + ' · На месте!'
    selected = ''
    ui.sound('lily1')
  }
  function run(action) {
    const [op, key] = action.split('/'),
      i = Number(key)
    message = ''
    if (op === 'save') {
      if (!pay && Object.keys(estimate(s, draft)).length) {
        pay = true
        return render()
      }
      if (!furnish(s, draft)) {
        message = draft.guest ? 'Сначала допей чай с гостем' : 'Проверь, хватает ли материалов'
        pay = false
        return render()
      }
      ui.close()
      g.refreshCottage()
      ui.toast('Домик обустроен')
      ui.sound('lily2')
      g.fx('heart', g.p, 1)
      return
    }
    if (op === 'undo') {
      if (!pay && history.length) draft = history.pop()
      selected = ''
    } else if (op === 'tab') {
      tab = key
      selected = ''
    } else if (op === 'piece') choose(key)
    else if (op === 'remove' && selected) move(selected, null)
    else if (op === 'slot') {
      const here = pieceAt(draft, i)
      if (selected && selected !== here) move(selected, i)
      else if (here) choose(here)
    } else if (op === 'lights') {
      remember()
      draft.lights = !draft.lights
    } else if (['wall', 'front', 'rug'].includes(op)) {
      message = finishLock(s, op, i)
      if (!message && draft[op] !== i) {
        remember()
        draft[op] = i
      }
    }
    pay = false
    render(op === 'tab')
  }
  // Keep scrolling in the catalogue native. Dragging starts only inside the room.
  let drag
  el.onpointerdown = (e) => {
    const b = e.target.closest('.spot.placed,.spot.picked')
    if (!b || !e.isPrimary || e.button !== 0) return
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      k: pieceAt(draft, +b.dataset.home.split('/')[1]),
      b,
    }
    b.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return
    if (!drag.active) {
      drag.active = true
      selected = drag.k
      message = ''
      // Capture on the persistent wrapper before replacing the stage.
      el.setPointerCapture(e.pointerId)
      render()
      el.insertAdjacentHTML('beforeend', '<div class="inHand">' + furnitureIcon(drag.k) + '</div>')
    }
    const ghost = el.querySelector('.inHand')
    ghost.style.left = e.clientX + 'px'
    ghost.style.top = e.clientY + 'px'
  }
  el.onpointercancel = () => {
    drag = null
    render()
  }
  el.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const { active, k } = drag
    drag = null
    if (!active) return
    const dest = document.elementFromPoint(e.clientX, e.clientY)?.closest('.spot')
    if (dest) {
      pay = false
      move(k, +dest.dataset.home.split('/')[1])
    }
    render()
  }
  el.onclick = (e) => {
    const key = e.target.closest('button')?.dataset.home
    if (key) {
      ui.sound('tap')
      run(key)
    }
  }
  render()
}

export function cottageAction(g, key, ui) {
  const { s } = g,
    h = cottage(s)
  const { menu, btn, scroll, full, dialog, close, sound, toast } = ui
  const edit = () => editHouse(g, ui)
  if (key === 'desk') return edit()
  if (key === 'guest' && h.guest) {
    const id = h.guest,
      guest = guests[id]
    return dialog(
      guest.chat.map((text) => [guest.name, text]),
      () => {
        const first = finishTea(s, id)
        g.refreshCottage()
        g.fx('heart', g.p, 1.3)
        sound('lily2')
        if (first) {
          const gift = ids.find((k) => pieces[k].gift === id)
          const art = gift ? furnitureIcon(gift) : '<canvas id="teaRug" width="144" height="94"></canvas>'
          menu('Подарок к чаю', () =>
            scroll(
              '<div class="teaReward">' +
                art +
                '<strong>' +
                guest.present +
                '</strong></div><p>' +
                guest.memory +
                '</p>' +
                full('Обустройство', edit, true) +
                full('Открыть дневник', ui.diary),
            ),
          )
          if (!gift) {
            const c = document.getElementById('teaRug').getContext('2d')
            c.translate(72, 47)
            carpet(c, 4)
          }
        } else toast('До следующего чаепития!')
      },
    )
  }
  if (key === 'tea') {
    if (h.guest) {
      close()
      g.towards(g.objs.find((o) => o.type === 'guest'))
      return
    }
    return menu('Чаепитие · ' + h.visits.length + '/4', () =>
      scroll(
        '<p>Накрой стол и приготовь для гостя любимую вещь. После первого чаепития останутся подарок и запись в дневнике.</p>' +
          Object.entries(guests)
            .map(([id, guest]) => {
              const why = needsGuest(s, h, id)
              return (
                '<div class="teaGuest"><img alt="" src="' +
                ui.portrait(id) +
                '"><div><strong>' +
                guest.name +
                '</strong><small>' +
                (why || (h.visits.includes(id) ? '♥ Уже в дневнике' : 'Подарок · ' + guest.present)) +
                '</small></div>' +
                (id === 'dot' && s.zone !== 'festival' && s.end < 0
                  ? ''
                  : btn(
                      why ? 'Декор' : 'Позвать',
                      why
                        ? edit
                        : () => {
                            if (!invite(s, id)) return
                            g.refreshCottage()
                            close()
                            sound('lily1')
                            toast(guest.name + ' ждёт у стола')
                          },
                      why ? '' : 'sun',
                    )) +
                '</div>'
              )
            })
            .join('') +
          full('Обустроить домик', edit),
      ),
    )
  }
  if (key === 'books') return ui.diary()
  if (key === 'basket') return ui.friends(true)
  const at = g.objs.find((o) => o.piece === key) || g.p
  if (key === 'bed' || key === 'sofa') {
    s.hp = hp(s)
    g.save()
    g.fx('heart', at, 1.3)
    sound('lily1')
    return toast('Сладкий сон · Здоровье восстановлено')
  }
  if (key === 'tank')
    return menu('Мой аквариум', () =>
      scroll(
        Object.entries(s.catchbook)
          .filter(([, v]) => v.total)
          .sort((a, b) => b[1].best - a[1].best)
          .map(
            ([id, v]) =>
              '<div class="teaGuest">' +
              fishIcon(id) +
              '<div>' +
              labels[id] +
              '<small>Поймано · ' +
              v.total +
              ' &nbsp; Рекорд · ' +
              v.best +
              ' г</small></div></div>',
          )
          .join(''),
      ),
    )
  if (key === 'fire' || key === 'moon') {
    const updated = furnish(s, { ...h, lights: !h.lights })
    if (updated) g.refreshCottage()
    sound('tap')
    return toast(!h.lights ? 'В доме тепло и светло' : 'Время зажигать звёзды')
  }
  if (key === 'plant' || key === 'maple') {
    g.fx('heart', at, 1.4)
    sound('lily0')
    return toast(key === 'maple' ? 'Клён прошелестел «аригато»' : 'На листике проклюнулся крохотный завиток')
  }
  if (key === 'music' || key === 'box') {
    for (const [i, n] of (key === 'music' ? [0, 1, 2, 1, 0] : [2, 0, 1, 2, 2, 1]).entries())
      setTimeout(() => {
        if (g.inside?.id === 'cottage') {
          sound('lily' + n)
          g.fx('music', at, 0.9)
        }
      }, i * 235)
    return toast(key === 'music' ? 'Бабушкина пластинка' : 'Вальс двух лягушат')
  }
  const tales = {
    scope: 'На Луне я разглядел маленькую лягушку. У неё тоже есть телескоп. Мы по очереди машем лапкой.',
    ramen: 'Вместо мелочи из автомата выпала записка Юдзу. «Добавь к бульону одну тихую ноту».',
    trophy: 'Если поднести кубок к уху, слышно, как Улитка Звонка разучивает новую песню.',
  }
  if (tales[key]) dialog([['Пип', tales[key]]])
}
