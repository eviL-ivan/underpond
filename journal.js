import { albumLink, openAlbum } from './album.js'
import { freed } from './ramble.js'
import { encore, songOrder } from './chimes.js'
import { kite } from './wind.js'
import { guests, scenes } from './cottage.js'
import { bestDepth, beyond } from './abyss.js'
import { favors, isRegion } from './loot.js'
import { missingNotes, cityGoal } from './tokyo.js'
import { mailCount, isHike, hikeFrom } from './hikes.js'
import { trips, doneKey, wildNames, destination, remaining, completeTrails } from './trails.js'
import {
  archiveMemory,
  difficulties,
  explored,
  locations,
  placeId as placeForGame,
  mode,
  keepsake,
  profession,
  playerName,
  personal,
  pieMemory,
  routes,
} from './hero.js'
import { blue, tales, talent } from './trials.js'
import { labels, reveals, endings, bosses, fishTypes } from './content.js'
import { objective } from './world.js'
import { canFish } from './rules.js'
import { byWater } from './shores.js'
import { points, chapter } from './guild.js'
import { hearts, outfits } from './companion.js'
import { fishIcon } from './fishing.js'

export function victoryScene(s, i) {
  const lines = [...reveals[i]]
  const note = archiveMemory(s)
  if (i === 1 && note) lines.splice(2, 0, note)
  return lines
}
export function history(s) {
  const role = profession(s),
    past = explored(s)
  const rows = [
    {
      title: 'Два пирога',
      art: 'village',
      text:
        role?.clue || 'Бабушка каждый год печёт два пирога. День рождения только у меня. Для кого же второй?',
    },
  ]
  if (s.step >= 1 || s.gates.includes('rescue') || s.kills) {
    const signed = s.hero?.mark === 'name',
      sun = s.hero?.mark === 'sun'
    rows.push({
      title: sun ? 'Седьмой лучик' : signed ? 'Две подписи' : 'Пирог у воды',
      art: 'pond',
      text:
        s.step >= 3 || s.kills
          ? pieMemory(s)
          : sun
            ? 'Мы с Каплей нарисовали солнце. Она дорисовала кривой седьмой лучик. Теперь свой пирог я узнаю где угодно.'
            : signed
              ? 'Я подписал второй пирог. Капля сказала, что теперь его не перепутаешь.'
              : 'У меня в лапках два тёплых пирога. Один для меня, второй пока останется у воды.',
    })
  }
  if (s.step === 3 || s.kills || s.gates.includes('rescue')) {
    rows.push({
      title: 'Голос из воды',
      art: 'mirror',
      text: 'Отражение вылезло из пруда и попросило мой шарф. Бабушка бросилась его обнимать. Откуда она его знает?',
    })
  }
  if (past.includes('home'))
    rows.push({
      title: 'На другом берегу',
      art: 'dock',
      text: 'Здесь даже дождь звучит иначе. Хвостик показал мне, где найти камыш и камни. Из трубы на берегу слышен голос бабушки.',
    })
  if (s.hand)
    rows.push({
      title: 'Первые чары',
      art: 'quarry',
      text: 'В моих лапках теперь светится медь. У переправы ждёт дорога к мельнице.',
    })
  for (let i = 0; i < s.kills; i++) {
    const answer = i === 1 ? archiveMemory(s)?.[1] : ''
    rows.push({
      title: ['Восемь свечей', 'Два письма', 'Последняя нота'][i],
      art: ['mill', 'archive', 'tower'][i],
      text: [
        'На каждой свечке следы зубов. Я тоже всегда их грызу. Бабушка слышит меня через трубу, но про второй пирог снова молчит.',
        'Восемь вёсен назад один из нас провалился под лёд, а на берег выбралось его отражение. Я. ' +
          (answer || 'Бабушка всё это время любила нас обоих.'),
        'Впервые за восемь лет под водой воцарилась тишина. ' +
          (role?.answer || 'Мы с братом одновременно ответили Капле.'),
      ][i],
      lines: victoryScene(s, i),
    })
  }
  if (s.end >= 0)
    rows.push({
      title: endings[s.end][0],
      art: 'dock',
      text: personal(s, endings[s.end][2]),
      lines: [
        ['Капля', endings[s.end][2]],
        ['Пип', tales[s.end][1]],
      ],
    })
  if (s.depths?.wins) rows.push({ title: tales[s.end][0], art: 'arena', text: tales[s.end][2] })
  const lead = keepsake(s)
  if (lead && s.gates.includes('keepsake'))
    rows.push({ title: lead.name, art: locations[lead.zone][1], text: lead.story })
  if (s.gates.includes('broadcast'))
    rows.push({
      title: 'Частота 7,7',
      art: 'kyoto',
      text: 'Я собрал три ноты над крышами Квакокио. Юдзу настроил радио, и весь город запел. В наушниках кто-то тихо отстучал такт ложечкой. Бабушка!',
    })
  if (s.gates.includes('king'))
    rows.push({
      title: 'Песня из колодца',
      art: 'chorus',
      text: 'Квинт замолчал, когда из-под трона ответило его собственное эхо. Король закрывал портал своим голосом. Теперь сторожить его некому.',
    })
  if (bestDepth(s))
    rows.push({
      title: 'Тот, кто слушал',
      art: 'hush',
      text: 'Под короной была маленькая испуганная лягушка. Много лет она собирала песни, чтобы не сидеть в тишине. Я оставил ей приёмник Юдзу.',
    })
  for (const id of s.cottage?.visits || [])
    rows.push({
      title: 'Чай в гостиной · ' + guests[id].name,
      art: scenes[s.cottage.wall].sheet,
      text: guests[id].memory,
    })
  if (s.gates.includes('lotusGift'))
    rows.push({
      title: 'Лотос на подоконнике',
      art: 'spring',
      text: 'Три карпа вернулись в купель. Кувша говорит, что они научились выдувать из пузырей мой портрет. Надо будет проверить.',
    })
  if (s.gates.includes('moonGift'))
    rows.push({
      title: 'Малый Головастик',
      art: 'owl',
      text: 'Угу научил меня читать небо. Месяц с моста теперь качается над моей кроватью. Только бы не чихнуть!',
    })
  if (kite(s)) rows.push({ title: 'Змей · ' + kite(s).title, art: 'windvale', text: kite(s).note })
  if (encore(s))
    rows.push({
      title: 'Песня из кармана',
      art: 'chimes',
      text: 'Под Медовкой не спят кристаллы. Я сыграл им три ноты, а они ответили голосом Капли. В ранце до сих пор звенит маленькое эхо.',
    })
  return rows
}
const sun =
  '<svg aria-hidden="true" viewBox="0 0 42 39"><path d="M1 4L38 1l3 34-37 3z" fill="#fff5ce" stroke="#97512c"/><circle cx="21" cy="20" r="7" stroke="#b65626" fill="#ffbf3e" stroke-width="2"/><path d="M21 5v4m9 4 3-3m-1 12 4 1M26 30l1 3M15 30l-2 3M10 19l-4 1m8-8-4-1 1-3" stroke="#e97832" fill="none" stroke-width="2.5" stroke-linecap="round"/></svg>'

