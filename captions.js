// Labels have one permanent anchor per landmark. Moving the camera, approaching a
// door or crossing a HUD boundary only changes opacity, never the chosen side.
export function labelOffset(zone, o, above, route) {
  if (o.type === 'starLens' || o.type === 'owlGate') return 17
  if (zone === 'meadow' && o.y < 14) return 17
  if (route && o.y < 6.2) return 17
  return above
}
const ramp = (x, lo, hi) => Math.max(0, Math.min(1, (x - lo) / (hi - lo)))
export function visibility({ x, y, width, height, hud, dx, dy, half, shown }) {
  if (!shown) return 0
  const edge = Math.min(
    ramp(Math.min(x, width - x), 8, Math.min(half + 10, 40)),
    ramp(y, hud - 6, hud + 21),
    ramp(height - y, 0, 20),
  )
  const near = Math.max(ramp(Math.abs(dx) - half, 1, 16), ramp(Math.abs(dy - 19), 18, 33))
  return edge * (0.24 + 0.76 * near)
}
// Use the full label box, including text clamped to the edge of the screen.
// Opacity trails the camera, so start fading just before it reaches a button.
export function clearance(controls, x, y, half, height) {
  let gap = 16
  for (const r of controls) {
    const space = Math.max(r.left - x - half, x - half - r.right, r.top - y - height, y - height - r.bottom)
    if (space <= 0) return 0
    gap = Math.min(gap, space)
  }
  return gap / 16
}
export function approach(previous, target, seconds) {
  return previous === undefined
    ? target
    : previous + (target - previous) * (1 - Math.exp(-Math.min(seconds, 0.06) * 16))
}
