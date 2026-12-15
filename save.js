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
    !['festival', 'gate', 'home', 'quarry', 'dungeon', 'arena', 'meadow', ...Object.keys(shores)].includes(
      s.zone,
    )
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
  if (!validVillage(s) || !validDepths(s) || !validGuild(s) || !validCompanion(s)) return false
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
  let [current, previous] = await Promise.all(
    ['current', 'previous'].map(
      (key) =>
        new Promise((yes, no) => {
          let r = db.transaction('progress').objectStore('progress').get(key)
          r.onsuccess = () => yes(r.result)
          r.onerror = no
        }),
    ),
  )
  return {
    current: valid(current) ? current : null,
    previous: valid(previous) ? previous : null,
    corrupt: !!current && !valid(current),
  }
}
export function save(s, onError) {
  if (!db) return
  const snapshot = structuredClone(s)
  chain = chain
    .then(
      () =>
        new Promise((yes, no) => {
          const tx = db.transaction('progress', 'readwrite'),
            store = tx.objectStore('progress'),
            req = store.get('current')
          req.onsuccess = () => {
            if (valid(req.result)) store.put(req.result, 'previous')
            store.put(snapshot, 'current')
          }
          tx.oncomplete = yes
          tx.onabort = no
        }),
    )
    .catch(onError)
  return chain
}
