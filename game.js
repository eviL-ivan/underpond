import { rambleStart, rambleAction, singToKoi, isRamble } from './ramble.js'
import { strength, defense, range, cooldown, echoTime, voiceDelay } from './loadout.js'
import { mineAction, mineOpen, isCrystal, tuneCrystal, echoReady } from './chimes.js'
import { groveArrival } from './grove.js'
import { breezeSpot } from './cottage.js'
import { sketch } from './sketches.js'
import { windAction, windArrival } from './wind.js'
import { live } from './residents.js'
import { hall, fit } from './arenas.js'
import { beyond, prepareAbyss, abyssCall, abyssBattle, finishAbyss, canDescend } from './abyss.js'
import { dockPoint, through } from './edges.js'
import { makeRoom, isVenue } from './rooms.js'
import { plan, slide, overlaps } from './navigation.js'
import { onLand, terrain } from './biomes.js'
import { equipped, oreLevel, isRegion, regions } from './loot.js'
import { camp, isHike, constrain, ahead } from './hikes.js'
import { helpInBattle, protect, findEgg } from './pets.js'
import { wide, vertical, destination, trailAction, completeTrails } from './trails.js'
import { placeId, pacing, keepsake, routes } from './hero.js'
import { newVillage, nextDay, walkBounds } from './village.js'
import { areas, labels, bosses, creatures, metals, relics, weapons, buildings, npcs } from './content.js'
import { dist, clamp, roomId, objects, lockExit, objective } from './world.js'
import { canFish, home, award, hp, count, collect, pick, unlock } from './rules.js'
import { onShore, shores, shoreAction, shakeRushes } from './shores.js'
import { positionBuddy, follow, hearts } from './companion.js'
import { afloat } from './guild.js'
import { onEntrance } from './passages.js'
import { blue, animateTrial, heroCall, expedition, prepare, buff, completeLeg, rareDrop } from './trials.js'
const passages = new Set([
  'toWoods',
  'springGate',
  'owlGate',
  'glade',
  'beach',
  'meadow',
  'quarry',
  'moonDoor',
  'hike',
  'balloon',
  'ridge',
  'echoArch',
  'exit',
  'back',
  'door',
])
export class Game {
  // Trigger on a step towards the threshold. Passing by a wall or walking out never counts.
  walkIn(x, y) {
    const { p, s } = this
    for (const o of this.objs) {
      if (o.hidden || Math.abs(p.x - o.x) > 1.3 || Math.abs(p.y - o.y) > 0.75) continue
      const k = o.type
      if (isVenue(k) || k === 'quarry') {
        if (
          p.dy < -0.32 &&
          y > o.y + 0.52 &&
          p.y <= o.y + 0.52 &&
          Math.abs(p.x - o.x) < (k === 'quarry' ? 0.92 : 1.12)
        )
          return o
        continue
      }
      if (!passages.has(k) || this.boss || this.enemies.length) continue
      if (
        (k === 'exit' && lockExit(this)) ||
        (k === 'echoArch' && !mineOpen(s)) ||
        (k === 'door' && !s.gates.includes('rescue'))
      )
        continue
      if (Math.hypot(x - o.x, y - o.y) > 0.67 && dist(p, o) <= 0.67) return o
    }
  }
  constructor(s, ui) {
    this.s = s
    this.ui = ui
    this.t = 0
    this.effects = []
    this.load()
  }
  save() {
    this.s.rev++
    this.ui.persist(this.s)
  }
  fx(type, pos, n = 0.46, color = '#ffdc7f', txt = '') {
    this.effects.push({ type, x: pos.x, y: pos.y, life: n, max: n, color, txt })
  }
  ping(txt, pos = this.p, col = '#ffe98c') {
    this.fx('text', pos, 1.3, col, txt)
  }
  get objs() {
    return this.inside?.objects ?? this.exterior
  }
  set objs(list) {
    // Collection, construction and quest updates can rebuild the static list.
    for (const o of list) {
      const current = this.exterior?.find((a) => a.routine && a.key === o.key)
      if (current && current !== o) Object.assign(o, { x: current.x, y: current.y, routine: current.routine })
    }
    this.exterior = list
  }
  get view() {
    return this.inside?.view ?? this.s
  }
  changeFloor(x, y, dy) {
    this.p = { x, y, dx: 0, dy }
    this.buddy = positionBuddy(this)
    this.jump = 0
    this.goal = this.mining = this.echo = this.focus = this.flight = null
    this.effects = []
  }
  enterRoom(id, restoring = false) {
    if (this.inside || !isVenue(id) || !this.exterior.some((o) => o.type === id)) return false
    this.inside = makeRoom(id, this.s)
    const floor = this.inside.floor
    this.inside.view = { zone: 'indoors', floor }
    this.s.indoor = id
    this.changeFloor(floor.door.x, floor.door.y - 2.65, -1)
    if (!restoring) {
      this.ui.sound('lily1')
      this.save()
      this.ui.floor?.()
    }
    return true
  }
  refreshCottage() {
    if (this.inside?.id !== 'cottage') return
    const previous = this.inside.floor
    this.inside = makeRoom('cottage', this.s)
    const { floor } = this.inside
    this.inside.view = { zone: 'indoors', floor }
    if (previous !== floor || this.objs.some((o) => overlaps(this.p, o)))
      this.changeFloor(floor.door.x, floor.door.y - 2.65, -1)
    else this.goal = this.focus = null
    this.save()
  }
  leaveRoom() {
    if (!this.inside) return
    const o = this.exterior.find((o) => o.type === this.inside.id)
    this.inside = null
    if (this.s.cottage?.guest) this.s.cottage.guest = null
    delete this.s.indoor
    if (o) {
      const step = plan(this.s, o, { x: o.x, y: o.y + 0.96 }, this.objs)
      this.changeFloor(step.x, step.y, 1)
    } else this.load()
    this.save()
    this.ui.floor?.()
  }
  load() {
    this.inside = null
    const s = this.s,
      d = s.d,
      r = s.room
    this.p = {
      x: 12,
      y: s.zone === 'home' ? 10 : s.zone === 'festival' ? 12 : s.zone === 'gate' ? 13 : 13.5,
      dx: 0,
      dy: -1,
    }
    if (isRegion(s)) this.p.y = 15.8
    if (s.zone === 'tokyo') Object.assign(this.p, { x: 1.55, y: 15 })
    if (isHike(s)) Object.assign(this.p, camp(s))
    Object.assign(this.p, windArrival(s.zone), rambleStart(s.zone))
    this.release = null
    if (s.hero && !s.hero.places.includes(placeId(s))) s.hero.places.push(placeId(s))
    this.crossing = null
    this.rebound = false
    this.exterior = objects(s)
    this.buddy = positionBuddy(this)
    this.petWait = 0
    this.pearlUsed = false
    this.bossHint = ''
    this.boss = null
    this.enemies = []
    this.effects = []
    this.echo = null
    this.cd = 0
    this.hopcd = 0
    this.castcd = 0
    this.immune = 0
    this.jump = 0
    this.sticky = 0
    this.scan = 0
    this.mining = null
    this.goal = null
    this.landTime = this.swingTime = this.callTime = -10
    this.healed = false
    this.bonus = false
    this.hazards = []
    this.flight = null
    if (s.indoor && !this.enterRoom(s.indoor, true)) delete s.indoor
    if (beyond(s)) prepareAbyss(this)
    if (s.zone === 'arena') prepare(this)
    if (s.zone === 'dungeon') {
      if (r === 2)
        for (let k = 0; k < 4; k++) {
          const key = roomId(s) + '/' + k
          if (!s.down.includes(key))
            this.enemies.push({
              key,
              kind: d * 2 + (k % 2),
              x: [7, 16, 12, 18][k],
              y: [9, 11, 5, 6][k],
              hp: 12 + 6 * d,
              max: 12 + 6 * d,
              wait: 1 + k * 0.4,
              flash: 0,
            })
        }
      if (r === 4) {
        let max = [72, 108, 144][d]
        this.enemies = [
          (this.boss = {
            boss: true,
            x: 12,
            y: 6,
            kind: d,
            hp: max,
            max,
            wait: 1,
            open: 0,
            flash: 0,
            round: 0,
            stage: 'start',
          }),
        ]
        this.bossHint = ['Оставь эхо у столба', 'Найди нужную книгу', 'Оставь эхо в круге'][d]
      }
    }
  }
  fly() {
    const s = this.s,
      terminal = this.exterior.find((o) => o.type === 'airport')
    if (!terminal || (this.inside ? this.inside.id !== 'airport' : dist(this.p, terminal) > 1.8)) return false
    if (s.zone === 'home') {
      if (!s.gates.includes('flew')) s.gates.push('flew')
      Object.assign(s, { zone: 'tokyo', d: 0, room: 0 })
    } else if (s.zone === 'tokyo') home(s)
    else return false
    delete s.indoor
    this.load()
    if (s.zone === 'home') Object.assign(this.p, { x: 0, y: 2 })
    this.save()
    this.ui.enter()
    return true
  }
  go(zone, d = 0, room = 0) {
    const s = this.s,
      previous = s.zone
    if (isRamble(zone) && previous !== 'woods') return
    if (zone === 'chimes' && (!mineOpen(s) || s.zone !== 'honey')) return
    if (zone === 'tokyo' || s.zone === 'tokyo') return
    if (beyond(s) && zone !== 'home' && zone !== 'chorus' && zone !== 'hush') return
    if (zone === 'chorus') {
      if (!s.hand || !s.kills || d !== 0) return
      if (
        room === 0
          ? s.zone !== 'home'
          : room === 1
            ? s.zone !== 'chorus' || s.room !== 0 || !s.gates.includes('voices')
            : room !== 2 ||
              !s.gates.includes('king') ||
              !(s.zone === 'home' || (s.zone === 'chorus' && s.room === 1))
      )
        return
    }
    if (zone === 'hush') {
      if (!s.hand || !canDescend(s, d)) return
      if (
        room === 0
          ? s.zone !== 'chorus' || s.room !== 2
          : s.zone !== 'hush' || s.d !== d || s.room + 1 !== room || room > 2 || this.enemies.length
      )
        return
    }
    if (zone === 'orchid' && (!completeTrails(s) || s.zone !== 'woods')) return
    if (zone === 'nursery' && !afloat(s)) return
    if (zone === 'arena' && (!s.depths?.run || s.depths.run.pick || s.zone !== 'home')) return
    if (zone === 'meadow') {
      if (!['home', 'festival'].includes(s.zone)) return
      s.village ??= newVillage()
      s.villageFrom = s.zone
    } else if (s.zone === 'meadow') {
      zone = s.villageFrom
      delete s.villageFrom
    }
    if (Object.hasOwn(shores, zone)) {
      if (!onShore(s)) {
        if (!['home', 'festival'].includes(s.zone)) return
        s.shoreFrom = s.zone
      }
    } else if (onShore(s)) {
      zone = s.shoreFrom
      delete s.shoreFrom
    }
    if (zone === 'home' && (isRegion(s) || ['quarry', 'dungeon'].includes(s.zone))) nextDay(s, true)
    if (zone === 'home') home(s)
    else {
      Object.assign(s, { zone, d, room })
      if (room === 4 || zone === 'arena' || beyond(s)) s.hp = hp(s)
      else if (zone === 'dungeon' && s.hero?.mode === 0) s.hp = Math.min(hp(s), s.hp + 6)
    }
    if (s.cottage?.guest) s.cottage.guest = null
    delete s.indoor
    if (zone === 'dungeon' && !s.seen.includes(roomId(s))) s.seen.push(roomId(s))
    this.load()
    const arrive = groveArrival(zone, previous) || windArrival(zone, previous) || this.roadArrival(previous)
    if (arrive) this.changeFloor(arrive.x, arrive.y, 1)
    this.save()
    this.ui.enter()
  }
  roadArrival(previous) {
    if (isHike(this.s)) return
    const gate = this.objs.find(
      (o) => (o.type === 'trailWest' || o.type === 'trailEast') && destination(this.s, o.type) === previous,
    )
    if (gate) return { x: gate.x + (gate.type === 'trailWest' ? 2.35 : -2.35), y: gate.y }
  }
  get nearest() {
    const nearby = this.objs.filter((o) => !o.hidden && dist(this.p, o) < (o.type === 'kiln' ? 2.2 : 1.75))
    return nearby.sort((a, b) => dist(a, this.p) - dist(b, this.p))[0]
  }
  get target() {
    return this.enemies
      .filter((e) => dist(e, this.p) < range(this.s))
      .sort((a, b) => dist(a, this.p) - dist(b, this.p))[0]
  }
  towards(o) {
    if (!o) return
    this.goal = plan(this.view, this.p, o, this.objs)
  }
  tap(x, y) {
    if (this.crossing) return
    const obj = this.objs
      .filter((o) => !o.hidden && (Math.hypot(o.x - x, o.y - y) < 1.07 || onEntrance(this.view, o, x, y)))
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
    const enemy = this.enemies.find((e) => Math.hypot(e.x - x, e.y - y) < 1.3)
    if (enemy && dist(enemy, this.p) < 5.5) {
      this.cast(enemy)
      return
    }
    if (obj && dist(obj, this.p) < 1.7) {
      this.goal = null
      this.interact(obj)
      return
    }
    if (
      !obj &&
      !this.enemies.length &&
      this.buddy &&
      Math.hypot(x - this.buddy.x, y - this.buddy.y + 0.4) < 0.75
    )
      return this.ui.visit(this.buddy.id === 'bead' ? 'bead' : 'shelter')
    if (this.inside) return this.towards(obj || { x, y })
    const side = !obj && through(this.s, { x, y }, x - this.p.x, y - this.p.y, this.objs)
    if (side) return this.towards(this.objs.find((o) => o.type === side))
    if (hall(this.s) || terrain[this.s.zone]) return this.towards(obj || { x, y })
    this.towards(
      obj ||
        (isHike(this.s)
          ? constrain(this.s, { x, y })
          : dockPoint(this.s, { x, y }) || {
              x: clamp(x, ...walkBounds(this.s)),
              y: clamp(y, ...vertical(this.s)),
            }),
    )
  }
  action() {
    if (this.crossing) return
    if (this.mining) return
    if (this.target) this.cast(this.target)
    else if (this.nearest) this.interact(this.nearest)
    else if (this.enemies.length) this.ui.toast('Подойди ближе к противнику')
    else this.ui.guide()
  }
  hop() {
    if (this.crossing) return
    const bounce = this.s.hero?.role === 'scout' && this.jump > 0 && this.jump < 0.27 && !this.rebound
    if (!bounce && (this.hopcd > 0 || this.jump > 0)) return
    const p = this.p
    const [left, right] = walkBounds(this.view)
    const [top, bottom] = vertical(this.view)
    const landing = { x: p.x + p.dx * 2, y: p.y + p.dy * 2 }
    if (
      !hall(this.view) &&
      !terrain[this.view.zone] &&
      !through(this.view, landing, p.dx, p.dy, this.objs) &&
      !dockPoint(this.view, landing) &&
      (p.x + p.dx * 2 < left || p.x + p.dx * 2 > right || p.y + p.dy * 2 < top || p.y + p.dy * 2 > bottom)
    )
      return
    this.goal = null
    this.rebound = bounce
    if (bounce) {
      this.flight.queued = true
      return
    }
    this.jump = 0.32
    this.flight = { x: p.dx, y: p.dy }
    this.hopcd = (this.s.skills[0] ? 0.65 : 0.8) - (equipped(this.s, 'battery') ? 0.15 : 0)
    this.mining = null
    this.ui.sound('hop')
    if (blue(this.s)) {
      this.bonus = true
      this.fx('pulse', p, 0.5, '#59caff')
    }
    if (this.s.skills[0] >= 3) this.bonus = true
  }
  croak() {
    if (this.cd > 0 || this.crossing) return
    const s = this.s,
      song = s.hero?.role === 'singer' ? 2 : 0,
      p = this.p,
      rad =
        (equipped(s, 'sunpin') ? 3 : 0) +
        song +
        (s.skills[1] >= 2 ? 5 : 3) +
        (this.buddy?.id === 'bead' && hearts(s) === 4 ? 2 : 0)
    this.callTime = this.t
    this.cd = voiceDelay(s)
    this.echo = {
      x: p.x,
      y: p.y,
      left: echoTime(s),
    }
    if (s.zone === 'honey' && echoReady(this) && this.ui.opts?.slow) this.echo.left = 20
    this.fx('pulse', p, 0.8, '#a4ffef')
    this.ui.sound('croak')
    this.scan = 5
    if (this.buddy) this.pet()
    for (const o of this.objs)
      if ([...npcs, 'granny', 'dot', 'bead', 'angler', 'crab'].includes(o.type) && dist(p, o) < 3)
        this.fx('heart', o, 1.3)
    if (song) {
      this.fx('music', p, 1.3)
      if (this.nearest?.type.startsWith('shortcut')) this.cross(this.nearest)
    }
    if (this.inside) {
      if (this.inside.breeze) {
        const spot = breezeSpot(this.inside, this.ui.opts?.calm ? 1 : this.t)
        this.fx('heart', spot, 1.25)
        this.ping(['Ква-а!', 'Кви-и!', 'Ква?..', 'Ква-ква!'][this.inside.calls || 0], spot)
        this.inside.calls = ((this.inside.calls || 0) + 1) % 4
      } else this.fx('heart', this.objs[0], 1.2)
      return
    }
    if (shakeRushes(this) || singToKoi(this)) this.objs = objects(s)
    for (let o of this.objs) if (o.hidden && dist(p, o) <= rad) o.hidden = false
    if (
      s.zone === 'festival' &&
      s.step === 2 &&
      dist(
        p,
        this.objs.find((o) => o.type === 'bell'),
      ) < 2
    ) {
      this.ui.swap()
      return
    }
    if (
      s.zone === 'dungeon' &&
      s.room === 3 &&
      s.d === 1 &&
      dist(
        p,
        this.objs.find((o) => o.type === 'pad'),
      ) < 1.6
    ) {
      if (!s.gates.includes('book')) s.gates.push('book')
      this.objs = objects(s)
      this.save()
    }
    if (beyond(s)) abyssCall(this)
    if (expedition(s)) heroCall(this)
    if (this.boss && s.d === 1 && this.boss.stage === 'books') {
      const books = this.objs.filter((o) => o.type === 'book'),
        idx = books.findIndex((o) => dist(o, p) < 1.8)
      if (idx === this.boss.page) this.expose(5)
      else if (idx >= 0) {
        this.strike(p, 1.6, 1, 1)
        this.ui.toast('Не та страница!')
      }
    }
  }
  pet() {
    if (!this.buddy) return
    this.buddy.joy = 1
    this.fx('heart', this.buddy, 1.2)
    this.ui.sound('chirp')
  }
  cross(o) {
    const s = this.s,
      trail = routes[s.zone]
    if (!s.hero || !trail || this.crossing || dist(this.p, o) > 1.8) return
    const [x, y] = trail[o.type === 'shortcut0' ? 1 : 0]
    this.goal = null
    this.jump = 0
    this.mining = null
    this.crossing = { from: { ...this.p }, x, y, t: 0, role: s.hero.role }
    if (!s.hero.routes.includes(s.zone)) {
      s.hero.routes.push(s.zone)
      this.ui.toast(
        {
          scout: 'Лист подбросил тебя!',
          maker: 'Построен постоянный мост',
          singer: 'Кувшинки услышали тебя!',
        }[s.hero.role],
      )
      if (s.hero.role === 'maker')
        for (const pt of this.objs) if (pt.type.startsWith('shortcut')) pt.name = 'Настил'
      this.save()
    }
    this.ui.sound(s.hero.role === 'maker' ? 'mine' : s.hero.role === 'singer' ? 'lily0' : 'hop')
  }
  interact(o, serving = false) {
    const s = this.s,
      k = o.type
    if (!serving) {
      if (this.inside) {
        const room = this.inside
        if (k === 'leave') return this.leaveRoom()
        if (room.id === 'cottage') return this.ui.cottageAction(o.piece || k)
        if (k === 'feature' || k === 'detail') {
          this.fx(k === 'detail' ? 'music' : 'spark', o, 0.9)
          this.ui.sound(k === 'detail' ? 'lily2' : 'lily0')
          return this.ui.dialog([['Пип', k === 'feature' ? room.secret : room.tip]])
        }
        if (k !== 'host') return
        room.served = true
        if (room.line) return this.ui.dialog([[room.host, room.line]])
        return this.interact({ type: room.service }, true)
      }
      if (isVenue(k)) return this.enterRoom(k)
    }
    if (k === 'sketch') return sketch(this, o)
    if (rambleAction(this, k) || mineAction(this, k) || windAction(this, k)) return
    const road = destination(s, k)
    if (road) return this.go(road)
    if (k === 'moonDoor') return this.go(s.zone === 'woods' ? 'orchid' : 'woods')
    if (trailAction(this, k, award)) {
      this.objs = objects(s)
      this.save()
      return
    }
    if (k.startsWith('shortcut')) return this.cross(o)
    if (k === 'keepsake') {
      const clue = keepsake(s)
      if (!clue || s.gates.includes('keepsake')) return
      s.gates.push('keepsake')
      this.objs = this.objs.filter((v) => v !== o)
      this.ui.sound('loot')
      this.save()
      this.ui.dialog([
        ['Пип', clue.story],
        ['Пип', 'Надо вклеить это в дневник. Потом покажу Капле.'],
      ])
      return
    }
    if (k === 'seal' || k.startsWith('statue')) {
      this.croak()
      return
    }
    if (k === 'pie') {
      s.step = 1
      this.objs = objects(s)
      if (s.hero && this.ui.choosePie) {
        this.save()
        return this.ui.choosePie()
      }
      this.ui.dialog([
        [
          'Пип',
          'Два пирога, два бантика, две свечки. Бабушка всегда печёт на двоих. А день рождения сегодня только у меня!',
        ],
      ])
    } else if (k === 'granny' && s.zone === 'festival') {
      if (!s.step) return this.ui.toast('Сперва забери оба пирога')
      if (s.step === 1) {
        s.step = 2
        award(s, 25)
      }
      this.ui.dialog([
        [
          'Бабушка',
          'Спасибо, внучек. Поставь второй у воды. Иди к колоколу и начинай хор. Только не пугайся, если кто-нибудь ответит…',
        ],
      ])
    } else if (k === 'bell') {
      if (s.step === 2) this.croak()
      else this.ui.toast('Сначала отнеси пироги бабушке')
    } else if (k === 'dot')
      this.ui.dialog([
        ['Капля', 'Пип, в этом году дай мне спеть последнюю нотку! Ты всегда на ней смешно хрипишь.'],
      ])
    else if (k === 'pad' || k === 'book' || k === 'postBoss' || (k === 'clue' && !s.room)) this.croak()
    else if (k === 'door' || (s.zone === 'gate' && k === 'tad')) {
      if (!s.gates.includes('rescue')) return this.ui.toast('Эхо должно удерживать плиту')
      this.ui.dialog(
        [
          ['Хвостик', 'Ух! Я уже думал, тут и отращу ноги. Ты оставил на плите своё эхо!'],
          [
            'Хвостик',
            'Нам нужна печь. Набери 4 камыша и 2 камня на берегу. Если заблудишься, нажми на задание.',
          ],
        ],
        () => {
          award(s, 25)
          this.go('home')
        },
      )
    } else if (oreLevel(k, metals) >= 0 || k === 'stone') {
      const level = oreLevel(k, metals)
      if (level > pick(s)) return this.ui.toast('Нужна ' + labels['pick' + level])
      if (!this.mining) this.mining = { o, t: 0, n: 0 }
    } else if (['berry', 'reed', ...relics].includes(k)) {
      this.fx('line', { ...this.p }, 0.2, '#ff9792')
      Object.assign(this.effects.at(-1), { tx: o.x, ty: o.y })
      this.gather(o)
    } else if (k === 'back') this.go(onShore(s) ? s.shoreFrom : 'home')
    else if (k === 'boat' || k === 'yard' || k === 'sparkfish' || (k === 'angler' && canFish(s)))
      this.ui.visit(k)
    else if (onShore(s) && k !== 'fishing') {
      shoreAction(this, k)
      this.objs = objects(s)
    } else if (k === 'quarry' || k === 'glade' || k === 'beach' || k === 'meadow') this.go(k)
    else if (k === 'bridge') this.ui.map()
    else if (k === 'exit') {
      if (lockExit(this)) return this.ui.toast(lockExit(this))
      this.go('dungeon', s.d, s.room + 1)
    } else if (k === 'valve' || k === 'clue') {
      const flag = k === 'valve' ? 'plug' : roomId(s)
      if (!s.gates.includes(flag)) s.gates.push(flag)
      this.ui.toast('Проход открыт!')
      this.ui.sound('loot')
    } else this.ui.visit(k)
    this.save()
  }
  gather(o) {
    const txt = collect(this.s, o)
    this.objs = this.objs.filter((v) => v !== o)
    this.ping(txt, o)
    this.ui.sound('loot')
    this.save()
  }
  cast(enemy) {
    if (this.castcd > 0 || !this.s.hand) return
    const bell = this.s.hand === 'chime',
      kite = this.s.hand === 'kite'
    if (bell && dist(enemy, this.p) > range(this.s)) return
    this.swingTime = this.t
    this.swingDir = Math.sign(enemy.x - this.p.x) || 1
    this.castcd = cooldown(this.s)
    this.ui.sound('cast')
    this.scan = 3
    const power = strength(this.s) + (this.bonus ? (blue(this.s) ? 5 : 3) : 0)
    this.bonus = false
    if (bell) {
      for (let v of [this.p, this.echo])
        if (v) {
          this.fx('pulse', v, 0.45, '#ffdea3')
          for (let e of [...this.enemies])
            if (dist(e, v) < 2.65) this.hit(e, v === this.p ? power : power - 4)
        }
    } else {
      this.bolt(this.p, enemy)
      this.hit(enemy, power)
      const next = this.enemies.find((e) => e !== enemy && dist(e, enemy) < 4)
      if (kite && next) {
        this.bolt(enemy, next)
        this.hit(next, 4)
      }
    }
  }
  bolt(from, to) {
    this.fx('bolt', from, 0.26, '#d7ffec')
    Object.assign(this.effects.at(-1), { tx: to.x, ty: to.y })
  }
  hit(e, n) {
    if (!this.enemies.includes(e)) return
    if (e.boss && !e.open) {
      this.ping('Щит', e)
      return
    }
    e.hp -= n
    e.flash = 0.16
    this.ping('−' + n, e)
    if (e.hp > 0) return
    let s = this.s
    this.enemies = this.enemies.filter((v) => v !== e)
    this.fx('pulse', e, 0.6)
    this.ui.sound('loot')
    if (beyond(s)) return finishAbyss(this, e)
    const lucky = rareDrop(s, e.boss)
    const egg = findEgg(s, e.boss)
    if (egg) this.ui.toast('Яйцо дракончика! Открой «Питомцы» через портрет')
    if (!e.boss) {
      s.down.push(e.key)
      s.coins += 2
      award(s, 5)
      if (!egg && !this.enemies.length) this.ui.toast('Путь свободен!')
    } else {
      if (expedition(s)) {
        const result = completeLeg(s)
        this.load()
        this.save()
        this.ui.after({ ...result, lucky })
        return
      }
      const first = unlock(s, s.d)
      if (first && s.hero && s.hero.lead === null) s.hero.lead = s.hero.mode
      this.boss = null
      this.hazards = []
      s.hp = hp(s)
      nextDay(s, true)
      home(s)
      this.load()
      this.save()
      this.ui.victory(first)
    }
    if (!egg && lucky) this.ui.toast('Редкая находка! Комета в гардеробе')
    this.save()
  }
  damage(n) {
    if (this.jump > 0 || this.immune > 0) return
    if (protect(this)) return
    const loss = Math.max(1, Math.round(n * pacing(this.s).damage) - defense(this.s))
    this.s.hp -= loss
    this.immune = 0.85
    this.ping('−' + loss, this.p, '#ffa6a1')
    this.ui.sound('hurt')
    if (this.s.hp <= 0 && !this.pearlUsed && equipped(this.s, 'pearl')) {
      this.pearlUsed = true
      this.s.hp = 8
      this.immune = 1.5
      this.fx('pulse', this.p, 0.8, '#e7d2ff')
      this.ping('Жемчужина · 8 ОЗ')
      this.ui.sound('loot')
    }
    if (this.s.hp <= 0) {
      let s = this.s,
        k = beyond(s) ? s.zone + '/' + roomId(s) : expedition(s) ? 'arena/' + this.boss.warden : roomId(s)
      s.attempts[k] = (s.attempts[k] || 0) + 1
      s.hp = hp(s)
      this.load()
      this.save()
      this.ui.defeat(s.attempts[k])
    } else this.save()
  }
  strike(at, r, delay, kind = 0) {
    delay *= pacing(this.s).time
    this.hazards.push({
      ...(hall(this.s) ? fit(hall(this.s), at) : { x: at.x, y: at.y }),
      r,
      kind,
      t: delay * (this.ui.opts.slow ? 2 : 1),
      max: delay * (this.ui.opts.slow ? 2 : 1),
    })
  }
  expose(t) {
    const b = this.boss
    if (this.s.end >= 0 && !blue(this.s)) this.s.hp = Math.min(hp(this.s), this.s.hp + 3)
    t *= pacing(this.s).open
    b.open = t
    b.stage = 'open'
    b.round++
    b.wait = t
    this.bossHint = 'Щит снят! Атакуй'
    this.ui.sound('loot')
  }
  battle(dt) {
    const s = this.s,
      b = this.boss,
      p = this.p
    for (let h of [...this.hazards]) {
      h.t -= dt
      if (h.t <= 0) {
        this.hazards = this.hazards.filter((v) => v !== h)
        this.fx('pulse', h, 0.38, '#ff856d')
        if (h.kind === 'note' && b && this.echo && dist(h, this.echo) < h.r) b.answer = true
        if (dist(p, h) < h.r && this.jump <= 0) {
          if (h.kind === 2 && s.wear !== 'rain') this.sticky = 1.6
          this.damage(b ? 8 : 5)
          if (this.p !== p) return
        }
      }
    }
    for (let e of this.enemies) {
      e.flash = Math.max(0, e.flash - dt)
      e.wait -= dt
      if (e.boss) continue
      e.moving = false
      e.wind = Math.max(0, (e.wind || 0) - dt)
      e.seed ??= e.x * 0.53 + e.y
      const target = this.echo && dist(e, this.echo) < dist(e, p) ? this.echo : p
      let l = dist(e, target)
      if (e.wait <= 0 && l < (e.kind % 2 ? 5 : 1.75)) {
        this.strike(target, e.kind % 2 ? 1.45 : 1.1, 0.95, e.kind)
        e.wind = e.delay = this.hazards.at(-1).max
        if (s.hero?.mode === 2)
          this.strike({ x: target.x + (target.x > 12 ? -1.65 : 1.65), y: target.y }, 1.45, 1.62, e.kind)
        if (e.kind === 5) this.strike(target, 2, 1.9, e.kind)
        e.wait = 2.7 * pacing(s).time
      } else if (l > 1.3 && e.wait < 1.6) {
        e.moving = true
        e.x += ((target.x - e.x) / l) * dt * 1.5
        e.y += ((target.y - e.y) / l) * dt * 1.5
      }
    }
    if (!b) return
    b.open = Math.max(0, b.open - dt)
    if (beyond(s)) return abyssBattle(this)
    if (expedition(s)) {
      animateTrial(this, dt)
      return
    }
    const hard = b.hp <= b.max / 2,
      t = (this.ui.opts.slow ? 2 : 1) * pacing(s).time
    if (hard && !b.enraged) {
      b.enraged = true
      this.ui.toast(
        ['Улитка · двойной рывок и след слизи', 'Архив · чернила у ложных книг', 'Хор · ответные волны'][s.d],
      )
      this.fx('pulse', b, 0.8, '#ffb979')
    }
    if (b.wait > 0) return
    if (s.hero?.mode === 2) this.strike({ x: p.x + (p.x > 12 ? -1.7 : 1.7), y: p.y }, 1.5, 1.9)
    if (!s.d) {
      const post = this.objs.find((o) => o.type === 'postBoss')
      if (b.stage === 'charge') {
        this.fx('pulse', b.aim, 0.6, '#ffb156')
        this.ui.sound('mine')
        if (dist(b.aim, post) < 1.9 && (!hard || b.double)) {
          b.double = false
          this.expose(4)
          return
        }
        if (hard && !b.double) {
          b.double = true
        } else {
          b.double = false
          b.wait = 1.1
          b.stage = 'start'
          return
        }
      }
      this.bossHint = 'Квакай у столба и отойди'
      b.aim = this.echo && dist(this.echo, post) < 1.9 ? { ...this.echo } : { ...p }
      b.stage = 'charge'
      b.wait = 1.4 * t
      this.strike(b.aim, 1.7, 1.35)
      if (hard)
        for (const f of [0.33, 0.67])
          this.strike({ x: b.x + (b.aim.x - b.x) * f, y: b.y + (b.aim.y - b.y) * f }, 1.1, 1.6 + f, 2)
    } else if (s.d === 1) {
      b.page = (b.round + 1 + (hard ? 1 : 0)) % 3
      b.stage = 'books'
      b.wait = 4 * t
      this.bossHint = 'Квакни у книги • ' + ['Луна', 'Лист', 'Звезда'][b.page]
      this.strike(p, 1.8, 1.55)
      if (hard) for (let i = 0; i < 3; i++) if (i !== b.page) this.strike({ x: 7 + 5 * i, y: 8 }, 1.5, 2.1, 2)
    } else {
      if (b.stage !== 'notes') {
        b.stage = 'notes'
        b.note = 0
        b.answer = false
      }
      if (b.note >= 3) {
        if (b.answer) this.expose(6)
        else {
          b.stage = 'start'
          b.wait = 1.7
        }
        return
      }
      this.bossHint = b.answer ? 'Перепрыгни волну!' : 'Оставь эхо в красном круге'
      this.strike(p, hard ? 2.2 : 1.65, 1.35, 'note')
      if (hard) this.strike({ x: 24 - p.x, y: p.y }, 1.45, 2.15)
      b.note++
      b.wait = 1.66 * t
    }
  }
  tick(dt, input) {
    const p = this.p,
      s = this.s
    this.t += dt
    live(this, dt)
    for (let prop of ['cd', 'hopcd', 'castcd', 'immune', 'sticky', 'scan', 'petWait'])
      this[prop] = Math.max(0, this[prop] - dt)
    this.effects = this.effects.filter((f) => (f.life -= dt) > 0)
    if (this.echo && (this.echo.left -= dt) <= 0) {
      if (s.skills[1] >= 3) for (let en of this.enemies) if (!en.boss && dist(this.echo, en) < 3) en.wait += 1
      this.echo = null
    }
    if (this.crossing) {
      const trip = this.crossing,
        last = trip.t
      trip.t = Math.min(1, last + dt * (trip.role === 'scout' ? 1.5 : 1))
      const q = trip.t * trip.t * (3 - 2 * trip.t)
      p.x = trip.from.x + (trip.x - trip.from.x) * q
      p.y = trip.from.y + (trip.y - trip.from.y) * q
      p.dx = Math.sign(trip.x - trip.from.x)
      p.dy = Math.sign(trip.y - trip.from.y)
      p.walk = true
      if (Math.floor(last * 4) !== Math.floor(trip.t * 4)) {
        this.fx(trip.role === 'singer' ? 'music' : 'pulse', p, 0.4, '#b3ffb2')
        if (trip.role === 'singer') this.ui.sound('lily' + (Math.floor(trip.t * 4) % 3))
      }
      follow(this, dt)
      if (q === 1) {
        this.crossing = null
        this.goal = null
        p.walk = false
        if (trip.toMine) this.go('chimes')
      }
      return
    }
    let { x, y } = input
    if (x || y) this.goal = null
    if (this.goal) {
      let l = dist(p, this.goal),
        obj = this.goal.object
      if (l < 0.17 || (obj && !this.goal.exact && dist(obj, p) < 0.94)) {
        this.goal = null
        if (obj) {
          this.interact(obj)
          return
        }
      } else {
        const path = this.goal.path
        if (path?.length && dist(p, path[0]) < 0.2) path.shift()
        const to = isHike(s) ? ahead(s, p, this.goal) : path?.[0] || this.goal
        const distance = Math.max(0.001, dist(p, to))
        x = (to.x - p.x) / distance
        y = (to.y - p.y) / distance
      }
    }
    let speed =
      this.sticky > 0
        ? 2.5
        : (wide(this.view) ? 6.25 : 4.7) * (1 + 0.12 * buff(s, 2) + (equipped(s, 'plume') ? 0.12 : 0))
    if (this.jump > 0) {
      x = this.flight.x
      y = this.flight.y
      speed = 6.25 * Math.min(1, this.jump / dt)
      this.jump = Math.max(0, this.jump - dt)
      if (!this.jump && this.flight.queued) {
        this.flight.queued = false
        this.jump = 0.32
        this.hopcd = (this.s.skills[0] ? 0.65 : 0.8) - (equipped(this.s, 'battery') ? 0.15 : 0)
        this.fx('spring', p, 0.5)
        this.ui.sound('hop')
      } else if (!this.jump) {
        this.landTime = this.t
        this.fx('pulse', p, 0.25, '#dbffd4')
        if (s.skills[0] >= 2 && !this.healed && p.y >= 15) {
          s.hp = Math.min(hp(s), s.hp + 2)
          this.healed = true
        }
      }
    }
    let l = Math.hypot(x, y)
    p.walk = l > 0.05
    if (p.walk) {
      const wasX = p.x,
        wasY = p.y
      p.dx = x / l
      p.dy = y / l
      this.mining = null
      const nx = p.x + (dt * x * speed) / Math.max(1, l)
      if (hall(this.view))
        Object.assign(p, fit(hall(this.view), { x: nx, y: p.y + (dt * y * speed) / Math.max(1, l) }))
      else if (terrain[s.zone])
        Object.assign(p, onLand(s, { x: nx, y: p.y + (dt * y * speed) / Math.max(1, l) }))
      else if (isHike(s)) {
        Object.assign(p, constrain(s, { x: nx, y: p.y + (dt * y * speed) / Math.max(1, l) }))
      } else {
        p.x = clamp(nx, ...walkBounds(s))
        const ny = p.y + (dt * y * speed) / Math.max(1, l)
        const dock = dockPoint(s, { x: p.x, y: ny })
        if (dock) p.y = dock.y
        else if (p.y > 17 && dockPoint(s, { x: wasX, y: p.y }) && ny > 17) {
          p.x = wasX
          p.y = dockPoint(s, { x: wasX, y: ny }).y
        } else p.y = clamp(ny, ...vertical(s))
      }
      slide(p, { x: wasX, y: wasY }, this.objs)
      if (!this.goal) {
        const door = this.inside?.floor.door
        if (door && y > 0 && p.y >= door.y - 0.06 && Math.abs(p.x - door.x) < 1.25) return this.leaveRoom()
        if (!this.inside) {
          const passage = this.walkIn(wasX, wasY)
          if (passage) return this.interact(passage)
        }
        const edge = through(this.view, p, x, y, this.objs)
        if (edge) return this.interact(this.objs.find((o) => o.type === edge))
      }
      const moved = Math.hypot(wasX - p.x, wasY - p.y)
      p.step = (p.step || 0) + moved * 2.35
      if (moved < 0.0001) {
        p.walk = false
        this.goal = null
      }
    }
    follow(this, dt)
    if (hall(this.view) && this.buddy) Object.assign(this.buddy, fit(hall(this.view), this.buddy))
    if (this.inside) return
    if (terrain[s.zone] && this.buddy) Object.assign(this.buddy, onLand(s, this.buddy))
    if (this.mining) {
      const m = this.mining
      m.t +=
        dt *
        (equipped(s, 'compass') ? 1.25 : 1) *
        (s.hero?.role === 'maker' ? 4 / 3 : 1) *
        (s.skills[2] >= 1 ? 1.333 : 1)
      if (m.t > 0.52) {
        m.t = 0
        m.n++
        this.ui.sound('mine')
        this.fx('spark', m.o, 0.4)
        if (m.n === 3) {
          this.mining = null
          if (isCrystal(m.o.type)) tuneCrystal(this, m.o)
          else this.gather(m.o)
        }
      }
    }
    if (s.zone === 'gate' && !s.gates.includes('rescue')) {
      const active = this.echo && dist(this.echo, this.objs[0]) < 1.6
      if (!active) p.x = Math.min(12.4, p.x)
      else if (p.x > 12.95 && Math.abs(p.y - 9) < 2) {
        s.gates.push('rescue')
        this.ui.sound('loot')
        this.save()
      }
    }
    if (s.zone === 'dungeon' && s.room === 3 && !s.gates.includes(roomId(s)) && this.echo && s.d !== 1) {
      const pads = this.objs.filter((o) => o.type === 'pad')
      if (
        pads.some(
          (o) => dist(o, this.echo) < 1.6 && (s.d === 0 || pads.some((u) => u !== o && dist(u, p) < 1.6)),
        )
      ) {
        s.gates.push(roomId(s))
        this.ui.toast('Шлюз открыт')
        this.save()
      }
    }
    if (this.enemies.length) {
      this.battle(dt)
      if (this.p !== p) return
      helpInBattle(this)
      if (this.p === p && input.fire && this.target) this.cast(this.target)
    }
  }
}
