// A glimpse is a hand-placed inhabitant. The atlas only gives directions until the first sketch.
export const views = {
  beach: {
    x: 19,
    y: 14.5,
    crop: '90% 94%',
    place: 'Ракушечный пляж',
    title: 'Волна в кармане',
    clue: 'Справа от места для рыбалки приложи ухо к розовой раковине.',
    story:
      'Приложил к уху ракушку. Там кто-то шёпотом репетировал шторм. Я даже подыграл ему на пустом ведёрке.',
  },
  glade: {
    x: -6,
    y: 15.9,
    crop: '14% 91%',
    place: 'Заводь светлячков',
    title: 'Ночная смена',
    clue: 'Иди от мостков налево вдоль берега. Один огонёк зевает.',
    story: 'Малыш боролся со сном, чтобы светить головастикам. Мы выпросили у луны подмену до утра.',
  },
  woods: {
    x: -6.1,
    y: 17,
    crop: '6% 96%',
    place: 'Фонарный лес',
    title: 'Большой зонтик',
    clue: 'Внизу слева у ручья ищи листик, под которым нет дождя.',
    story:
      'Под листом от дождя укрылась капля. Я подвинулся и посидел с ней. Оказалось, она просто не любит, когда канючат «капай, капай».',
  },
  honey: {
    x: 30,
    y: 1.8,
    crop: '86% 9%',
    place: 'Медовка',
    title: 'Лётная школа',
    clue: 'Поверни к домикам на северо-востоке. Здесь учат летать.',
    story:
      'Шмель весь день учил белый пушок держаться в воздухе. Вечером потянуло мёдом. Теперь я знаю, откуда у ветра такой вкус.',
  },
  windvale: {
    x: 45,
    y: 11.1,
    crop: '48% 23%',
    place: 'Долина ветра',
    title: 'Запасной флажок',
    clue: 'На длинном мосту над облаками посчитай флажки. Один машет против ветра.',
    story:
      'Нашёл обрывок красного письма. «Где ты будешь зимовать?» Адресат размыт. Может, стоит спросить у самого ветра?',
  },
  chimes: {
    x: 13.6,
    y: 46,
    crop: '9% 53%',
    place: 'Карманная шахта',
    title: 'Колыбельная',
    clue: 'От Сонного гриба следуй за тихой песней по изгибу тропы вниз.',
    story:
      'Между двумя нотами что-то тихонько сопит. В одинокой капле уместилось всё лето, вместе с гулом шмелей и нашим смехом.',
  },
}
export const pages = Object.keys(views)
export const artistAt = 4
export const sketched = (s, id = s.zone) => s.gates.includes('sketch:' + id)
export const sketchCount = (s) => pages.filter((id) => sketched(s, id)).length
export const fullAlbum = (s) => sketchCount(s) === pages.length
export function sketchObject(s, add) {
  const spot = views[s.zone]
  if (spot) add('sketch', spot.x, spot.y, sketched(s) ? spot.title : 'Зарисовать')
}
export function sketch(g, o) {
  const s = g.s,
    spot = views[s.zone]
  if (!spot || !g.objs.includes(o) || o.type !== 'sketch' || g.inside) return
  const first = !sketched(s)
  if (first) {
    s.gates.push('sketch:' + s.zone)
    o.name = spot.title
    g.fx('heart', o, 1)
    g.ui.sound('lily2')
    g.save()
  }
  g.ui.album(s.zone, first)
}
