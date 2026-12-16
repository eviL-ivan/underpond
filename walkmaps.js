// Coordinates are measured on the full-resolution painting. Trace every bank,
// including inner voids, so walking, taps and the atlas share one silhouette.
import { fit } from './arenas.js'
export const at = (x, y) => ({ x: x / 20, y: y / 20 })
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function clear(geo, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  for (const [p, q] of geo.edges) {
    const u = q.x - p.x,
      v = q.y - p.y,
      det = dx * v - dy * u
    if (Math.abs(det) < 1e-8) continue
    const x = p.x - a.x,
      y = p.y - a.y
    const t = (x * v - y * u) / det,
      j = (x * dy - y * dx) / det
    if (t > 1e-6 && t < 1 - 1e-6 && j >= 0 && j <= 1) return false
  }
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  return dist(mid, fit(geo, mid)) < 1e-5
}
export function traceMap(width, height, edge, contours, stations) {
  const rings = contours.map((r) => r.map(([x, y]) => at(x, y)))
  const edges = rings.flatMap((points) => points.map((a, i) => [a, points[(i + 1) % points.length]]))
  const nodes = stations.map(([x, y]) => at(x, y))
  return { rect: [0, 0, width * 1.2, height * 1.2], edge, rings, edges, nodes }
}
// Build a small visibility graph on first use. A tap can start and finish anywhere,
// including the very end of a bridge or the lip of an overlook.
export function footpath(geo, start, end) {
  if (clear(geo, start, end)) return []
  const { nodes } = geo
  geo.routes ??= new Map(nodes.map((a) => [a, nodes.filter((b) => a !== b && clear(geo, a, b))]))
  const cost = new Map([[start, 0]]),
    prev = new Map(),
    open = new Set([start])
  while (open.size) {
    let a,
      score = Infinity
    for (const p of open) {
      const f = cost.get(p) + dist(p, end)
      if (f < score) {
        score = f
        a = p
      }
    }
    open.delete(a)
    if (clear(geo, a, end)) {
      const path = []
      while (a !== start) {
        path.unshift(a)
        a = prev.get(a)
      }
      return path
    }
    for (const b of geo.routes.get(a) || nodes.filter((p) => clear(geo, start, p))) {
      const d = cost.get(a) + dist(a, b)
      if (d >= (cost.get(b) ?? Infinity)) continue
      cost.set(b, d)
      prev.set(b, a)
      open.add(b)
    }
  }
  return []
}
export const walkmaps = {
  windvale: traceMap(
    1774,
    887,
    '#fff59e',
    [
      // Windmill, high bridge, cherry tree, eastern plateau, low ridge, sunflower spur.
      [
        [60, 220],
        [126, 204],
        [214, 205],
        [293, 225],
        [285, 265],
        [290, 311],
        [329, 313],
        [363, 294],
        [416, 268],
        [482, 234],
        [582, 196],
        [666, 190],
        [693, 201],
        [721, 201],
        [785, 215],
        [862, 214],
        [939, 201],
        [1005, 183],
        [1080, 171],
        [1154, 185],
        [1217, 225],
        [1270, 225],
        [1309, 186],
        [1311, 136],
        [1274, 104],
        [1208, 99],
        [1236, 75],
        [1279, 72],
        [1336, 109],
        [1353, 159],
        [1334, 210],
        [1294, 263],
        [1317, 308],
        [1369, 305],
        [1407, 266],
        [1487, 260],
        [1574, 275],
        [1494, 289],
        [1417, 312],
        [1370, 353],
        [1383, 385],
        [1454, 381],
        [1569, 323],
        [1671, 322],
        [1731, 363],
        [1700, 409],
        [1716, 464],
        [1654, 507],
        [1587, 514],
        [1503, 466],
        [1458, 432],
        [1384, 436],
        [1306, 468],
        [1260, 541],
        [1223, 536],
        [1169, 547],
        [1148, 602],
        [1073, 687],
        [969, 753],
        [850, 776],
        [704, 738],
        [586, 685],
        [506, 624],
        [433, 629],
        [389, 651],
        [321, 681],
        [239, 730],
        [176, 708],
        [130, 676],
        [190, 667],
        [253, 694],
        [323, 658],
        [397, 623],
        [467, 576],
        [466, 526],
        [431, 477],
        [372, 453],
        [300, 438],
        [222, 448],
        [142, 484],
        [73, 446],
        [37, 396],
        [77, 355],
        [136, 334],
        [216, 314],
        [226, 275],
        [188, 245],
      ],
      // Cloud sea in the centre
      [
        [310, 352],
        [301, 380],
        [360, 416],
        [441, 434],
        [500, 478],
        [528, 537],
        [530, 583],
        [622, 637],
        [743, 672],
        [876, 692],
        [978, 666],
        [1056, 622],
        [1137, 541],
        [1174, 521],
        [1218, 511],
        [1262, 456],
        [1328, 408],
        [1319, 354],
        [1255, 280],
        [1185, 259],
        [1082, 214],
        [1010, 216],
        [933, 226],
        [852, 240],
        [778, 239],
        [704, 220],
        [667, 228],
        [601, 227],
        [535, 263],
        [434, 299],
        [386, 303],
        [349, 324],
      ],
    ],
    [
      [132, 226],
      [259, 239],
      [256, 321],
      [143, 399],
      [265, 389],
      [336, 320],
      [387, 292],
      [442, 275],
      [533, 234],
      [640, 210],
      [705, 211],
      [810, 227],
      [926, 214],
      [1054, 194],
      [1136, 211],
      [1255, 244],
      [1309, 210],
      [1331, 151],
      [1300, 103],
      [1244, 89],
      [1303, 307],
      [1377, 315],
      [1429, 282],
      [1518, 277],
      [1356, 400],
      [1455, 411],
      [1608, 398],
      [1256, 501],
      [1225, 524],
      [1166, 534],
      [1083, 641],
      [988, 704],
      [823, 732],
      [642, 682],
      [494, 601],
      [492, 541],
      [465, 474],
      [372, 433],
      [252, 413],
      [411, 627],
      [353, 659],
      [255, 710],
      [176, 690],
    ],
  ),
}
