import { character } from './hero-sheet.js'
import { table } from './paws.js'
import { emblem } from './chime-ui.js'
import { petPreview, previewHero } from './art.js'
import { pets, activePet, ownsPet, choosePet } from './pets.js'
import { mirror } from './hero-ui.js'
import { playerName, restyle, packs, wearPack } from './hero.js'
import { blue } from './trials.js'
import { hearts, outfits, bond, newSong, sing, positionBuddy } from './companion.js'
import { objects } from './world.js'
import { count } from './rules.js'

export function openFriends(
  g,
  {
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
    showPets,
    showGame,
    showHero,
    skills,
    craft,
  },
) {
  const s = g.s
  const sheet = () =>
    character(g, {
      menu,
      scroll,
      btn,
      full,
      sound,
      opts,
      icon,
      skills,
      petList,
      bags,
      customize,
      profile,
      dress,
      craft,
    })
  const back = showHero ? sheet : profile
  const picture =
    '<img class="beadArt" alt="Розовый аксолотль с цветочком на кувшинке" src="./assets/bead.webp">'
  function act(action) {
    if (!bond(s, action)) return
    if (['invite', 'follow', 'nest'].includes(action)) {
      // Preserve revealed ore in other locations.
      if (['festival', 'home'].includes(s.zone)) g.objs = objects(s)
      g.buddy = positionBuddy(g)
    }
    sound('loot')
    g.save()
    if (action === 'nest') {
      close()
      return walkTo('nest')
    }
    profile()
  }
  function petList() {
    const active = activePet(s)
    const list = Object.keys(pets)
    function select(id) {
      if (!choosePet(s, id)) return
      g.buddy = positionBuddy(g)
      if (['home', 'festival'].includes(s.zone)) g.objs = objects(s)
      g.save()
      close()
      if (id) {
        g.pet()
        g.ui.toast(pets[id].name + ' теперь рядом!')
      }
    }
    menu('Питомцы · ' + list.filter((id) => ownsPet(s, id)).length + '/' + list.length, () =>
      scroll(
        list
          .map((id) => {
            const pet = pets[id],
              open = ownsPet(s, id)
            return (
              '<div class="petRow ' +
              (active === id ? 'partner' : '') +
              '"><canvas width="80" height="80" aria-label="' +
              pet.kind +
              '"></canvas><div><strong>' +
              pet.name +
              (pet.rare ? ' ✦' : '') +
              '</strong><small>' +
              pet.kind +
              (pet.rare ? ' · редкий' : '') +
              '</small><small>' +
              pet.skill +
              '</small>' +
              (open
                ? btn(
                    active === id ? 'Отпустить гулять' : 'Позвать · ' + pet.name,
                    () => select(active === id ? null : id),
                    active === id ? '' : 'sun',
                  )
                : '<small class="petLock">' + pet.hint + '</small>') +
              '</div></div>'
            )
          })
          .join('') + full('К герою', back),
      ),
    )
    const cards = document.querySelectorAll('.petRow canvas')
    function frame(ms) {
      if (!cards[0]?.isConnected) return
      cards.forEach((canvas, i) => petPreview(canvas, list[i], opts.calm ? 1 : ms / 1000))
      if (!opts.calm) requestAnimationFrame(frame)
    }
    frame(performance.now())
  }
  function customize() {
    mirror(
      { menu, scroll, full, btn, opts, sound },
      s.hero,
      s,
      (draft) => {
        if (restyle(s, draft)) {
          sound('chirp')
          g.save()
        }
        back()
      },
      back,
    )
  }
  function playPaws() {
    table(
      g,
      { menu, scroll, btn, full, sound, opts, portrait },
      portrait(blue(s) ? 'twin' : 'pip', s.hat, s.hero),
      dress,
    )
  }
  function bags() {
    const worn = s.hero.pack || 'base'
    menu('Рюкзаки', () =>
      scroll(
        '<div class="packTry"><canvas width="144" height="90" aria-label="Герой с рюкзаком"></canvas><div>' +
          packs[worn].name +
          '<small>Надето</small></div></div>' +
          Object.entries(packs)
            .map(([id, k]) => {
              const ok = k.open(s)
              return (
                '<div class="packRow">' +
                (k.tile ? emblem(k.tile) : icon('bag')) +
                '<div><strong>' +
                k.name +
                '</strong><small>' +
                (ok
                  ? id === 'honey' && s.gates.includes('chime:3')
                    ? 'Светящийся бубенчик'
                    : k.detail || k.hint
                  : k.hint) +
                '</small></div>' +
                (ok
                  ? btn(
                      id === worn ? 'Надето' : 'Надеть',
                      id === worn
                        ? null
                        : () => {
                            if (wearPack(s, id)) {
                              sound('lily1')
                              g.save()
                              bags()
                            }
                          },
                      id === worn ? '' : 'sun',
                    )
                  : '') +
                '</div>'
              )
            })
            .join('') +
          full('К герою', back),
      ),
    )
    const canvas = document.querySelector('.packTry canvas')
    function render(ms) {
      if (!canvas.isConnected) return
      previewHero(canvas, s.hero, opts.calm ? 1 : ms / 1000, s.hat, blue(s), s.wear)
      if (!opts.calm) requestAnimationFrame(render)
    }
    render(performance.now())
  }
  function dress() {
    menu(
      'Гардероб',
      () =>
        scroll(
          (s.hero ? full('Рюкзаки', bags, true) : '') +
            full('Сыграть с Шуршиком', playPaws) +
            '<div class="wardrobe">' +
            outfits
              .map(([id, name, hint, open]) => {
                const ready = open(s),
                  wearing = (s.hat || 'plain') === id
                return btn(
                  '<img alt="" src="' +
                    portrait(blue(s) ? 'twin' : 'pip', id, s.hero) +
                    '"><strong>' +
                    name +
                    '</strong><span>' +
                    (wearing ? '✓ Надето' : ready ? 'Надеть' : typeof hint === 'function' ? hint(s) : hint) +
                    '</span>',
                  ready
                    ? () => {
                        s.hat = id
                        g.save()
                        sound('chirp')
                        dress()
                      }
                    : null,
                  wearing ? 'sun' : '',
                )
              })
              .join('') +
            '</div>' +
            full(showHero ? 'К герою' : 'К Бусинке', back),
        ),
      { keep: true },
    )
  }
  function profile() {
    const b = s.bead
    menu(playerName(s) + ' и Бусинка', () => {
      let html =
        full('Питомцы' + (activePet(s) ? ' · ' + pets[activePet(s)].name : ''), petList, true) +
        (s.hero ? full('Мордочка · изменить внешность', customize) : '') +
        full('Гардероб', dress) +
        (s.hero ? full('Рюкзаки', bags) : '') +
        full('Камень, ножницы, бумага', playPaws) +
        picture
      if (!b) {
        const here = ['home', 'festival'].includes(s.zone)
        html +=
          '<p>На кувшинке сидит крошечный аксолотль. На твоё «ква» она отвечает «плю!» и протягивает тебе ромашку.</p>'
        html += here
          ? full('Подружиться', () => act('invite'), true)
          : '<small>Встреть Бусинку на празднике или на причале.</small>'
      } else {
        const n = hearts(s)
        html +=
          '<div class="friendship"><b>Дружба · ' +
          n +
          '/4</b>' +
          [0, 1, 2, 3]
            .map((i) => '<span class="' + (i < n ? 'filled' : '') + '">' + icon('heart') + '</span>')
            .join('') +
          '</div>'
        html +=
          '<small>' +
          (n === 4
            ? 'Вы лучшие друзья! Открыт венок. Вместе вы слышите руду на две клетки дальше.'
            : 'Четыре сердечка откроют венок и усилят поиск руды, когда вы вместе.') +
          '</small>'
        html += full(b.song ? 'Спеть ещё раз' : 'Спеть вместе', play, true)
        if (!b.fed) {
          const berry = count(s, 'berry'),
            bush = g.objs.some((o) => o.type === 'berry')
          html += row(
            'Угощение',
            berry ? 'Ягода × 1 · есть ' + berry : 'Найди ягодный куст у воды',
            btn(
              berry ? 'Поделиться' : 'К кусту',
              berry ? () => act('snack') : bush ? () => walkTo('berry') : null,
            ),
          )
        }
        if (!b.nest) {
          const home = s.zone === 'home',
            kiln = s.built.kiln,
            reed = count(s, 'reed'),
            stone = count(s, 'stone')
          html += row(
            'Домик у воды',
            !home
              ? 'Вернись на причал'
              : !kiln
                ? 'Сначала поставь печь'
                : 'Камыш ' + reed + '/2 · Камень ' + stone + '/1',
            btn('Построить', home && kiln && reed >= 2 && stone ? () => act('nest') : null),
          )
        }
        if (b.nest && s.zone === 'home') html += full('К домику Бусинки', () => walkTo('nest'))
        if (b.follow)
          html += full('Погладить', () => {
            close()
            g.pet()
          })
        html += full(b.follow ? 'Отпустить гулять' : 'Позвать с собой', () => act('follow'))
        if (!b.follow)
          html +=
            '<small>Бусинка ждёт тебя ' +
            (s.zone === 'festival' ? 'на празднике.' : 'у воды на причале.') +
            '</small>'
      }
      return scroll(html)
    })
  }
  function play() {
    const song = newSong()
    const notes = ['Плю', 'Ква', 'Динь']
    let playing = true,
      elapsed = 0,
      last = 0,
      light = -1
    menu('Песенка Бусинки', () =>
      scroll(
        picture +
          '<div class="song"><b id="verse"></b><p id="cue" aria-live="polite"></p><div id="steps"></div><div class="lilies">' +
          notes.map((v, i) => btn('<span>♪</span>' + v, () => answer(i), 'note', v)).join('') +
          '</div></div>' +
          full('Послушать снова', () => {
            if (!playing) repeat()
          }) +
          full('К Бусинке', profile),
      ),
    )
    const section = document.querySelector('.song'),
      pads = [...section.querySelectorAll('.note')]
    const cue = section.querySelector('#cue'),
      steps = section.querySelector('#steps')
    const pace = opts.slow ? 950 : 660
    function render() {
      section.querySelector('#verse').textContent = 'Куплет ' + (song.length - 2) + ' из 3'
      steps.innerHTML = Array.from(
        { length: song.length },
        (_, i) => '<i class="' + (i < song.index ? 'hit' : '') + '"></i>',
      ).join('')
    }
    function repeat(message = 'Смотри, как светятся кувшинки') {
      song.index = 0
      playing = true
      elapsed = last = 0
      light = -1
      cue.textContent = message
      pads.forEach((p) => {
        p.disabled = true
        p.classList.remove('lit')
      })
      render()
      requestAnimationFrame(frame)
    }
    function frame(t) {
      if (!section.isConnected) return
      if (last && !document.hidden) elapsed += Math.min(100, t - last)
      last = t
      const time = elapsed - 750
      const i = Math.floor(time / pace)
      if (i >= song.length) {
        playing = false
        pads.forEach((p) => {
          p.disabled = false
          p.classList.remove('lit')
        })
        cue.textContent = 'Твой ход! Повтори мелодию'
        return
      }
      if (i >= 0 && i !== light) {
        light = i
        const n = song.notes[i]
        pads[n].classList.add('lit')
        sound('lily' + n)
        cue.textContent = notes[n] + '!'
      } else if (i >= 0 && time % pace > pace * 0.69) pads[song.notes[i]].classList.remove('lit')
      requestAnimationFrame(frame)
    }
    function answer(i) {
      if (playing) return
      const result = sing(song, i)
      sound('lily' + i)
      pads[i].classList.add('lit')
      setTimeout(() => pads[i].classList.remove('lit'), 140)
      render()
      if (result === 'miss') repeat('Почти! Ещё раз вместе')
      if (result === 'next') repeat('Верно! Добавим нотку')
      if (result === 'won') {
        const first = bond(s, 'song')
        if (first) g.save()
        sound('loot')
        menu('Пруд поёт!', () =>
          scroll(
            picture +
              '<p>Из камышей доносится тихое «динь». Даже светлячки выучили вашу песенку!</p>' +
              (first ? '<b>+1 сердечко дружбы</b>' : '') +
              full('К Бусинке', profile, true) +
              full('Новая мелодия', play),
          ),
        )
      }
    }
    repeat()
  }
  if (showGame) playPaws()
  else if (showHero) sheet()
  else if (showPets) petList()
  else profile()
}
