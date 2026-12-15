import { rank as fisherRank, recordCatch, biteWindow, canCast, atPier, chapter } from './guild.js'
import { shores, onShore } from './shores.js'
import { award, count, canFish } from './rules.js'
import { labels, fishTypes } from './content.js'

// Progress, tension and the moving target are normalized to the whole track.
export function castLine(s, rand = Math.random) {
  const trained = count(s, 'rod') > 0
  const roll = rand()
  let rank = !s.catchbook?.gudgeon
    ? 0
    : roll < 0.05 + (trained ? 0.11 : 0)
      ? 3
      : roll < 0.28 + (trained ? 0.12 : 0)
        ? 2
        : roll < 0.63
          ? 1
          : 0
  const local = onShore(s) && s.catchbook?.gudgeon && roll >= 0.63
  if (local) rank = 2
  const id = local
      ? s.zone === 'nursery'
        ? 'loach'
        : s.zone === 'beach'
          ? 'seahorse'
          : 'lantern'
      : fishTypes[rank],
    grams = Math.floor([70, 220, 450, 900][rank] * (1 + rand() * 1.75))
  return {
    id,
    rank,
    grams,
    phase: 'wait',
    t: 0,
    delay: 1.55 + rand() * 2.2,
    zone: 0.5,
    position: 0.43,
    width: (trained ? 0.415 : 0.34) - rank * 0.036 + (s.guild?.rep >= 25 ? 0.04 : 0),
    progress: 0.28,
    claimed: false,
    holding: false,
  }
}
export function hook(f) {
  if (f.phase === 'wait') {
    f.phase = 'early'
    return
  }
  if (f.phase !== 'bite') return
  f.phase = 'reel'
  // The press that sets the hook also pulls until the finger or key is released.
  f.holding = true
  f.t = 0
}
export function fishStep(f, dt, assist = false) {
  f.t += dt
  if (f.phase === 'wait' && f.t >= f.delay) {
    f.phase = 'bite'
    f.t = 0
  }
  if (f.phase === 'bite' && f.t > (assist ? 3.5 : 1.9)) f.phase = 'gone'
  if (f.phase !== 'reel') return
  let tempo = f.t * (1 + f.rank * 0.17) * (assist ? 0.68 : 1)
  f.zone = 0.5 + 0.204 * Math.sin(tempo * 1.52) + 0.07 * Math.sin(tempo * 3.1)
  f.position = Math.max(0, Math.min(1, f.position + (f.holding ? 0.57 : -0.42) * dt))
  f.inside = Math.abs(f.position - f.zone) <= f.width / 2
  f.progress = Math.min(1, Math.max(0, f.progress + dt * (f.inside ? 0.265 : assist ? -0.062 : -0.127)))
  if (f.progress >= 1) f.phase = 'catch'
  if (f.progress <= 0 || f.t > 35) f.phase = 'gone'
}
export function land(s, f) {
  if (f.phase !== 'catch' || f.claimed) return false
  f.claimed = true
  s.items[f.id] = count(s, f.id) + 1
  s.catchbook ??= {}
  const old = s.catchbook[f.id]
  s.catchbook[f.id] = { total: (old?.total || 0) + 1, best: Math.max(f.grams, old?.best || 0) }
  f.record = !!old && old.best < f.grams
  f.xp = (old ? 4 : 10) + f.rank * 3
  award(s, f.xp)
  return true
}
export const fishIcon = (id) =>
  id === 'seahorse'
    ? '<svg class="fishIcon" aria-hidden="true" viewBox="0 0 32 22"><path fill="#ff9179" stroke="#173c39" stroke-width="1.6" d="M12 5V2l4 2Q23 3 22 7l5 2-1 3-7-2 2 6q-6 10-12 1l4-3q-1 5 4 2l-3-3-6 1 3-4-3-4z"/><path fill="#173c39" d="M17 5h3v3h-3z"/></svg>'
    : '<svg class="fishIcon" aria-hidden="true" viewBox="0 0 32 22" fill="' +
      ['#f5c769', '#f98558', '#6cdabc', '#cf98ff', '#ffdc5a', '#ff9179', '#a7b3ff'][fishTypes.indexOf(id)] +
      '">' +
      (id === 'lantern' ? '<path fill="#fffb9b" stroke="#173c39" d="M20 5V1h9v4h-4V3h-3v2z"/>' : '') +
      '<path stroke="#173c39" stroke-width="2" d="M1 6h3l5 4 5-6h5V1h5v4l6 4v5l-6 4h-5v3h-5v-4l-5-4-5 4H1z"/><path fill="#fff3cd" d="M13 13h15v2H14zm3-7h4v2h-4z"/><path fill="#173c39" d="M24 8h3v3h-3zm-9 0h2v4h-2zm4-1h2v4h-2z"/></svg>'

