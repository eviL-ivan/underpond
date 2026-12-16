import { phrase, answer, crystals, encore } from './chimes.js'
import { spritePos } from './cottage-art.js'
export function emblem(index) {
  return (
    '<i class="trailEmblem" aria-hidden="true" style="background-position:' + spritePos(index, 4) + '"></i>'
  )
}
export function concert(g, { menu, scroll, full, btn, sound, opts, close }) {
  const { s } = g
  const names = ['Первая пластинка', 'Песня вагонетки', 'Подземный вальс']
  function lobby(message = '') {
    const best = encore(s)
    menu('Песни шахты · ' + best + '/3', () =>
      scroll(
        '<div class="mineBanner">' +
          emblem(best ? 13 : 6) +
          '</div><p>' +
          (message ||
            'В патефоне блестит янтарная пластинка. Первая песня начинается в том порядке, в котором ты добыл кристаллы.') +
          '</p>' +
          '<small>' +
          (best
            ? 'Медовый ранец ждёт в гардеробе. Сыграй все три песни, чтобы зажечь его огоньки.'
            : 'За первую песню Клёпа подарит медовый ранец с бубенчиком.') +
          '</small>' +
          names
            .map((name, i) =>
              full(
                (i < best ? '✓ ' : '') + name + ' · ' + [4, 5, 7][i] + (i === 0 ? ' ноты' : ' нот'),
                i <= best ? () => play(i + 1) : null,
                i === best,
              ),
            )
            .join('') +
          (best ? full('Вернуться к прогулке', close) : ''),
      ),
    )
  }
  function play(level) {
    const round = phrase(s, level)
    let timer,
      showing = false,
      help = level === 1
    menu(names[level - 1], () =>
      scroll(
        '<div id="concert"><div class="melody" aria-label="Мелодия"></div>' +
          '<div class="chimeStatus" role="status"></div><div class="chimeKeys">' +
          crystals
            .map(
              (v, i) =>
                '<button data-tone="' +
                i +
                '" style="--stone:' +
                v.tint +
                '">' +
                emblem(8 + i) +
                '<span>' +
                v.shape +
                ' ' +
                v.sign +
                '</span></button>',
            )
            .join('') +
          '</div><div class="chimeOptions">' +
          btn('Повторить', listen) +
          btn('Подсказка', () => {
            help = !help
            paint()
          }) +
          '</div>' +
          '<small>Смотри на знаки и нажимай на кристаллы в том же порядке. Можно играть без звука и без спешки.</small></div>' +
          full('К пластинкам', () => lobby()),
      ),
    )
    const el = document.getElementById('concert')
    const keys = [...el.querySelectorAll('[data-tone]')]
    function paint(active = -1, notice = '') {
      el.querySelector('.melody').innerHTML = round.notes
        .map((n, i) => {
          const done = i < round.index,
            lit = i === active,
            show = done || lit || help
          return (
            '<span class="' +
            (lit ? 'noteOn' : done ? 'noteHit' : '') +
            '" style="--stone:' +
            crystals[n].tint +
            '">' +
            (show ? crystals[n].shape : '·') +
            '</span>'
          )
        })
        .join('')
      keys.forEach((b, i) => {
        b.disabled = showing
        b.classList.toggle('noteOn', round.notes[active] === i)
      })
      el.querySelector('.chimeStatus').textContent =
        notice || (showing ? 'Слушай и смотри…' : 'Твой ход · ' + round.index + '/' + round.notes.length)
      el.querySelector('.chimeOptions button:last-child').textContent = help ? 'Скрыть ноты' : 'Показать ноты'
    }
    function listen() {
      clearTimeout(timer)
      showing = true
      round.index = 0
      let i = 0
      const gap = opts.slow ? 1040 : 745
      function beat() {
        if (!el.isConnected) return
        if (i === round.notes.length) {
          showing = false
          paint()
          return
        }
        paint(i)
        sound('lily' + round.notes[i++])
        timer = setTimeout(() => {
          if (!el.isConnected) return
          paint()
          timer = setTimeout(beat, 180)
        }, gap - 180)
      }
      beat()
    }
    keys.forEach(
      (key, i) =>
        (key.onclick = () => {
          if (showing || round.done) return
          const state = answer(s, round, i)
          sound('lily' + i)
          if (state === 'next') return paint()
          if (state === 'retry') return paint(-1, 'Почти! Начни с первой ноты')
          if (state === 'prize') {
            g.save()
            g.fx('music', g.p, 1)
            sound('loot')
          }
          lobby(
            state === 'again'
              ? 'Где-то за водой крошечный хор попросил сыграть ещё раз.'
              : [
                  'Из трубы вылетела пчела и уронила на тебя крохотный рюкзак. На бирке вышито «От Клёпы и Жужи».',
                  'По рельсам покатилось второе эхо. За ним, постукивая в такт, пустая вагонетка.',
                  'В пещере зажглись все звёзды. Две из них поселились в твоём бубенчике!',
                ][level - 1],
          )
        }),
    )
    listen()
  }
  lobby()
}
