import { validMine } from './chimes.js'
import { validCottage } from './cottage.js'
import { validAbyss } from './abyss.js'
import { validCharms, isRegion } from './loot.js'
import { validHero } from './hero.js'
import { validVillage } from './village.js'
import { fresh, hp, need, points, validPlot, recipe } from './rules.js'
import { fishTypes, labels, weapons, armor, buildings, relics } from './content.js'
import { validCompanion } from './companion.js'
import { shores, onShore } from './shores.js'
import { validGuild } from './guild.js'
import { validDepths } from './trials.js'
let db,
  chain = Promise.resolve()
export function valid(s) {
  const n = (x) => Number.isSafeInteger(x) && x >= 0
  if (
    !s ||
    s.version !== 1 ||
    (!isRegion(s) &&
      ![
        'chorus',
        'hush',
        'tokyo',
        'festival',
        'gate',
        'home',
        'quarry',
        'dungeon',
        'arena',
        'meadow',
        ...Object.keys(shores),
      ].includes(s.zone))
  )
    return false
  for (const [k, v] of Object.entries(fresh())) {
    if (typeof s[k] !== typeof v || s[k] == null || Array.isArray(s[k]) !== Array.isArray(v)) return false
    if (typeof v === 'number' && k !== 'end' && !n(s[k])) return false
  }
  if (onShore(s) ? !['festival', 'home'].includes(s.shoreFrom) : s.shoreFrom !== undefined) return false
  if (
    (s.step > 2 && (s.zone === 'festival' || s.shoreFrom === 'festival')) ||
    (s.zone === 'dungeon' && s.d > s.kills)
  )
    return false
  if (s.hp < 1 || s.hp > hp(s) || s.xp >= need(s) || points(s) < 0 || !Number.isInteger(s.end)) return false
  if (s.hand && (!weapons.includes(s.hand) || !s.items[s.hand])) return false
  if (s.wear && (!armor.includes(s.wear) || !s.items[s.wear])) return false
  if ((s.pin && !recipe(s.pin)) || (s.zone === 'dungeon' && !s.hand)) return false
  if (!s.found.every((k) => relics.includes(k)) || !s.plans.every((k) => buildings.includes(k))) return false
  if (
    s.catchbook !== undefined &&
    (!s.catchbook ||
      typeof s.catchbook !== 'object' ||
      Array.isArray(s.catchbook) ||
      !Object.entries(s.catchbook).every(([k, r]) => fishTypes.includes(k) && r && n(r.best) && n(r.total)))
  )
    return false
  if (
    !validCottage(s) ||
    !validMine(s) ||
    !validAbyss(s) ||
    !validCharms(s) ||
    (s.zone === 'tokyo' && (!s.gates.includes('flew') || s.room !== 0 || s.d !== 0)) ||
    s.items.ramen > 2
  )
    return false
  if (!validHero(s) || !validVillage(s) || !validDepths(s) || !validGuild(s) || !validCompanion(s))
    return false
  if (!Object.keys(s.items).every((k) => Object.hasOwn(labels, k))) return false
  if (
    !Object.entries(s.built).every(
      ([k, o]) => buildings.includes(k) && o && validPlot(s, k, o.x, o.y) && n(o.rotation) && o.rotation < 4,
    )
  )
    return false
  return (
    s.level >= 1 &&
    s.level <= 10 &&
    s.kills <= 3 &&
    s.d < 3 &&
    s.room < 5 &&
    s.step <= 3 &&
    [-1, 0, 1, 2].includes(s.end) &&
    s.skills.length === 3 &&
    s.skills.every((i) => n(i) && i <= 3) &&
    Object.values(s.items).every(n) &&
    Object.values(s.built).every((o) => o && n(o.x) && n(o.y)) &&
    [s.plans, s.found, s.taken, s.known, s.gates, s.seen, s.down].every((a) =>
      a.every((v) => typeof v === 'string'),
    )
  )
}
export async function openDB() {
  db = await new Promise((ok, fail) => {
    let req = indexedDB.open('underpond', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('progress')
    req.onerror = () => fail(req.error)
    req.onsuccess = () => ok(req.result)
  })
  const tx = db.transaction('progress')
  const read = (key) =>
    new Promise((yes, no) => {
      const req = tx.objectStore('progress').get(key)
      req.onsuccess = () => yes(req.result)
      req.onerror = () => no(req.error)
    })
  const slots = await Promise.all(
    [0, 1, 2].map(async (slot) => {
      const [current, previous, legacy] = await Promise.all(
        ['current', 'previous', 'legacy'].map((k) => read(slotKey(slot, k))),
      )
      return {
        current: valid(current) ? current : null,
        previous: valid(previous) ? previous : null,
        legacy: valid(legacy) ? legacy : null,
        corrupt: !!current && !valid(current),
      }
    }),
  )
  const last = await new Promise((yes, no) => {
    const req = db.transaction('progress').objectStore('progress').get('lastSlot')
    req.onsuccess = () => yes(req.result)
    req.onerror = () => no(req.error)
  })
  const selected = [0, 1, 2].includes(last) ? last : 0
  return { slots, selected, ...slots[selected] }
}
// The original keys stay in slot zero, including the backup for earlier installations.
const slotKey = (slot, key) => (slot ? key + '-' + slot : key)
// Opening a menu or reading the journal should not evict the previous gameplay step.
export function sameProgress(a, b) {
  const signature = ({ rev, hero, ...rest }) =>
    JSON.stringify({ ...rest, hero: hero ? { ...hero, read: 0 } : undefined })
  return !!a && !!b && signature(a) === signature(b)
}
export const flushed = () => chain
export function save(s, onError, slot = 0) {
  if (!db) return
  const snapshot = structuredClone(s)
  chain = chain
    .then(
      () =>
        new Promise((yes, no) => {
          const tx = db.transaction('progress', 'readwrite'),
            store = tx.objectStore('progress'),
            req = store.get(slotKey(slot, 'current'))
          req.onsuccess = () => {
            if (valid(req.result) && !sameProgress(req.result, snapshot)) {
              store.put(req.result, slotKey(slot, 'previous'))
              if (!req.result.hero && snapshot.hero) store.put(req.result, slotKey(slot, 'legacy'))
            }
            store.put(snapshot, slotKey(slot, 'current'))
            store.put(slot, 'lastSlot')
          }
          tx.oncomplete = yes
          tx.onabort = no
        }),
    )
    .catch(onError)
  return chain
}
