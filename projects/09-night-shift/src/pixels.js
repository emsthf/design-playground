const ink = '#17132f',
  gold = '#ffcc47',
  white = '#fff5de',
  pink = '#ff7797',
  mint = '#62f6d5',
  violet = '#a893ec'
export function sheet(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
function pen(ctx) {
  function rect(x, y, w, h, c) {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  function box(x, y, w, h, c, b = ink) {
    rect(x - 1, y, w + 2, h, b)
    rect(x, y - 1, w, h + 2, b)
    rect(x, y, w, h, c)
  }
  function ball(x, y, w, h, c) {
    for (let i = 0; i < h; i++) {
      const edge = Math.round((w / 2) * (1 - Math.sqrt(1 - (((i + 0.5) / h) * 2 - 1) ** 2)))
      rect(x + edge, y + i, w - 2 * edge, 1, c)
    }
  }
  return { rect, box, ball }
}
const glyphs = {
  N: ['1100011', '1110011', '1111011', '1111111', '1101111', '1100111', '1100011'],
  I: ['1111', '1111', '0110', '0110', '0110', '1111', '1111'],
  G: ['0111110', '1111111', '1100000', '1101111', '1100011', '1111111', '0111110'],
  H: ['1100011', '1100011', '1100011', '1111111', '1100011', '1100011', '1100011'],
  T: ['111111', '111111', '001100', '001100', '001100', '001100', '001100'],
  S: ['0111111', '1111111', '1100000', '0111110', '0000011', '1111111', '1111110'],
  F: ['111111', '111111', '110000', '111110', '110000', '110000', '110000'],
}
export function logo(canvas) {
  const ctx = canvas.getContext('2d'),
    { rect } = pen(ctx)
  const cells = []
  for (const [r, text] of ['NIGHT', 'SHIFT'].entries()) {
    let start = r === 0 ? 14 : 8
    for (const letter of text) {
      const rows = glyphs[letter]
      rows.forEach((row, y) =>
        [...row].forEach((v, x) => {
          if (v === '1') cells.push([start + 4 * x + Math.floor((6 - y) / 2), 7 + r * 38 + y * 5, y, r])
        }),
      )
      start += 4 * (rows[0].length + 1)
    }
  }
  for (const [x, y] of cells) rect(x - 3, y - 3, 11, 16, '#100d2b')
  for (const [x, y, , r] of cells) rect(x + 1, y + 4, 4, 5, r ? '#b63871' : '#7261bb')
  for (const [x, y, i, r] of cells)
    rect(
      x,
      y,
      4,
      5,
      r ? (i > 4 ? '#ffa84d' : i > 2 ? '#ffcc51' : '#ffe775') : i > 4 ? '#d5d0ff' : '#fff9e5',
    )
  function star(x, y, n, c) {
    rect(x - n, y, 2 * n + 2, 2, c)
    rect(x, y - n, 2, 2 * n + 2, c)
    rect(x - 1, y - 1, 4, 4, c)
  }
  star(153, 52, 5, '#ffdf64')
  star(161, 44, 2, white)
  star(4, 21, 3, mint)
  star(139, 74, 2, pink)
}

const palettes = [
  ['#262342', '#41426a', '#737ac1', '#14969f', '#52e1cf', '#12647e'],
  ['#643041', '#ac5141', '#f19262', '#ffa524', '#ffdf5a', '#c95523'],
  ['#302350', '#553f96', '#9475eb', '#544ea2', '#857ef0', '#373675'],
  ['#803453', '#d55879', '#ff98a2', '#f983a6', '#ffc2c1', '#b14067'],
  ['#26334a', '#386684', '#5db6bd', '#2a77ac', '#54c4df', '#184167'],
  ['#753447', '#cd684e', '#fdad68', '#ffedd2', '#fffef0', '#cc8d86'],
  ['#193446', '#216271', '#52a0b1', '#31998b', '#9ae76e', '#1b5764'],
  ['#522739', '#9f443b', '#cc7754', '#a93858', '#f3736c', '#7e2447'],
  ['#352240', '#6f487e', '#bb6cac', '#c586dc', '#ffd2f6', '#713c8c'],
]
const cache = new Map()
export function person(id, step = 0, blink = false, back = false) {
  const key = [id, step, blink, back].join()
  if (cache.has(key)) return cache.get(key)
  const canvas = sheet(32, 40)
  const ctx = canvas.getContext('2d'),
    { rect: r, box: b, ball: o } = pen(ctx)
  const [dark, hair, shine, coat, light, shade] = palettes[id]
  const skin = '#ffdeb2',
    shadow = '#ec976c',
    high = '#ffefd3'
  const bob = step ? 1 : 0
  // Shoes and trouser legs are offset on alternating walk frames.
  for (const s of [-1, 1]) {
    const stride = step === s ? 2 : 0
    const x = 14 + s * (4 + (step ? 1 : 0)) + step
    b(x - 1, 30, 5, 7 - stride, '#413856')
    r(x, 31, 3, 4 - stride, '#645676')
    b(x, 36 - stride, 6, 2, ink)
    r(x + 1, 36 - stride, 4, 1, light)
    r(x, 38 - stride, 6, 1, '#cac2d5')
  }
  ctx.translate(0, -bob)
  if ([3, 5, 8].includes(id)) {
    o(2, 6, 26, 27, ink)
    o(3, 7, 24, 25, dark)
    r(4, 12, 4, 15, hair)
    if (id === 3) {
      o(0, 10, 9, 14, ink)
      o(1, 11, 7, 12, hair)
      r(1, 13, 2, 5, shine)
    }
  }
  b(9, 21, 15, 11, coat)
  r(10, 31, 13, 2, shade)
  r(15, 23, 7, 6, light)
  r(16, 23, 4, 9, coat)
  if (id === 1) {
    r(16, 25, 1, 7, shade)
    r(13, 28, 2, 1, white)
    r(19, 28, 2, 1, white)
  }
  if (!id) {
    r(11, 22, 11, 5, white)
    r(12, 23, 2, 9, shade)
    r(20, 23, 2, 9, shade)
    r(12, 26, 10, 6, coat)
    r(13, 26, 8, 1, light)
    r(16, 27, 5, 2, white)
    r(18, 27, 3, 1, gold)
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? 7 - step : 23 + step
    b(x, 23, 3, 7, id ? coat : white)
    r(x, 24, 2, 3, id ? light : '#fffef9')
    r(x, 28, 3, 2, id ? shade : '#bbaece')
    b(x, 30, 3, 2, skin)
    r(x, 31, 1, 1, shadow)
  }
  r(9, 24, 1, 6, shade)
  r(11, 30, 2, 2, shade)
  r(21, 28, 2, 3, shade)
  r(23, 24, 2, 1, light)
  if (id === 2 || id === 4 || id === 6) {
    r(11, 24, 2, 8, dark)
    r(10, 24, 1, 5, shine)
    r(21, 24, 1, 5, dark)
    r(16, 25, 3, 1, white)
    r(6, 25, 2, 5, dark)
    r(8, 27, 1, 3, shade)
  }
  // Head, fringe, ear and the warm reflected light on the wet hair.
  o(3, 2, 26, 23, ink)
  o(4, 3, 24, 21, dark)
  o(5, 3, 22, 17, hair)
  r(4, 10, 23, 8, hair)
  if (!back) {
    o(8, 9, 20, 15, shadow)
    o(9, 10, 19, 13, skin)
    r(12, 10, 14, 11, skin)
    r(12, 13, 13, 2, high)
    r(10, 9, 3, 6, hair)
    r(9, 10, 2, 8, dark)
    for (const x of [15, 23]) {
      r(x, blink ? 18 : 15, 2, blink ? 1 : 4, ink)
      if (!blink) r(x + 1, 15, 1, 1, white)
    }
    r(14, 22, 8, 1, shadow)
    r(12, 19, 3, 1, '#ff967b')
    r(24, 19, 3, 1, '#ff967b')
    r(19, 20, 2, 1, '#a3544f')
    b(7, 16, 3, 3, skin, dark)
    r(8, 17, 2, 1, shadow)
    r(12, 8, 14, 3, hair)
    r(12, 11, 6, 2, hair)
    r(12, 13, 3, 1, dark)
    r(19, 10, 3, 2, hair)
    r(26, 10, 2, 5, dark)
    if (id === 4 || id === 7) {
      for (const x of [13, 21]) {
        r(x, 14, 7, 1, ink)
        r(x, 18, 7, 1, ink)
        r(x, 14, 1, 4, ink)
        r(x + 6, 14, 1, 4, ink)
      }
      r(19, 16, 3, 1, ink)
    }
  } else {
    r(7, 13, 17, 7, hair)
    r(6, 19, 19, 3, dark)
    if (id === 2 || id === 6) {
      b(10, 24, 11, 8, shade)
      r(11, 25, 9, 4, light)
      r(13, 29, 5, 1, white)
    }
  }
  r(7, 7, 4, 2, shine)
  r(10, 6, 6, 2, shine)
  r(17, 6, 2, 1, shine)
  r(5, 10, 1, 4, shine)
  if (id === 1) {
    o(2, 0, 27, 20, ink)
    o(3, 1, 25, 19, coat)
    o(5, 2, 22, 13, light)
    r(3, 10, 4, 11, coat)
    r(5, 18, 4, 5, shade)
    r(6, 12, 3, 9, light)
    if (!back) {
      o(9, 7, 20, 17, ink)
      o(10, 8, 18, 15, dark)
      o(11, 11, 17, 12, skin)
      r(11, 10, 6, 4, hair)
      r(15, 10, 11, 2, hair)
      r(18, 12, 4, 1, hair)
      for (const x of [16, 24]) r(x, blink ? 18 : 15, 2, blink ? 1 : 4, ink)
      r(13, 19, 3, 1, '#ed8463')
      r(25, 19, 2, 1, '#ed8463')
      r(20, 20, 1, 1, dark)
    } else {
      o(5, 5, 21, 18, light)
      r(6, 20, 19, 3, coat)
    }
    r(8, 4, 6, 2, '#fffba9')
    r(7, 6, 3, 2, '#fffba9')
    r(10, 23, 13, 2, coat)
  } else if (id === 0 || id === 7) {
    const cap = id === 0 ? '#159794' : shade,
      capLight = id === 0 ? '#49e3c6' : light
    o(3, 0, 25, 17, ink)
    o(4, 1, 23, 15, cap)
    o(6, 1, 20, 13, capLight)
    r(4, 9, 23, 4, cap)
    r(5, 12, 5, 2, dark)
    if (!back) {
      b(12, 10, 18, 2, cap)
      r(14, 10, 14, 1, capLight)
      r(16, 4, 5, 4, white)
      r(18, 4, 3, 2, capLight)
    }
    r(9, 3, 4, 1, white)
    r(5, 7, 2, 3, capLight)
  } else if (id === 2) {
    r(5, 6, 2, 11, ink)
    r(6, 4, 3, 2, ink)
    r(9, 2, 9, 2, ink)
    b(3, 13, 6, 7, '#bfa2ff')
    r(4, 14, 3, 5, '#fba9ca')
    r(5, 15, 3, 3, '#fff1bb')
  } else if (id === 3) {
    r(9, 9, 3, 3, white)
    r(12, 8, 2, 2, gold)
  }
  cache.set(key, canvas)
  return canvas
}
export function cat(t) {
  const frame =
    'tail' +
    Math.round(5 * Math.sin(t * 4)) +
    ':' +
    Math.round(5 * Math.cos(t * 4)) +
    ':' +
    (t % 5 < 0.2)
  if (cache.has(frame)) return cache.get(frame)
  const c = sheet(28, 23),
    { rect: r, box: b, ball: o } = pen(c.getContext('2d'))
  o(8, 9, 16, 14, ink)
  o(9, 10, 14, 12, '#ed8748')
  r(19, 14, 4, 2, '#a04536')
  r(20, 18, 3, 2, '#b54c34')
  b(5, 6, 14, 9, '#ffb457')
  for (const x of [5, 16]) {
    b(x, 3, 3, 4, '#ffb457')
    r(x + 1, 4, 1, 2, pink)
  }
  r(5, 9, 2, 2, '#e6833a')
  r(13, 6, 2, 3, '#ea8035')
  r(7, 7, 10, 2, '#ffb457')
  r(10, 6, 3, 2, '#b75438')
  for (const x of [7, 15]) r(x, 10, 2, t % 5 < 0.2 ? 1 : 3, ink)
  r(10, 12, 4, 3, white)
  r(11, 12, 2, 1, ink)
  r(11, 16, 5, 5, white)
  for (let i = 0; i < 6; i++) {
    const y = Math.round(19 - Math.sin(t * 4 + i / 3) * 2)
    r(20 + i, y - 1, 2, 4, ink)
    r(20 + i, y, 1, 2, i > 3 ? white : '#fc8945')
  }
  cache.set(frame, c)
  return c
}
export function draw(ctx, img, x, y, k = 1, reverse = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(reverse ? -k : k, k)
  ctx.drawImage(img, -img.width / 2, -img.height)
  ctx.restore()
}
export function portrait(canvas, id) {
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  c.clearRect(0, 0, 78, 78)
  draw(c, person(id), 39, 108, 2.67)
}
export function icon(name) {
  const canvas = sheet(24)
  const c = canvas.getContext('2d'),
    { rect: r, box: b, ball: o } = pen(c)
  const brown = '#a65740',
    orange = '#f69339',
    blue = '#6487e4',
    dark = '#443967'
  const plus = (x, y, k, col) => {
    r(x - k, y, 2 * k + 1, 1, col)
    r(x, y - k, 1, 2 * k + 1, col)
  }
  const band = (x, y, w, col) => r(x, y, w, 1, col)
  switch (name) {
    case 'moon':
    case 'rain':
      for (let y = 0; y < 21; y++)
        for (let x = 0; x < 21; x++) {
          if ((x - 10) ** 2 + (y - 11) ** 2 <= 89 && (x - 15) ** 2 + (y - 6) ** 2 > 77)
            r(x + 1, y + 1, 1, 1, y > 16 ? orange : gold)
        }
      plus(16, 5, 2, white)
      plus(20, 10, 1, gold)
      if (name === 'rain') {
        b(11, 14, 11, 3, blue)
        b(14, 12, 5, 3, '#d7dcff')
        r(11, 14, 10, 2, '#b4c8ff')
        r(12, 19, 2, 3, mint)
        r(18, 19, 2, 3, mint)
      }
      break
    case 'sun':
      for (let n = 0; n < 8; n++)
        o(
          Math.round(11 + 9 * Math.cos(n * 0.785)),
          Math.round(11 + 9 * Math.sin(n * 0.785)),
          3,
          3,
          orange,
        )
      o(6, 6, 13, 13, gold)
      r(9, 8, 4, 1, white)
      break
    case 'coin':
    case 'face':
      o(2, 3, 20, 20, brown)
      o(2, 1, 20, 20, gold)
      if (name === 'face') {
        r(7, 7, 2, 4, dark)
        r(15, 7, 2, 4, dark)
        r(7, 13, 2, 2, dark)
        r(15, 13, 2, 2, dark)
        r(9, 15, 6, 2, dark)
        r(4, 11, 3, 2, pink)
        r(17, 11, 3, 2, pink)
      } else {
        o(5, 4, 14, 14, '#da722a')
        o(6, 5, 13, 13, '#ffb229')
        r(10, 7, 4, 9, white)
        r(6, 3, 4, 2, white)
        r(17, 16, 2, 2, white)
      }
      break
    case 'heart':
    case 'star':
      if (name === 'heart') {
        o(2, 4, 10, 10, pink)
        o(12, 4, 10, 10, pink)
        for (let i = 0; i < 10; i++) r(2 + i, 11 + i, 20 - i * 2, 1, i > 6 ? '#d34269' : pink)
        r(5, 6, 3, 2, white)
      } else {
        for (const [i, w] of [1, 1, 2, 2, 3, 3, 4, 10, 10, 9, 8, 7, 6, 6, 6, 7, 7, 8, 8].entries()) {
          r(12 - w, i + 2, w * 2, 1, i > 11 ? orange : gold)
          if (i > 13) c.clearRect(12 - (i - 13), i + 2, 2 * (i - 13), 1)
        }
        r(10, 7, 2, 4, white)
      }
      break
    case 'pos':
      b(3, 13, 18, 8, '#7e76ae')
      r(4, 14, 16, 5, '#e8dff5')
      band(5, 20, 14, dark)
      b(4, 3, 13, 10, '#beb0d5')
      b(6, 5, 9, 6, '#168584', dark)
      r(6, 5, 9, 4, mint)
      r(7, 6, 5, 1, white)
      r(9, 8, 4, 1, white)
      r(6, 15, 7, 2, dark)
      r(15, 15, 3, 2, pink)
      b(18, 8, 3, 5, white)
      break
    case 'box':
      b(3, 7, 18, 13, brown)
      r(3, 8, 12, 12, orange)
      r(4, 11, 10, 8, '#eb974b')
      b(5, 4, 14, 5, '#cf7944')
      r(6, 4, 12, 3, gold)
      b(2, 8, 12, 3, '#ffcf79')
      b(15, 7, 6, 3, '#ffb750')
      r(8, 8, 3, 7, '#ffe4a1')
      band(5, 17, 5, brown)
      band(16, 13, 4, brown)
      break
    case 'list':
      b(4, 4, 16, 18, brown)
      r(4, 4, 15, 17, '#eda85d')
      r(6, 6, 12, 14, white)
      b(8, 2, 8, 4, blue)
      r(10, 2, 4, 2, '#c4d9ff')
      for (let i = 9; i <= 17; i += 4) {
        r(7, i, 2, 2, '#20b593')
        band(10, i + 1, 6, dark)
      }
      break
    case 'book':
      b(4, 4, 16, 18, '#5e4389')
      r(5, 16, 14, 5, white)
      r(6, 18, 13, 1, '#afa3d0')
      b(4, 2, 16, 15, '#9375cd')
      r(5, 3, 2, 14, '#60439c')
      r(8, 3, 11, 1, '#cbb8ff')
      r(14, 15, 3, 7, pink)
      plus(13, 9, 3, gold)
      r(12, 8, 3, 3, white)
      break
    case 'help':
      for (const [x, y, w, h] of [
        [7, 4, 10, 3],
        [5, 6, 3, 4],
        [16, 6, 3, 5],
        [13, 10, 4, 3],
        [10, 12, 4, 3],
        [10, 18, 4, 3],
      ])
        r(x, y, w, h, white)
      break
    case 'pause':
      r(5, 4, 5, 16, white)
      r(14, 4, 5, 16, white)
      break
    case 'sound':
    case 'mute':
      r(2, 9, 5, 7, white)
      for (let i = 0; i < 6; i++) r(6 + i, 9 - i, 1, 7 + i * 2, white)
      if (name === 'mute') {
        for (let i = 0; i < 7; i++) {
          r(14 + i, 9 + i, 2, 2, pink)
          r(14 + i, 15 - i, 2, 2, pink)
        }
      } else {
        r(14, 9, 2, 7, mint)
        r(18, 7, 2, 11, white)
        r(16, 5, 2, 2, white)
        r(16, 18, 2, 2, white)
      }
      break
    case 'noodle':
      b(5, 8, 14, 12, '#fb533c')
      b(4, 6, 16, 4, '#ec3f43')
      r(5, 6, 14, 2, gold)
      r(7, 11, 10, 4, white)
      r(8, 12, 7, 2, orange)
      band(5, 19, 14, gold)
      for (let i = 0; i < 3; i++) r(8 + 4 * i, 2 + (i % 2), 2, 3, '#fff3da')
      break
    case 'chips':
      b(5, 3, 14, 18, gold)
      band(5, 5, 14, orange)
      band(5, 18, 14, orange)
      o(6, 7, 12, 10, '#f25146')
      o(9, 9, 7, 6, '#ffef96')
      plus(7, 7, 1, white)
      break
    case 'coffee':
      b(6, 7, 12, 14, brown)
      r(7, 11, 10, 6, '#f7d79a')
      r(11, 12, 3, 4, brown)
      b(4, 5, 16, 3, white)
      r(14, 1, 2, 4, pink)
      break
    case 'rice':
      for (let i = 0; i < 16; i++) {
        const w = 2 + (i >> 1)
        r(11 - w, 4 + i, 2 * w + 2, 2, ink)
        r(12 - w, 4 + i, 2 * w, 1, white)
      }
      r(8, 13, 8, 7, '#245457')
      r(10, 9, 4, 3, pink)
      r(11, 15, 3, 1, mint)
      break
    case 'milk':
      b(6, 7, 12, 14, '#ffc0c9')
      b(8, 3, 8, 3, white)
      r(7, 6, 10, 3, pink)
      r(6, 10, 12, 5, white)
      r(13, 8, 4, 12, '#f47e9d')
      o(8, 12, 6, 6, '#d44558')
      r(9, 11, 3, 2, '#24ac7b')
      break
    case 'soda':
      b(6, 4, 12, 17, blue)
      r(8, 6, 6, 14, mint)
      r(6, 4, 12, 2, white)
      band(6, 20, 12, white)
      o(7, 9, 10, 8, white)
      r(8, 11, 7, 2, '#ff705c')
      break
  }
  return canvas
}
