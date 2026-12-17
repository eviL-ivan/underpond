import { weapons, armor } from './content.js'
import { guard, count } from './rules.js'
import { charms, equipped } from './loot.js'
import { buff } from './trials.js'

const damage = { wand: 6, chime: 9, kite: 8 }
export const strength = (s) => (s.hand ? damage[s.hand] + Number(equipped(s, 'signet')) + 3 * buff(s, 0) : 0)
export const defense = (s) => guard(s) + 2 * buff(s, 1)
export const range = (s) => (s.hand === 'chime' ? 2.6 : 5.5)
export const cooldown = (s) => (s.hand === 'chime' ? 0.9 : 0.6)
export const echoTime = (s) =>
  6 +
  2 * Number(equipped(s, 'sunpin')) +
  (s.hero?.role === 'singer' ? 2 : 0) +
  (s.skills[1] ? 2 : 0) +
  Number(s.wear === 'stars')
export const voiceDelay = (s) => (equipped(s, 'hourglass') ? 1.5 : 2)
export const attributes = (s) => [
  strength(s),
  defense(s),
  s.hand ? range(s) : 0,
  s.hand ? cooldown(s) : 0,
  echoTime(s),
  voiceDelay(s),
]
export const slots = ['Оружие', 'Одежда', 'Артефакт 1', 'Артефакт 2']
export const worn = (s, i) => [s.hand, s.wear, ...(s.charms || [])][i]
export const choices = (s, i) =>
  ([weapons, armor, Object.keys(charms), Object.keys(charms)][i] || []).filter(
    (k) => count(s, k) && (i < 2 || worn(s, 5 - i) !== k),
  )
// Return only the changed equipment for a preview. An empty second socket fills the first free slot.
export function fitting(s, i, id) {
  if (!Number.isInteger(i) || i < 0 || i > 3 || id === worn(s, i)) return
  if (!id) {
    if (i < 2 || !worn(s, i)) return
    return { charms: s.charms.filter((k) => k !== worn(s, i)) }
  }
  if (!choices(s, i).includes(id)) return
  if (i < 2) return i === 0 ? { hand: id } : { wear: id }
  const picked = [...(s.charms || [])]
  picked.splice(i - 2, 1, id)
  return { charms: picked }
}
