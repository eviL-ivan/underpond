import { award, hp } from './rules.js'
export const wardens = ['Краб-маячник', 'Медуза Иней', 'Карп Белоцвет', 'Хранитель зеркала']
export const guides = [
  'Оставь эхо у светящегося якоря. Краб ударит по нему. Отойди до вспышки. Во второй фазе разбей оба якоря.',
  'Смотри на сжимающееся кольцо. Перепрыгни волну в момент вспышки. После половины здоровья нужно перепрыгнуть две волны.',
  'Коснись цветка с золотой меткой и квакни рядом с ним. После половины здоровья карп загадает два цветка подряд.',
  'Оставь эхо на одной плите и добеги до второй. Во второй фазе удерживай обе плиты, пока заполняется шкала.',
]
export const tides = ['Звездопад', 'Чернильный дождь', 'Двойная волна']
export const modes = ['Тихая вода', 'Прилив', 'Шторм']
export const rewards = ['Свиток силы · урон +3', 'Лист-оберег · защита +2', 'Перо · скорость +12%']
export const tales = [
  [
    'Хранитель причала',
    'Бабушка оставила тебе жёлтый шарф. «С тех пор как ты остался внизу, кто-то каждый вечер зажигает на дне фонарь. Найди, кто там».',
    'На причале пахнет пирогом. Капля опускает корзинку. На этот раз в ней записка от брата. «Дежурство окончено. Я сменю тебя до утра».',
  ],
  [
    'Восемь зим',
    'Ты играешь за брата в синем шарфе. Пока наверху праздновали, ты восемь зим учился прыгать по льду. В зеркале остался последний день, которого ты не помнишь. Верни его.',
    'Лёд треснул. Сверху в воду тянулась жёлтая нитка. «Я думал, ты забрал моё место. А ты всё это время пытался меня вытащить». Две лапки впервые встретились посередине.',
  ],
  [
    'Два голоса',
    'Теперь вы оба дома. Из колокола всё ещё доносится тихий третий голос. Почему он знает вашу песенку?',
    'За стеклом пряталась маленькая Капля. Она восемь лет пела в колокол, чтобы вы слышали друг друга. Теперь можно спеть втроём.',
  ],
]
export const blue = (s) => s.end === 1 || (s.end === 2 && s.blue === true)
export const talent = (s) =>
  blue(s)
    ? 'Синий шарф · прыжок заряжает следующий удар на +5. От воды расходятся синие искры.'
    : 'Жёлтый шарф · когда щит босса падает, ты восстанавливаешь 3 ОЗ.'
