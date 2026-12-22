// Seeded, tileable monochrome textures for the desk surface and brushed metal.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
const uint = (n) => {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n >>> 0)
  return b
}
function chunk(type, data) {
  const part = Buffer.concat([Buffer.from(type), data])
  let crc = -1
  for (const byte of part) {
    crc ^= byte
    for (let n = 0; n < 8; n++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return Buffer.concat([uint(data.length), part, uint(~crc)])
}
let seed = 2
function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
for (const metal of [true, false]) {
  const w = 384,
    h = 192
  const pixels = Buffer.alloc((w + 1) * h)
  for (let y = 0; y < h; y++) {
    const line = rand() - 0.5
    const knots = Array.from({ length: 12 }, () => rand() - 0.5)
    for (let x = 0; x < w; x++) {
      const t = x / 32,
        i = Math.floor(t),
        f = t - i
      const grain = knots[i] * (1 - f) + knots[(i + 1) % 12] * f
      pixels[y * (w + 1) + 1 + x] = metal
        ? Math.floor(127.5 + line * 71 + grain * 105 + 78 * (rand() - 0.5))
        : Math.floor(rand() * 255)
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([uint(w), uint(h), Buffer.from([8, 0, 0, 0, 0])])),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ])
  writeFileSync('public/' + (metal ? 'brushed' : 'grain') + '.png', png)
}
