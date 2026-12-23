// World coordinates use the original 1672 × 941 background. All positions are at the feet.
export const floor = [
  [497, 509],
  [1047, 346],
  [1515, 508],
  [1491, 566],
  [1355, 654],
  [1274, 712],
  [1042, 756],
  [774, 655],
  [723, 550],
  [548, 525],
]
export const fixtures = [
  [
    [804, 567],
    [828, 489],
    [1056, 399],
    [1133, 424],
    [1133, 490],
    [881, 605],
  ],
  [
    [1072, 648],
    [1096, 577],
    [1307, 486],
    [1390, 510],
    [1390, 573],
    [1147, 685],
  ],
  [
    [683, 583],
    [733, 569],
    [830, 608],
    [818, 673],
    [700, 680],
  ],
]
export const counter = [577, 519],
  till = [785, 565],
  door = [1304, 687]
export const browsing = [
  [1002, 622],
  [1218, 454],
  [830, 441],
  [963, 592],
  [1328, 610],
  [702, 493],
]
export function inside([x, y], poly) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i],
      [c, d] = poly[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
export const walkable = (p) => inside(p, floor) && !fixtures.some((f) => inside(p, f))
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const nodes = []
for (let x = 505; x < 1515; x += 16)
  for (let y = 347; y < 756; y += 10) if (walkable([x, y])) nodes.push([x, y])
export function nearest(point) {
  if (walkable(point)) return point
  let best = Infinity,
    p
  for (const n of nodes) {
    const d = distance(point, n)
    if (d < best) {
      p = n
      best = d
    }
  }
  return p
}
function clear(a, b) {
  const steps = Math.ceil(distance(a, b) / 6)
  for (let i = 1; i < steps; i++)
    if (!walkable([a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps])) return false
  return true
}
// Visibility graph around the shelf corners, then Dijkstra over unobstructed segments.
const waypoints = [
  [768, 544],
  [835, 464],
  [1070, 386],
  [1144, 425],
  [1149, 474],
  [1137, 509],
  [880, 620],
  [1040, 653],
  [1064, 675],
  [1146, 699],
  [1405, 569],
  [1416, 515],
  [1306, 475],
  [915, 645],
  [1073, 558],
  [722, 521],
  [1010, 692],
  [821, 590],
  [846, 598],
].map(nearest)
function connect(pts, i, j, graph) {
  if (!clear(pts[i], pts[j])) return
  const len = distance(pts[i], pts[j])
  graph[i].push([j, len])
  graph[j].push([i, len])
}
const base = waypoints.map(() => [])
for (let i = 0; i < base.length; i++) for (let j = 0; j < i; j++) connect(waypoints, i, j, base)
export function path(from, to) {
  const dest = nearest(to)
  if (clear(from, dest)) return [dest]
  const pts = [...waypoints, from, dest],
    g = [...base.map((a) => a.slice()), [], []]
  const start = pts.length - 2,
    end = start + 1
  for (let i = 0; i < start; i++) {
    connect(pts, start, i, g)
    connect(pts, end, i, g)
  }
  const dist = pts.map(() => Infinity),
    prev = [],
    seen = new Set()
  dist[start] = 0
  while (true) {
    let n = -1
    for (let i = 0; i < pts.length; i++) if (!seen.has(i) && dist[i] < (dist[n] ?? Infinity)) n = i
    if (n < 0) return []
    if (n === end) break
    seen.add(n)
    for (const [j, cost] of g[n])
      if (dist[n] + cost < dist[j]) {
        dist[j] = dist[n] + cost
        prev[j] = n
      }
  }
  const route = []
  for (let i = end; i !== start; i = prev[i]) route.unshift(pts[i])
  return route
}
