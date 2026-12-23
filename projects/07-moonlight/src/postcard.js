import { artwork, colors, linesFor, dateLabel } from './story'
function image(name) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = artwork(name)
  })
}
export const stampViews = [
  { name: 'forest', x: 0.49, y: 0.18, w: 0.44, h: 0.61 },
  { name: 'forest', x: 0.301, y: 0.047, w: 0.151, h: 0.23 },
  { name: 'portrait', x: 0.09, y: 0.055, w: 0.6, h: 0.22 },
  { name: 'fox', x: 0, y: 0, w: 1, h: 1 },
]
export function drawStamp(c, i, img, x, y, size) {
  const a = stampViews[i]
  c.save()
  c.translate(x, y)
  c.rotate(0.1)
  c.fillStyle = '#fffae5'
  c.shadowBlur = size * 0.032
  c.shadowColor = '#7c491388'
  c.fillRect(0, 0, size, size)
  c.shadowBlur = 0
  for (let n = 0; n < 12; n++) {
    for (const [u, v] of [
      [0, n + 0.5],
      [12, n + 0.5],
      [n + 0.5, 0],
      [n + 0.5, 12],
    ]) {
      c.beginPath()
      c.arc((size * u) / 12, (size * v) / 12, size / 34, 0, 2 * Math.PI)
      c.fill()
    }
  }
  c.fillStyle = '#364f63'
  c.fillRect(0.06 * size, 0.06 * size, 0.88 * size, 0.88 * size)
  c.drawImage(
    img,
    a.x * img.width,
    a.y * img.height,
    a.w * img.width,
    a.h * img.height,
    size * (i === 3 ? 0.236 : 0.07),
    size * 0.07,
    size * (i === 3 ? 0.533 : 0.86),
    size * 0.86,
  )
  c.restore()
}
export async function postcard(card) {
  const [forest, stamp] = await Promise.all([
    image('forest'),
    image(stampViews[card.stamp].name),
    document.fonts.load('44px "Nanum Pen Script"', card.body),
    document.fonts.load('bold 36px "Gowun Batang"', '달빛우체국'),
  ])
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d')
  const bodyFont = '52px "Nanum Pen Script", serif'
  c.font = bodyFont
  const lines = linesFor(card.body.replace(/\n{4,}/g, '\n\n\n'), 1000, (s) => c.measureText(s).width)
  const w = 1600,
    h = Math.max(1100, 590 + lines.length * 69)
  canvas.width = w
  canvas.height = h
  const { base, light, ink } = colors[card.color]
  const bg = c.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, base)
  bg.addColorStop(0.46, light)
  bg.addColorStop(1, base)
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  const scale = Math.max(394 / forest.width, h / forest.height)
  c.drawImage(forest, 0.704 * forest.width - 197 / scale, 0, 394 / scale, h / scale, 0, 0, 394, h)
  c.strokeStyle = '#9c6936'
  c.lineWidth = 2
  c.strokeRect(419, 23, 1156, h - 46)
  c.lineWidth = 1
  c.strokeRect(428, 32, 1138, h - 64)
  drawStamp(c, card.stamp, stamp, 1320, 81, 175)
  c.save()
  c.translate(1260, 180)
  c.rotate(-0.12)
  c.strokeStyle = '#773d2599'
  c.lineWidth = 3
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(-20, i * 13)
    c.bezierCurveTo(20, -26 + i * 13, 50, 27 + i * 13, 116, i * 13)
    c.stroke()
  }
  c.restore()
  c.fillStyle = ink
  c.font = 'bold 39px "Gowun Batang", serif'
  c.fillText(card.to + '에게', 496, 200, 700)
  c.font = bodyFont
  lines.forEach((line, i) => {
    const y = 339 + i * 69
    c.fillText(line, 496, y)
    c.beginPath()
    c.strokeStyle = ink + '44'
    c.moveTo(493, y + 14)
    c.lineTo(1505, y + 14)
    c.stroke()
  })
  c.textAlign = 'right'
  c.font = 'bold 36px "Gowun Batang", serif'
  c.fillText((card.from || '숲의 여행자') + ' 씀', 1490, h - 164, 990)
  c.font = 'bold 27px "Gowun Batang", serif'
  c.fillText(dateLabel(card.time), 1490, h - 85)
  c.textAlign = 'left'
  c.fillText('달빛우체국', 491, h - 85)
  const link = document.createElement('a')
  link.download = '달빛우체국_' + card.to + '.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
