import {
  skins,
  features,
  faceLocks,
  choices,
  defaultFace,
  roles,
  difficulties,
  leads,
  playerName,
  cleanName,
  mode,
  keepsake,
} from './hero.js'
import { previewHero, portrait } from './art.js'
import { blue } from './trials.js'
import { title } from './world.js'
export function idCard(s) {
  const hero = s.hero
  return (
    '<img alt="" src="' +
    portrait(blue(s) ? 'twin' : 'pip', s.hat, hero) +
    '"><span><strong>' +
    playerName(s) +
    (hero ? ' · ' + roles[hero.role].name : '') +
    '</strong><small>Ур. ' +
    s.level +
    ' · ' +
    title(s) +
    '</small></span>'
  )
}
export function animateCard(canvas, hero, opts, s) {
  const start = performance.now()
  function frame(time) {
    if (!canvas.isConnected) return
    previewHero(canvas, hero, opts.calm ? 0 : (time - start) / 1000, s?.hat, !!s && blue(s))
    if (!opts.calm) requestAnimationFrame(frame)
  }
  frame(start)
}
const palette = () =>
  '<div class="paints" role="group" aria-label="Окрас">' +
  skins
    .map(
      ([name, color]) => '<button aria-label="' + name + '" style="--paint:' + color + '"><i></i></button>',
    )
    .join('') +
  '</div>'
const preview =
  '<div class="heroArt"><canvas width="112" height="80" aria-label="Герой на кувшинке"></canvas>'
