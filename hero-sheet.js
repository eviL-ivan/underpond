import { labels } from './content.js'
import { previewHero } from './art.js'
import { playerName, profession, pacing } from './hero.js'
import { hp, need, points, recipe } from './rules.js'
import { itemArt } from './treasures.js'
import { charms } from './loot.js'
import { blue } from './trials.js'
import { attributes, slots, worn, choices, fitting } from './loadout.js'

const stats = ['Урон', 'Защита', 'Дальность', 'Удар раз в', 'Эхо', 'Ква раз в']
const number = (n) => String(n).replace('.', ',')
const value = (n, i) => (n === 0 && [2, 3].includes(i) ? '—' : number(n) + (i > 2 ? ' с' : ''))
function gains(before, after) {
  return after
    .map((v, i) => {
      const change = v - before[i]
      if (!change) return ''
      const good = (i === 3 || i === 5) && before[i] ? change < 0 : change > 0
      return (
        '<span class="' +
        (good ? 'gain' : 'costStat') +
        '">' +
        stats[i] +
        ' ' +
        value(before[i], i) +
        ' → ' +
        value(v, i) +
        '</span>'
      )
    })
    .join('')
}
export function character(
  g,
  { menu, scroll, btn, full, sound, opts, icon, skills, petList, bags, customize, profile, dress, craft },
) {
  const s = g.s
  function preview() {
    const canvas = document.querySelector('.heroView canvas')
    let last = -100
    function draw(ms) {
      if (!canvas?.isConnected) return
      if (ms - last >= 33) {
        previewHero(
          canvas,
          s.hero || { skin: 0, role: 'singer' },
          opts.calm ? 1 : ms / 1000,
          s.hat,
          blue(s),
          s.wear,
          s.hand,
        )
        last = ms
      }
      if (!opts.calm) requestAnimationFrame(draw)
    }
    draw(performance.now())
  }
  function fit(i) {
    menu(slots[i], () => {
      const keys = choices(s, i),
        old = worn(s, i)
      function change(k) {
        const patch = fitting(s, i, k)
        if (!patch) return
        Object.assign(s, patch)
        g.save()
        sound('loot')
        sheet()
      }
      const lines = keys
        .map((k) => {
          const equipped = k === old
          const diff = equipped ? '' : gains(attributes(s), attributes({ ...s, ...fitting(s, i, k) }))
          return (
            '<div class="tryItem">' +
            itemArt(k) +
            '<div><strong>' +
            labels[k] +
            '</strong><small>' +
            (charms[k]?.[1] || recipe(k)?.[3] || '') +
            '</small>' +
            diff +
            '</div>' +
            (equipped && i > 1
              ? btn('Снять', () => change(null))
              : equipped
                ? '<b>Надето</b>'
                : btn('Надеть', () => change(k), 'sun', 'Надеть · ' + labels[k])) +
            '</div>'
          )
        })
        .join('')
      return scroll(
        full('‹ К персонажу', sheet) +
          lines +
          (keys.length === Number(!!old)
            ? '<p>' +
              (old ? 'Пока нет замены. ' : '') +
              [
                'Из медного слитка можно сделать жезл.',
                'Загляни в мастерскую за первой кольчугой.',
                'Найди артефакт в путешествии или сделай его из редкой руды.',
                'Один артефакт занимает одно место. Найди ещё один в путешествии.',
              ][i] +
              '</p>' +
              full('К рецептам', craft)
            : ''),
      )
    })
  }
  function sheet() {
    menu('Персонаж', () => {
      const max = s.level === 10
      const meter = (title, num, total, cls) =>
        '<div class="heroMeter ' +
        cls +
        '"><span>' +
        title +
        '</span><b>' +
        (cls === 'xpMeter' && max ? 'Макс.' : num + ' / ' + total) +
        '</b><i style="width:' +
        (100 * num) / total +
        '%"></i></div>'
      const links = [
        ['Таланты' + (points(s) ? ' +' + points(s) : ''), skills],
        ['Гардероб', dress],
        ['Мордочка', customize],
        ['Рюкзаки', bags],
        ['Питомцы', petList],
        ['Бусинка', profile],
      ]
      return scroll(
        '<div class="heroView"><canvas width="112" height="90" aria-label="Герой в текущем снаряжении"></canvas><div><b>' +
          playerName(s) +
          ' · ' +
          s.level +
          ' ур.</b><div>' +
          (profession(s)?.name || 'Странник') +
          ' · ' +
          pacing(s).name +
          '</div>' +
          meter('ОЗ', s.hp, hp(s), 'hpMeter') +
          meter('Опыт', max ? need(s) : s.xp, need(s), 'xpMeter') +
          '</div></div>' +
          '<div class="heroStats">' +
          attributes(s)
            .map((v, i) => '<div>' + stats[i] + '<b>' + value(v, i) + '</b></div>')
            .join('') +
          '</div>' +
          '<div class="sheetTitle">Снаряжение</div><div class="wearGrid">' +
          slots
            .map((name, i) => {
              const k = worn(s, i)
              return btn(
                (k ? itemArt(k) : icon(['echo', 'bag', 'star', 'star'][i])) +
                  '<span><em>' +
                  name +
                  '</em>' +
                  (labels[k] || 'Выбрать') +
                  '</span>',
                () => fit(i),
                'wearSlot',
                name + ' · ' + (labels[k] || 'пусто'),
              )
            })
            .join('') +
          '</div><div class="sheetLinks">' +
          links
            .filter(([title]) => s.hero || !['Мордочка', 'Рюкзаки'].includes(title))
            .map(([title, fn]) => btn(title, fn, title.startsWith('Таланты +') ? 'sun' : ''))
            .join('') +
          '</div>',
      )
    })
    document.querySelector('.panel').classList.add('characterSheet')
    preview()
  }
  sheet()
}
