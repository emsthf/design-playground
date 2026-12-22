// Simplified equirectangular projection around the Korean peninsula.
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
const atlas = JSON.parse(readFileSync('node_modules/world-atlas/countries-10m.json'))
const shapes = feature(atlas, atlas.objects.countries).features
const items = []
for (const f of shapes.filter((f) => [410, 408, 392, 156].includes(+f.id))) {
  let d = ''
  for (const [points] of f.geometry.coordinates) {
    if (points.length < 6) continue
    let prev = null
    const coords = []
    for (const [lon, lat] of points) {
      const x = Math.round((lon - 124.5) * 80),
        y = Math.round((39 - lat) * 100)
      if (prev && Math.abs(x - prev[0]) + Math.abs(y - prev[1]) < 2) continue
      coords.push([x, y])
      prev = [x, y]
    }
    if (!coords.some(([x, y]) => x >= -180 && x <= 740 && y >= -180 && y <= 840) || coords.length < 4)
      continue
    d += 'M' + coords.map(([x, y]) => x + ',' + y).join(' ') + 'Z'
  }
  items.push(
    '<path d="' +
      d +
      '" fill="' +
      (+f.id === 410 ? '#f0f0e7' : '#e4e8dd') +
      '" stroke="#cfd6c9" stroke-width=".7"/>',
  )
}
writeFileSync(
  'public/land.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 -180 920 1020">' + items.join('') + '</svg>',
)