export function mirror(ui, hero, s, save, back) {
  const { menu, scroll, full, btn, opts, sound } = ui
  const draft = { ...hero, face: { ...defaultFace(), ...hero.face } }
  const rows = Object.entries(features)
  const locks = Object.values(faceLocks(s)).filter(Boolean)
  menu(
    'Мордочка',
    () =>
      scroll(
        preview +
          '</div>' +
          palette() +
          rows
            .map(
              ([key, [name]]) =>
                '<div class="trait"><strong>' +
                name +
                '</strong><div><button aria-label="' +
                name +
                ' назад">‹</button><span id="trait-' +
                key +
                '" aria-live="polite"></span><button aria-label="' +
                name +
                ' вперёд">›</button></div></div>',
            )
            .join('') +
          (locks.length
            ? '<small class="faceLocks">Ещё можно открыть<br>' + locks.join('<br>') + '</small>'
            : ''),
      ) +
      '<div class="mirrorActions">' +
      btn('Отмена', back) +
      btn('Готово', () => save(draft), 'sun') +
      '</div>',
    { fixed: true },
  )
  const panel = document.querySelector('#layer .panel')
  panel.classList.add('creator', 'mirror')
  const canvas = panel.querySelector('canvas'),
    dots = panel.querySelectorAll('.paints button')
  function draw() {
    dots.forEach((b, i) => b.setAttribute('aria-pressed', String(i === draft.skin)))
    for (const [key, values] of rows)
      panel.querySelector('#trait-' + key).textContent = values[1 + draft.face[key]]
    if (opts.calm) previewHero(canvas, draft, 0, s?.hat, !!s && blue(s))
  }
  dots.forEach(
    (b, i) =>
      (b.onclick = () => {
        draft.skin = i
        draw()
        sound('hop')
      }),
  )
  panel.querySelectorAll('.trait button').forEach(
    (b, i) =>
      (b.onclick = () => {
        const [key] = rows[Math.floor(i / 2)]
        const n = choices(s, key)
        draft.face[key] = (draft.face[key] + (i % 2 ? 1 : -1) + n) % n
        draw()
        sound('lily' + (i % 3))
      }),
  )
  draw()
  animateCard(canvas, draft, opts, s)
}
export function chooseHero(
  ui,
  done,
  existing = null,
  draft = { name: 'Пип', role: 'singer', skin: 0, mode: 1, face: defaultFace() },
) {
  const { menu, scroll, full, opts, sound } = ui
  const classes = Object.keys(roles)
  menu(
    existing ? 'Твой герой' : 'Новый герой',
    () =>
      scroll(
        preview +
          '<button id="mirror">Мордочка</button></div>' +
          '<div class="identity"><label>Имя<input id="heroName" value="Пип" maxlength="24" autocomplete="off" placeholder="Пип" spellcheck="false"></label>' +
          palette() +
          '</div>' +
          '<div class="roleGrid" role="group" aria-label="Класс">' +
          classes.map((k) => '<button>' + roles[k].name + '</button>').join('') +
          '</div>' +
          '<div id="origin" aria-live="polite"></div>' +
          '<label class="modeLine">Сложность<select id="initialMode">' +
          difficulties
            .map(
              (d, i) =>
                '<option value="' + i + '"' + (i === 1 ? ' selected' : '') + '>' + d.name + '</option>',
            )
            .join('') +
          '</select></label>' +
          '<small id="weather" aria-live="polite"></small>' +
          (existing ? '<small>Класс и имя выбираются один раз. Весь прогресс останется у тебя.</small>' : ''),
      ) +
      full(
        existing ? 'Сохранить героя' : 'На праздник!',
        () => {
          draft.name = cleanName(input.value)
          done(draft)
        },
        true,
      ),
  )
  const panel = document.querySelector('#layer .panel')
  panel.classList.add('creator')
  const input = panel.querySelector('#heroName'),
    select = panel.querySelector('select')
  input.value = draft.name
  select.value = String(draft.mode)
  panel.querySelector('#mirror').onclick = () => {
    draft.name = cleanName(input.value)
    const resume = (next) => chooseHero(ui, done, existing, next)
    mirror(ui, draft, existing, resume, () => resume(draft))
  }
  const cards = panel.querySelectorAll('.roleGrid button'),
    dots = panel.querySelectorAll('.paints button')
  const canvas = panel.querySelector('canvas')
  function draw() {
    dots.forEach((b, i) => b.setAttribute('aria-pressed', String(i === draft.skin)))
    cards.forEach((b, i) => b.setAttribute('aria-pressed', String(classes[i] === draft.role)))
    const job = roles[draft.role]
    panel.querySelector('#origin').textContent = job.bio
    panel.querySelector('#weather').textContent =
      difficulties[draft.mode].hint + ' Улика · ' + leads[draft.mode].name + '.'
    canvas.setAttribute('aria-label', job.name + ' · ' + skins[draft.skin][0] + ' · ' + job.pack)
    if (opts.calm) previewHero(canvas, draft, 0, existing?.hat, !!existing && blue(existing))
  }
  dots.forEach(
    (b, i) =>
      (b.onclick = () => {
        draft.skin = i
        draw()
        sound('hop')
      }),
  )
  cards.forEach(
    (b, i) =>
      (b.onclick = () => {
        draft.role = classes[i]
        draw()
        sound('lily' + i)
      }),
  )
  select.onchange = () => {
    draft.mode = Number(select.value)
    draw()
  }
  input.onfocus = () => input.select()
  input.onblur = () => (input.value = cleanName(input.value))
  input.onkeydown = (e) => {
    if (e.key === 'Enter') input.blur()
  }
  draw()
  animateCard(canvas, draft, opts, existing)
}
export function difficultyMenu(s, { menu, scroll, btn, row, full }, choose, back) {
  const clue = keepsake(s)
  menu('Сложность истории', () =>
    scroll(
      '<small>Сложность арены выбирается отдельно. Задания, опыт и награды сохранятся.</small>' +
        difficulties
          .map((d, i) =>
            row(
              d.name,
              d.hint + (clue ? '' : ' Улика · ' + leads[i].name + '.'),
              btn(
                mode(s) === i ? '✓ Сейчас' : 'Выбрать',
                mode(s) === i ? null : () => choose(i),
                mode(s) === i ? 'sun' : '',
              ),
            ),
          )
          .join('') +
        '<p>' +
        (clue
          ? 'Твоя улика сохранена · ' + clue.name
          : 'После первой победы над Улиткой откроется своя зацепка для продолжения.') +
        '</p>' +
        full('Назад', back),
    ),
  )
}
