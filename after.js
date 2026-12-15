import { tales, wardens, talent, tides, modes, rewards, beginRun, chooseGift, blue } from './trials.js'
export function afterStory(g, { menu, scroll, full, btn, row, sound, confirmBox }, win) {
  const s = g.s,
    d = s.depths,
    r = d?.run
  const next = () => {
    g.save()
    sound('hop')
    g.go('arena')
  }
  const badge = s.end === 2 ? 'Два голоса' : blue(s) ? 'Синий шарф' : 'Жёлтый шарф'
  function lobby() {
    menu(tales[s.end][0], () =>
      scroll(
        '<div class="depthHero"><b>' +
          badge +
          '</b></div><p>' +
          tales[s.end][1] +
          '</p><small>' +
          talent(s) +
          '</small>' +
          (s.end === 2
            ? full('Передать ход брату', () => {
                s.blue = !s.blue
                g.save()
                lobby()
              })
            : '') +
          '<h3>Арена отражений</h3>' +
          '<small>Пройдено кругов · ' +
          (d?.wins || 0) +
          '  ·  Побед · ' +
          (d?.cleared || 0) +
          '<br>Рекорд · ' +
          (d?.best ? modes[d.best - 1] : 'впереди') +
          '</small>' +
          (r
            ? row(
                'Бой ' + (r.index + 1) + '/4 · ' + wardens[r.order[r.index]],
                modes[r.mode] + ' · ' + tides[r.tide],
                btn(r.pick ? 'Дар' : 'В бой', r.pick ? pick : next, 'sun'),
              )
            : '') +
          (s.hand
            ? full(r ? 'Начать новый круг' : 'Выбрать сложность', select, !r)
            : '<p>Сначала создай жезл.</p>') +
          (d?.wins ? full('Вспомнить развязку', ending) : '') +
          full('Правила и трофеи', rules),
      ),
    )
  }
  function rules() {
    menu('Арена отражений', () =>
      scroll(
        '<p>Четыре боя за круг. Порядок первых трёх стражей меняется. Между боями выбери дар. Поражение оставит тебя на текущем бое. Перезапуск круга сбросит дары.</p>' +
          row('Звездопад', 'Удары по тебе и площадке у стража') +
          row('Чернильный дождь', 'Лужи замедляют движение') +
          row('Двойная волна', 'Вторая волна накрывает место рядом с первой') +
          row('Корона зеркала', d?.wins ? 'Открыта в гардеробе' : 'Заверши первый круг') +
          row('Пламенный венец', d?.best === 3 ? 'Открыт в гардеробе' : 'Победи в шторм') +
          row(
            'Комета',
            s.gates.includes('comet') ? 'Открыта в гардеробе' : 'Шанс с обычных врагов 0,6%, с боссов 6%',
          ) +
          full('К арене', lobby, true),
      ),
    )
  }
  function select() {
    menu('Новый круг', () =>
      scroll(
        '<p>Каждый круг приносит новое испытание. Победы постепенно усиливают стражей до шестого круга.</p>' +
          modes
            .map((name, i) =>
              row(
                name,
                [
                  'Дольше открытый щит и медленные волны. Обычная награда.',
                  'Быстрые волны и короткие передышки. Двойная награда.',
                  'Удары парами, короткое окно атаки. Тройная награда и особый венец.',
                ][i],
                btn(
                  'Выбрать',
                  () => {
                    const start = () => {
                      if (beginRun(s, i)) next()
                    }
                    if (r)
                      confirmBox(
                        'Начать заново',
                        'Текущий бой и дары круга будут потеряны. Трофеи и победы сохранятся.',
                        start,
                        select,
                      )
                    else start()
                  },
                  'sun',
                ),
              ),
            )
            .join('') +
          full('Назад', lobby),
      ),
    )
  }
  function pick() {
    menu('Дар отражения', () =>
      scroll(
        '<p>Следующий страж — ' +
          wardens[r.order[r.index]] +
          '. Дар действует до конца круга. Повторные дары складываются.</p>' +
          rewards
            .map((label, i) =>
              full(label, () => {
                if (chooseGift(s, i)) next()
              }),
            )
            .join(''),
      ),
    )
  }
  function ending() {
    menu('За стеклом', () =>
      scroll(
        '<div class="depthHero"><b>' +
          tales[s.end][0] +
          '</b></div><p>' +
          tales[s.end][2] +
          '</p><p>' +
          [
            'Утром на песке остаются четыре следа. Две пары ведут к воде.',
            'Вам достаётся письмо с печатью далёкого города. Адрес написан почерком Капли.',
            'Из маски выпадает ключ от городских ворот. На нём три отпечатка маленьких лапок.',
          ][win?.mode ?? d.last ?? 0] +
          '</p><small>Кругов пройдено · ' +
          d.wins +
          ' · Трофеи в гардеробе</small>' +
          full('К арене', lobby, true),
      ),
    )
  }
  if (win) {
    menu(win.last ? 'Зеркало открыто' : 'Страж побеждён', () =>
      scroll(
        '<div class="depthHero"><b>' +
          wardens[win.boss] +
          '</b></div><p>' +
          [
            'В линзе маяка застряла жёлтая нитка. Ты узнал узел, которым бабушка завязывает шарфы.',
            'Внутри пузыря слышен смех Капли. «Считай до восьми. А теперь прыгай!»',
            'Белый лепесток прилип к стеклу. С той стороны его кто-то пытается снять.',
            'В маске больше нет глаз. В ней отражается твой дом.',
          ][win.boss] +
          '</p><strong>+' +
          win.coins +
          ' ракушек · ' +
          (win.last ? '55' : '15') +
          ' опыта</strong>' +
          full(win.last ? 'Увидеть продолжение' : 'Выбрать дар', win.last ? ending : pick, true) +
          full('К арене', lobby),
      ),
    )
  } else lobby()
}
