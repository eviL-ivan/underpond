// The coordinates below follow the 980 × 653 reference view of woods.webp.
// Keep the original art transform so old pickups retain their save keys.
export const groveRect = [-478, -396, 1532, 1150]
export function grovePoint(x, y) {
  const [l, top, w, h] = groveRect
  return { x: (l + (x * w) / 980) / 24, y: (top + (y * h) / 653) / 24 }
}
export const groveEdges = [
  // Left trail, northwestern fork, the ranger's doorstep and the eastern fork.
  [0, 275],
  [44, 260],
  [56, 223],
  [113, 193],
  [132, 162],
  [202, 115],
  [253, 99],
  [275, 109],
  [314, 69],
  [334, 77],
  [312, 114],
  [369, 113],
  [405, 100],
  [477, 108],
  [503, 90],
  [515, 83],
  [537, 83],
  [552, 105],
  [622, 116],
  [675, 107],
  [717, 116],
  [749, 90],
  [768, 93],
  [766, 126],
  [818, 147],
  [855, 182],
  [894, 215],
  [925, 264],
  [980, 279],
  [980, 325],
  [914, 329],
  [883, 373],
  [890, 412],
  [882, 458],
  // Eastern stream. Follow both sides of the stepping stones out to the bank.
  [847, 489],
  [789, 530],
  [770, 545],
  [811, 562],
  [871, 587],
  [889, 581],
  [899, 604],
  [862, 615],
  [802, 586],
  [744, 563],
  [701, 542],
  [654, 538],
  [617, 565],
  [578, 600],
  // Road home, through the gap between the roots.
  [526, 609],
  [514, 653],
  [446, 653],
  [447, 620],
  [399, 585],
  [347, 555],
  [294, 558],
  [248, 571],
  [204, 566],
  // Western stream, with a second branch across the water to the fern trail.
  [151, 584],
  [94, 608],
  [67, 600],
  [69, 576],
  [110, 564],
  [171, 543],
  [153, 532],
  [118, 518],
  [68, 474],
  [86, 429],
  [66, 398],
  [65, 361],
  [28, 324],
  [0, 318],
]
export const groveNodes = [
  [48, 300],
  [118, 280],
  [206, 173],
  [290, 121],
  [323, 87],
  [367, 167],
  [522, 129],
  [525, 97],
  [594, 157],
  [743, 130],
  [793, 175],
  [870, 270],
  [919, 301],
  [461, 307],
  [719, 375],
  [722, 477],
  [748, 547],
  [802, 573],
  [873, 599],
  [534, 517],
  [471, 562],
  [488, 600],
  [480, 638],
  [308, 474],
  [223, 541],
  [186, 553],
  [140, 572],
  [85, 590],
  [124, 442],
]
export const groveSites = {
  ranger: grovePoint(524, 93),
  trailWest: grovePoint(43, 297),
  trailEast: grovePoint(940, 297),
  back: grovePoint(481, 620),
  hike: grovePoint(91, 589),
  cache: grovePoint(263, 131),
  springGate: grovePoint(869, 599),
  owlGate: grovePoint(754, 112),
  moonDoor: grovePoint(315, 100),
}
export function groveArrival(zone, previous) {
  if (zone === 'woods') {
    if (previous === 'glade') return grovePoint(898, 304)
    if (previous === 'honey') return grovePoint(87, 309)
    if (previous === 'spring') return grovePoint(817, 578)
    if (previous === 'owl') return grovePoint(739, 162)
    if (previous === 'fern') return grovePoint(135, 572)
    if (previous === 'orchid') return grovePoint(298, 135)
    if (previous === 'home' || previous === 'festival') return grovePoint(446, 553)
  }
  if (previous === 'woods') {
    if (zone === 'glade') return { x: -9.65, y: 4 }
    if (zone === 'honey') return { x: 35.5, y: 8 }
  }
}
// A deliberate step off the last stone or down the south road is also a transition.
export function groveExit(p, dx, dy) {
  const { back, hike } = groveSites
  if (dy > 0 && p.y > back.y + 0.35 && Math.abs(p.x - back.x) < 1.9) return 'back'
  if (dx < 0 && p.x < hike.x - 0.15 && Math.abs(p.y - hike.y) < 1.35) return 'hike'
}