export function fishing(s, { menu, btn, close, save, sound, opts, icon, price, trails, game, hall }) {
  if (!canFish(s) || !atPier(game)) return
  let f,
    prev = 0,
    raf,
    phase = ''
  const el = (id) => document.getElementById(id)
  menu(
    shores[s.zone] || 'Тихая заводь',
    () => `<div class="fishview">
 <div class="lake">
 <svg class="line" viewBox="0 0 600 400"><path id="string" fill="none" stroke="#fffacc" stroke-width="2"/><g id="float">
 <ellipse cy="9" rx="28" ry="6" fill="none" stroke="#c1ffff" stroke-width="3"/><path fill="#fffadd" d="M-9 0h18v10H-9z"/>
 <path fill="#ff543f" stroke="#963e3a" stroke-width="2" d="M-9 0v-10h6v-14h6v14h6V0z"/></g></svg>
 <div id="pull"></div></div>
 <div class="fishbody">
 <div class="fishInfo"><h3 id="fishTitle" aria-live="polite"></h3>
 <div id="track" hidden><div id="sweet"></div><div id="needle"></div></div>
 <div id="reelProgress" hidden><i></i></div>
 <p id="fishDesc"></p></div>
 <button id="fishAct" class="sun full"></button>
 <div id="fishFooter"></div></div></div>`,
  )
  el('layer').className = 'fishing ' + s.zone
  const button = el('fishAct'),
    footer = el('fishFooter')
  let albumReturn
  const life = new AbortController()
  const on = (t, name, fn) => t.addEventListener(name, fn, { signal: life.signal })
  const cast = () => {
    if (!canCast(game)) return
    f = castLine(s)
    sound('hop')
    phase = ''
    paint()
  }
  function press() {
    if (!f || ['gone', 'early', 'catch'].includes(f.phase)) {
      cast()
      return
    }
    if (f.phase === 'reel') {
      f.holding = true
      return
    }
    hook(f)
    sound(f.phase === 'reel' ? 'cast' : 'hurt')
    paint()
  }
  function release() {
    if (f) f.holding = false
  }
  on(button, 'pointerdown', (e) => {
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    press()
  })
  on(button, 'lostpointercapture', release)
  on(button, 'pointerup', release)
  on(button, 'pointercancel', release)
  on(window, 'blur', release)
  on(document, 'visibilitychange', release)
  on(window, 'keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) press()
    }
  })
  on(window, 'keyup', (e) => {
    if (e.code === 'Space') release()
  })
  on(button, 'click', (e) => {
    if (!e.detail && !e.pointerType) {
      press()
      release()
    }
  })
  function book() {
    cleanup()
    menu(
      'Рыбацкий альбом',
      () =>
        '<div class="scroll">' +
        fishTypes
          .map((id) => {
            const entry = s.catchbook?.[id]
            return (
              '<div class="row">' +
              fishIcon(id) +
              '<div>' +
              labels[id] +
              '<small>' +
              (entry
                ? 'Поймано ' + entry.total + ' • Рекорд ' + entry.best + ' г'
                : { lantern: shores.glade, seahorse: shores.beach, loach: shores.nursery }[id] ||
                  'Пока не поймана') +
              '</small></div><b>' +
              price[id] +
              ' ' +
              icon('shell') +
              '</b></div>'
            )
          })
          .join('') +
        '<p>Хвостик покупает улов на причале. Там же можно приготовить уху в печи.</p>' +
        btn(
          'К воде',
          () => {
            albumReturn = fishing(s, { menu, btn, close, save, sound, opts, icon, price, trails, game, hall })
          },
          'full sun',
        ) +
        '</div>',
    )
  }
  function paint() {
    const mode = f?.phase || 'ready'
    if (mode !== phase) {
      phase = mode
      const landed = mode === 'catch',
        reeling = mode === 'reel'
      const first = landed && !s.catchbook?.[f.id]
      if (landed && land(s, f)) {
        f.rep = recordCatch(s, first)
        save()
        sound('loot')
      }
      if (mode === 'bite') sound('loot')
      if (mode === 'gone') sound('hurt')
      const title = {
        ready:
          {
            nursery: 'Здесь живёт звёздный вьюн',
            beach: 'Здесь водятся морские коньки',
            glade: 'Огоньки под водой',
          }[s.zone] || 'На мостках у пруда',
        wait: 'Тише…',
        bite: 'Клюёт!',
        reel: 'Держи метку в зелёной зоне',
        early: 'Рановато!',
        gone: 'Уплыла!',
        catch: landed ? labels[f.id] + ' • ' + f.grams + ' г' : '',
      }
      const desc = {
        ready: 'Закинь удочку. Когда поплавок нырнёт, нажми «Подсечь».',
        wait: 'Поплавок покачивается. Дождись всплеска.',
        bite: 'Зажми кнопку, чтобы подсечь и сразу начать тянуть.',
        reel: 'Зажми — вправо. Отпусти — влево.',
        early: 'Рыбка только присматривалась. Дождись сигнала «Клюёт!».',
        gone: 'Бывает и так. В пруду ещё много рыбы!',
        catch: landed
          ? (f.rep ? '+' + f.rep + ' ★ · ' : '') +
            (f.record ? 'Новый рекорд! ' : '') +
            'В рюкзаке • +' +
            f.xp +
            ' опыта • ' +
            price[f.id] +
            (price[f.id] === 4 || price[f.id] === 24 ? ' ракушки' : ' ракушек')
          : '',
      }
      el('fishTitle').textContent = title[mode]
      el('fishDesc').textContent = desc[mode]
      el('track').hidden = el('reelProgress').hidden = !reeling
      el('pull').innerHTML = landed ? fishIcon(f.id) : mode === 'bite' ? '!' : ''
      el('pull').hidden = !landed && mode !== 'bite'
      const show = ['wait', 'bite', 'reel'].includes(mode)
      el('string').style.display = el('float').style.display = show ? '' : 'none'
      button.textContent =
        { ready: 'Забросить', wait: 'Ждём поклёвку…', bite: 'Подсечь!', reel: 'Тянуть' }[mode] ||
        'Забросить ещё'
      button.dataset.mode = mode
      footer.innerHTML = show
        ? '<small>' + (s.items.rod ? 'Медная удочка' : 'Удочка из камыша') + '</small>'
        : btn('Альбом  ' + Object.keys(s.catchbook || {}).length + '/' + fishTypes.length, book, 'album') +
          btn(
            chapter(s) === 2 ? 'Сеть!' : 'Гильдия',
            () => {
              cleanup()
              hall()
            },
            'album',
          )
    }
    if (['ready', 'gone', 'early', 'catch'].includes(phase)) {
      const { wait, remaining } = biteWindow(s)
      const message = wait
        ? 'Стая вернётся через ' + wait + ' с'
        : (f ? 'Забросить ещё' : 'Забросить') + ' · ' + remaining
      if (button.textContent !== message) {
        button.disabled = !!wait
        button.textContent = message
        if (phase === 'ready')
          el('fishDesc').textContent = wait
            ? 'Стая ушла на глубину. Пока можно сменить берег или заглянуть в гильдию.'
            : 'У мостков ' +
              remaining +
              ' из ' +
              (fisherRank(s) >= 1 ? 3 : 2) +
              ' рыбок. Подсекай, когда поплавок нырнёт.'
      }
    }
    if (!f) return
    if (phase === 'reel') {
      el('sweet').style.left = (f.zone - f.width / 2) * 100 + '%'
      el('sweet').style.width = f.width * 100 + '%'
      el('needle').style.left = f.position * 100 + '%'
      el('reelProgress').firstElementChild.style.width = f.progress * 100 + '%'
      el('needle').classList.toggle('inside', f.inside)
    }
    if (['wait', 'bite', 'reel'].includes(phase)) {
      const a = phase === 'wait' ? Math.min(1, f.t * 2.35) : 1
      const x = 300 + (phase === 'reel' ? f.position * 120 + 62 : 122) * a
      const y =
        47 +
        236 * a -
        Math.sin(a * Math.PI) * 90 +
        (phase === 'bite' ? 26 : 0) +
        (opts.calm ? 0 : Math.sin(f.t * (phase === 'bite' ? 23 : 4)) * 6)
      el('string').setAttribute('d', 'M300 47 Q' + (x + 3) + ' 105 ' + x + ' ' + (y - 14))
      el('float').setAttribute('transform', 'translate(' + x + ' ' + y + ')')
    }
  }
  function update(t) {
    if (!button.isConnected) {
      cleanup()
      return
    }
    let dt = prev ? Math.min(0.066, (t - prev) / 1000) : 0
    prev = t
    if (f && !document.hidden) fishStep(f, dt, opts.slow)
    paint()
    raf = requestAnimationFrame(update)
  }
  function cleanup() {
    albumReturn?.()
    life.abort()
    cancelAnimationFrame(raf)
  }
  paint()
  raf = requestAnimationFrame(update)
  return cleanup
}