export function showJournal(
  g,
  {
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
  },
) {
  const s = g.s,
    job = profession(s),
    lead = keepsake(s),
    places = explored(s),
    entries = history(s)
  let tab = 0,
    page = entries.length - 1
  const has = (k) => s.gates.includes(k)
  const go = (fn) => () => {
    close()
    fn()
  }
  const link = (id) => (g.objs.some((o) => o.type === id && !o.hidden) ? btn('Идти', () => walkTo(id)) : '')
  function story() {
    const item = entries[page],
      mark = s.hero?.mark
    const souvenir = mark === 'sun' ? sun : mark === 'name' ? '<em>' + playerName(s) + '</em>' : ''
    const ribbon =
      page === 1 && mark
        ? '<div class="souvenir">' +
          souvenir +
          (mark === 'sun' ? 'Салфетка Капли' : 'Обёртка с моей подписью') +
          '</div>'
        : ''
    const [goal] = objective(g)
    const archived = entries
      .map((it, i) =>
        btn(
          i + 1 + ' · ' + it.title,
          () => {
            page = i
            open()
          },
          i === page ? 'chosen' : '',
        ),
      )
      .reverse()
      .join('')
    return (
      '<div class="chapterArt" style="background-image:url(assets/' +
      item.art +
      '.webp)"><span>' +
      (page + 1) +
      ' / ' +
      entries.length +
      '</span><h3>' +
      item.title +
      '</h3></div>' +
      '<p class="inkEntry">' +
      item.text +
      '</p>' +
      ribbon +
      (item.lines ? full('Вспомнить разговор', () => dialog(item.lines, open)) : '') +
      (entries.length > 1
        ? '<div class="turns">' +
          btn(
            '‹ Раньше',
            page
              ? () => {
                  page--
                  open()
                }
              : null,
          ) +
          btn(
            'Дальше ›',
            page < entries.length - 1
              ? () => {
                  page++
                  open()
                }
              : null,
          ) +
          '</div>'
        : '') +
      '<div class="nextStep"><small>Сейчас · ' +
      (g.inside?.name || locations[placeForGame(s)][0]) +
      '</small>' +
      full(goal, go(guide), true) +
      '</div>' +
      (entries.length > 1
        ? '<details><summary>Все записи · ' +
          entries.length +
          '</summary><div class="archiveList">' +
          archived +
          '</div></details>'
        : '') +
      (s.end >= 0 ? '<p>' + talent(s) + '</p>' : '') +
      (lead ? row(lead.name, has('keepsake') ? '✓ В дневнике' : lead.place, link('keepsake')) : '') +
      (job ? row(job.pack, job.bio) : full('Выбрать героя для этой истории', adopt, true))
    )
  }
  function errands() {
    const bank = byWater(s)
    return (
      row(
        'Карпы в пузырях',
        has('lotusGift')
          ? '✓ Лотос в домике'
          : has('metKuvsha')
            ? 'На воле · ' + freed(s) + '/3. Квакни у пузыря.'
            : 'В Фонарном лесу перейди восточный ручей по камням.',
        link(s.zone === 'spring' ? objective(g)[1]?.type : 'springGate'),
      ) +
      row(
        'Малый Головастик',
        has('moonGift')
          ? '✓ Месяц в домике'
          : has('metUgu')
            ? 'Поднимись к телескопу и собери созвездие.'
            : 'В Фонарном лесу к востоку от сторожки есть лестница.',
        link(s.zone === 'owl' ? objective(g)[1]?.type : 'owlGate'),
      ) +
      row(
        'Змей над облаками',
        kite(s) ? '✓ ' + kite(s).title : 'В Долине ветра у мельницы живёт Клёпа. Ищи зелёный шар у дома.',
        s.zone === 'windvale'
          ? link(objective(g)[1]?.type)
          : s.zone === 'honey'
            ? link('ridge')
            : link('balloon'),
      ) +
      (lead
        ? row(
            lead.name,
            has('keepsake') ? '✓ Находка в дневнике' : 'Осмотри место · ' + lead.place,
            link('keepsake'),
          )
        : '') +
      (job
        ? row(
            job.trail,
            'Заводь и каменоломня · ' + s.hero.routes.length + '/2',
            routes[s.zone] ? link('shortcut0') : '',
          )
        : '') +
      row(
        'Ночное радио · ' + (3 - missingNotes(s).length) + '/3',
        has('broadcast') ? '✓ Башня снова поёт' : 'Из аэропорта на северо-западе причала лети в Квакокио',
        link(s.zone === 'tokyo' ? cityGoal(s, (_, k) => k) : 'airport'),
      ) +
      row(
        'Бесцветье · ' + bestDepth(s) + '/3',
        has('king')
          ? 'Ищи портал в Капелле. Вторая и третья глубины открываются после финала.'
          : 'Пройди мельницу и найди Квинта в Капелле на северо-востоке причала.',
        link(beyond(s) ? 'portal' : 'temple'),
      ) +
      row(
        'Рудные тропы · ' + favors(s) + '/4',
        has('prospect:terraces') && favors(s) === 4
          ? '✓ Брошь четырёх земель'
          : 'Задания старателей. Ищи вагонетку на севере причала.',
        link(isRegion(s) ? 'surveyor' : 'minecart'),
      ) +
      row(
        'Бусинка',
        hearts(s) === 4 ? '✓ Лучшие друзья' : 'Дружба · ' + hearts(s) + '/4',
        btn('В гости', friends),
      ) +
      row(
        'Потерянный поплавок',
        canFish(s)
          ? '✓ Рыбалка открыта'
          : has('float')
            ? 'Отнеси поплавок Плюху'
            : has('ripple')
              ? 'Подбери поплавок'
              : has('plop')
                ? 'Квакни у звонкого камыша'
                : 'Найди Плюха в Заводи',
        canFish(s)
          ? ''
          : s.zone === 'glade'
            ? link(has('float') ? 'angler' : has('ripple') ? 'float' : has('plop') ? 'rushes' : 'angler')
            : bank
              ? btn('К воде', trails)
              : '',
      ) +
      row(
        'Гильдия рыбаков · ' + points(s) + ' ★',
        [
          'Найди Плюха',
          'Поймай рыбу',
          'Распутай сеть',
          'Найди Искорку',
          s.guild?.ending === 'garden' ? '✓ Водный сад' : '✓ Путь к маяку',
        ][chapter(s)],
        bank ? btn('Гильдия', guild) : '',
      ) +
      row(
        'Морские звёздочки',
        has('crown')
          ? '✓ Жемчужная корона'
          : 'Ракушечный пляж · ' + ['starA', 'starB', 'starC'].filter(has).length + '/3',
        s.zone === 'beach' ? link('crab') : bank && !has('crown') ? btn('К воде', trails) : '',
      ) +
      row(
        'Карманная шахта',
        s.gates.includes('echoRide')
          ? 'Ноты · ' + songOrder(s).length + '/3 · Песни ' + encore(s) + '/3'
          : 'В Медовке за аркой на юге слышен стук колёс.',
        s.zone === 'honey'
          ? link('echoCart')
          : s.zone === 'chimes'
            ? link(songOrder(s).length === 3 ? 'organ' : objective(g)[1]?.type)
            : '',
      ) +
      row(
        'Друзья за чаем · ' + (s.cottage?.visits.length || 0) + '/4',
        s.cottage?.visits.includes('granny')
          ? 'В гостиной найдётся чашка для каждого друга.'
          : 'Поставь чайный стол и папоротник. Бабушка принесёт первый подарок.',
        g.inside?.id === 'cottage'
          ? btn(
              'К столу',
              go(() => g.ui.cottageAction('tea')),
            )
          : link('cottage'),
      ) +
      row(
        'Цветочная слобода',
        s.village
          ? 'Построек · ' + Object.keys(s.village.houses).length + '/6 · Танец ' + s.village.best + '/8'
          : 'Построй болотце и собери хор',
        s.zone === 'meadow' ? btn('Открыть', () => visit('board')) : link('meadow'),
      ) +
      '<h3>Тропы за Заводью</h3>' +
      Object.entries(trips)
        .map(([id, q]) => {
          const road = ['trailWest', 'trailEast'].find((k) => destination(s, k) === id)
          return row(
            q.name,
            has(doneKey(id)) ? '✓ ' + q.friend : wildNames[id] + ' · ' + (3 - remaining(s, id).length) + '/3',
            s.zone === id ? link('keeper') : road ? link(road) : '',
          )
        })
        .join('') +
      row(
        'Лунный сад',
        has('starEgg')
          ? '✓ Искрик'
          : completeTrails(s)
            ? 'Открылся портал на севере леса'
            : 'Выполни три просьбы на тропах',
        s.zone === 'orchid' ? link('glasshouse') : link('moonDoor'),
      ) +
      row(
        'Улиточная почта · ' + mailCount(s) + '/2',
        'Письма на тропе в лесу и бутылочки у ручья в Тростинках',
        hikeFrom(s) ? link('hike') : isHike(s) ? link('snail') : '',
      ) +
      requests()
    )
  }
  function atlas() {
    const fish = fishTypes.filter((id) => s.catchbook?.[id]?.total)
    const owned = outfits.filter(([id, , , unlock]) => id !== 'plain' && unlock(s))
    return (
      btn(
        albumLink(s),
        () => openAlbum(g, { menu, scroll, full, btn, close }, null, false, open),
        'albumLink',
      ) +
      '<h3>Открытые места · ' +
      places.length +
      '/' +
      Object.keys(locations).length +
      '</h3><div class="atlasGrid">' +
      places
        .map(
          (id) =>
            '<div style="background-image:url(assets/' +
            locations[id][1] +
            '.webp)"><span>' +
            (placeForGame(s) === id ? '◆ ' : '') +
            locations[id][0] +
            '</span></div>',
        )
        .join('') +
      '</div>' +
      (byWater(s) ? full('Прогулки у воды', trails) : '') +
      '<h3>Рыбы · ' +
      fish.length +
      '/' +
      fishTypes.length +
      '</h3>' +
      (fish
        .map((id) =>
          row(
            fishIcon(id) + ' ' + labels[id],
            s.catchbook[id].total + ' шт. · Рекорд ' + s.catchbook[id].best + ' г',
          ),
        )
        .join('') || '<small>Первая пойманная рыбка появится здесь.</small>') +
      '<h3>Победы · ' +
      s.kills +
      '/3</h3>' +
      bosses
        .slice(0, s.kills)
        .map((k) => row(k, '✓ Пройдено'))
        .join('') +
      (s.depths
        ? row('Арена отражений', 'Кругов · ' + s.depths.wins + ' · Побед · ' + s.depths.cleared)
        : '') +
      '<h3>Гардероб · ' +
      owned.length +
      '/' +
      (outfits.length - 1) +
      '</h3><div class="trinkets">' +
      owned
        .map(
          ([id, n]) =>
            '<span><img src="' + portrait(blue(s) ? 'twin' : 'pip', id, s.hero) + '" alt="">' + n + '</span>',
        )
        .join('') +
      '</div>' +
      full('К Бусинке и в гардероб', friends)
    )
  }
  function open() {
    menu(
      'Дневник',
      () =>
        '<div class="bookOwner"><img alt="" src="' +
        portrait(blue(s) ? 'twin' : 'pip', s.hat, s.hero) +
        '"><div><strong>' +
        playerName(s) +
        (job ? ' · ' + job.name : '') +
        '</strong><small>' +
        difficulties[mode(s)].name +
        (s.end >= 0 ? (blue(s) ? ' · Синий шарф' : ' · Жёлтый шарф') : ' · Глава I') +
        '</small></div></div>' +
        '<div class="bookTabs">' +
        ['История', 'Просьбы', 'Атлас']
          .map((name, i) =>
            btn(
              name,
              () => {
                tab = i
                open()
              },
              tab === i ? 'sun' : '',
            ),
          )
          .join('') +
        '</div>' +
        scroll([story, errands, atlas][tab]() + full('В рюкзак', () => bag())),
    )
    document.querySelector('#layer .panel').classList.add('notebook')
  }
  open()
}