export const expedition = (s) => (s.zone === 'arena' ? s.depths?.run : null)
export const buff = (s, id) => expedition(s)?.gifts.filter((x) => x === id).length || 0
export const guardian = (s) => {
  const r = expedition(s)
  return r ? r.order[r.index] : -1
}
export function validDepths(s) {
  const d = s.depths
  if (s.blue !== undefined && typeof s.blue !== 'boolean') return false
  if (s.zone === 'arena' && (!s.hand || !d?.run || d.run.pick)) return false
  if (d === undefined) return true
  const int = (n) => Number.isSafeInteger(n) && n >= 0
  if (!d || s.end < 0 || s.kills !== 3 || !int(d.wins) || !int(d.best) || d.best > 3 || !int(d.cleared))
    return false
  const r = d.run
  if (d.last !== undefined && (!int(d.last) || d.last > 2)) return false
  if (!r) return r === null
  return (
    int(r.mode) &&
    r.mode < 3 &&
    int(r.tide) &&
    r.tide < 3 &&
    int(r.index) &&
    r.index <= 3 &&
    Array.isArray(r.order) &&
    r.order.length === 4 &&
    r.order[3] === 3 &&
    [0, 1, 2].every((k) => r.order.includes(k)) &&
    typeof r.pick === 'boolean' &&
    Array.isArray(r.gifts) &&
    r.gifts.length === r.index - Number(r.pick) &&
    r.gifts.every((k) => int(k) && k < 3)
  )
}
export function beginRun(s, mode, rand = Math.random) {
  if (s.zone !== 'home' || s.end < 0 || s.kills !== 3 || !s.hand || !modes[mode]) return false
  const d = (s.depths ??= { wins: 0, cleared: 0, best: 0, run: null })
  const order = [0, 1, 2, 3]
  for (let i = 2; i >= 1; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const tide = d.run ? (d.run.tide + 1) % 3 : Math.floor(rand() * 3)
  d.run = { mode, tide, order, index: 0, pick: false, gifts: [] }
  return true
}
export function chooseGift(s, n) {
  const r = s.depths?.run
  if (s.zone !== 'home' || !r?.pick || ![0, 1, 2].includes(n)) return false
  r.gifts.push(n)
  r.pick = false
  return true
}
export function completeLeg(s) {
  const r = expedition(s)
  if (!r || r.pick) return
  const d = s.depths
  const last = r.index === 3
  const coins = (last ? 30 : 8) * (r.mode + 1)
  s.coins += coins
  award(s, last ? 55 : 15)
  d.cleared++
  const result = { last, coins, mode: r.mode, boss: r.order[r.index] }
  if (last) {
    d.last = r.mode
    d.wins++
    d.best = Math.max(d.best, r.mode + 1)
    d.run = null
  } else {
    r.index++
    r.pick = true
  }
  s.zone = 'home'
  s.room = 0
  s.d = 0
  s.hp = hp(s)
  return result
}
export function arenaObjects(s, add) {
  const k = guardian(s)
  if (k === 0 || k === 3) {
    add('seal', 9, 10, k === 0 ? 'Якорь' : 'Луна')
    add('seal', 15, 10, k === 0 ? 'Якорь' : 'Солнце')
  }
  if (k === 2) {
    add('seal', 8.5, 9, 'Мята')
    add('seal', 12, 12, 'Лотос')
    add('seal', 15.5, 9, 'Астра')
  }
}
export function prepare(g) {
  const r = expedition(g.s),
    id = guardian(g.s)
  const max = [76, 104, 144][r.mode] + r.index * 10 + Math.min(g.s.depths.wins, 6) * 4
  g.boss = {
    boss: true,
    warden: id,
    x: 12,
    y: 7,
    stage: 'start',
    flash: 0,
    wait: 1.4,
    hp: max,
    max,
    open: 0,
    round: 0,
    phase: 1,
    mark: 0,
    stack: 0,
    hold: 0,
    storm: 3.2,
  }
  g.enemies = [g.boss]
  g.bossHint = ['Ква у левого якоря', 'Перепрыгни волну', 'Квакни у мяты', 'Займи обе плиты с эхом'][id]
}
const near = (a, b) => a && b && Math.hypot(a.x - b.x, a.y - b.y) < 1.55
export function heroCall(g) {
  const b = g.boss
  if (b.warden !== 2 || b.open > 0) return
  if (!near(g.objs[b.mark], g.p)) {
    g.ui.toast('Ищи цветок с золотой меткой')
    return
  }
  advance(g)
}
function advance(g) {
  const b = g.boss
  b.mark = (b.mark + 1) % (g.objs.length || 1)
  b.stack++
  if (b.stack >= b.phase || b.warden === 3) {
    b.stack = 0
    b.hold = 0
    g.expose([5.6, 4.7, 3.8][expedition(g.s).mode])
  } else {
    b.stage = 'start'
    b.wait = 0.65
    g.fx('pulse', g.p, 0.4)
    g.ui.sound('chirp')
    g.bossHint = ['Другой якорь!', 'Ещё одна волна!', 'Теперь • ' + g.objs[b.mark]?.name][b.warden]
  }
}
export function animateTrial(g, dt) {
  const b = g.boss,
    r = expedition(g.s),
    p = g.p
  const delay = [1.28, 1, 0.87][r.mode]
  const time = delay * (g.ui.opts.slow ? 1.6 : 1)
  if (b.hp <= b.max / 2 && b.phase === 1) {
    b.phase = 2
    b.open = 0
    b.wait = 1.1
    b.stage = 'start'
    b.stack = 0
    b.hold = 0
    g.hazards = []
    g.ui.toast('Вторая фаза · ' + ['Два якоря', 'Две волны', 'Два цветка', 'Удерживай обе плиты'][b.warden])
    g.fx('pulse', b, 0.8, '#ffb354')
  }
  b.storm -= dt
  if (b.storm <= 0) {
    const radius = r.tide === 1 ? 1.65 : 1.42
    g.strike(p, radius, 1.42 * delay, r.tide === 1 ? 2 : 0)
    if (r.tide === 2 || r.mode === 2) g.strike({ x: p.x + (p.x < 12 ? 2 : -2), y: p.y }, 1.45, 2 * delay)
    if (r.tide === 0) g.strike({ x: b.x, y: b.y + 1.6 }, 1.6, 1.8 * delay)
    b.storm = [4.2, 3.15, 2.4][r.mode] - (b.phase - 1) * 0.45
  }
  if (b.open > 0) return
  if (b.stage === 'open') {
    b.stage = 'start'
    b.wait = 0.6
  }
  if (b.warden === 3) {
    const [a, z] = g.objs
    const both = (near(g.echo, a) && near(p, z)) || (near(g.echo, z) && near(p, a))
    b.hold = both ? b.hold + dt : 0
    g.bossHint = both ? 'Держи обе плиты!' : g.echo ? 'Беги на вторую плиту' : 'Ква на одной из плит'
    if (b.hold >= (b.phase === 1 ? 0.2 : 1.25)) advance(g)
    else if (b.wait <= 0) {
      g.strike(p, 1.8, 1.5 * delay)
      b.wait = 2.7 * time
    }
    return
  }
  if (b.warden === 2) {
    g.bossHint = 'Ква • ' + g.objs[b.mark].name + (b.phase === 2 ? ' ' + (b.stack + 1) + '/2' : '')
    if (b.wait <= 0) {
      for (const [i, o] of g.objs.entries()) if (i !== b.mark) g.strike(o, 1.5, 1.35 * delay)
      b.wait = 2.35 * time
    }
    return
  }
  if (b.wait > 0) return
  if (b.warden === 0) {
    const anchor = g.objs[b.mark]
    if (b.stage === 'charge') {
      if (near(anchor, b.aim)) advance(g)
      else {
        b.wait = 1
        b.stage = 'start'
      }
      return
    }
    b.aim = near(g.echo, anchor) ? { x: anchor.x, y: anchor.y } : { x: p.x, y: p.y }
    b.stage = 'charge'
    b.wait = 1.4 * delay * (g.ui.opts.slow ? 2 : 1)
    g.strike(b.aim, 1.7, 1.4 * delay)
    g.bossHint = near(b.aim, anchor)
      ? 'Отойди от якоря!'
      : 'Ква у ' + (b.mark ? 'правого' : 'левого') + ' якоря'
  } else if (b.stage === 'wave') {
    if (g.jump > 0) advance(g)
    else {
      g.damage(7)
      if (g.boss !== b) return
      b.wait = 1
      b.stage = 'start'
      g.bossHint = 'Прыгай в момент вспышки'
    }
  } else {
    b.stage = 'wave'
    b.wait = b.duration = 1.9 * time
    g.bossHint = 'Прыгай на золотом кольце'
  }
}
export function rareDrop(s, boss, rand = Math.random) {
  const id = rand() < (boss ? 0.06 : 0.006) ? 'comet' : null
  if (!id || s.gates.includes(id)) return false
  s.gates.push(id)
  return true
}
