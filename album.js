import { views, pages, sketched, sketchCount, artistAt } from './sketches.js'
import { wearPack } from './hero.js'
import { gust } from './wind-art.js'
import { emblem } from './chime-ui.js'

export const albumLink = (s) =>
  emblem(15) +
  '<span>Альбом прогулок<small>Зарисовки · ' +
  sketchCount(s) +
  ' из ' +
  pages.length +
  '</small></span>'

function photo(id, found = true) {
  const v = views[id]
  return (
    '<span class="albumPhoto' +
    (found ? '' : ' albumClue') +
    '" style="background-image:url(./assets/' +
    id +
    '.webp);background-position:' +
    v.crop +
    '">' +
    (found
      ? '<canvas data-gust="' + id + '" width="196" height="164" aria-hidden="true"></canvas>'
      : '<b aria-hidden="true">?</b>') +
    '</span>'
  )
}
function illustrate() {
  for (const canvas of document.querySelectorAll('#layer [data-gust]')) {
    const c = canvas.getContext('2d')
    c.translate(98, 135)
    c.scale(3.7, 3.7)
    gust(c, canvas.dataset.gust, 1.3)
  }
}
export function openAlbum(g, { menu, scroll, full, btn, close }, start, first = false, back) {
  const s = g.s,
    n = sketchCount(s),
    complete = n === pages.length
  function equip(reopen) {
    if (!s.hero || n < artistAt || s.hero.pack === 'artist') return ''
    return full(
      'Надеть рюкзак художника',
      () => {
        if (wearPack(s, 'artist')) {
          g.save()
          g.ui.sound('lily2')
          reopen()
        }
      },
      true,
    )
  }
  function letter() {
    return '<div class="albumLetter"><strong>Письмо из кармана</strong><p>«Нашёл, где зимовать! У тебя дома под крышей. Там пахнет летом. Когда вернёшься, квакни мне. Я тоже научился! Твой Ветерок».</p></div>'
  }
  function show(id, justFound = false) {
    const v = views[id],
      found = sketched(s, id)
    menu(found ? v.title : 'Подсказка', () =>
      scroll(
        '<article class="albumPage">' +
          photo(id, found) +
          '<small>' +
          v.place +
          ' · ' +
          (pages.indexOf(id) + 1) +
          '/' +
          pages.length +
          '</small><p>' +
          (found ? v.story : v.clue) +
          '</p></article>' +
          (justFound
            ? '<p class="albumFound">В альбоме ' +
              n +
              ' из ' +
              pages.length +
              (n === artistAt ? ' · Получен рюкзак художника!' : '') +
              '</p>'
            : '') +
          (justFound && complete ? letter() : '') +
          (justFound && n === artistAt ? equip(list) : '') +
          full('К альбому', list) +
          full('Вернуться к прогулке', close, true),
      ),
    )
    illustrate()
  }
  function list() {
    menu('Альбом · ' + n + '/' + pages.length, () =>
      scroll(
        (complete
          ? letter()
          : '<p>Ищи белого малыша с золотыми искрами. Нажми на него, чтобы сделать зарисовку.</p>') +
          '<div class="albumList">' +
          pages
            .map((id) => {
              const found = sketched(s, id),
                v = views[id]
              return btn(
                photo(id, found) +
                  '<strong>' +
                  (found ? v.title : v.place) +
                  '</strong><small>' +
                  (found ? v.place : 'Подсказка') +
                  '</small>',
                () => show(id),
                'albumCard' + (found ? ' found' : ''),
              )
            })
            .join('') +
          '</div>' +
          (n < artistAt
            ? '<div class="albumGift">' +
              emblem(14) +
              '<span>Рюкзак художника за ' +
              artistAt +
              ' зарисовки</span></div>'
            : equip(list)) +
          (n >= artistAt && !complete
            ? '<p>Собери все зарисовки, и у тебя дома появится новый жилец.</p>'
            : '') +
          full(back ? 'Вернуться в атлас' : 'Вернуться к прогулке', back || close),
      ),
    )
    illustrate()
  }
  if (start) show(start, first)
  else list()
}
