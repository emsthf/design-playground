// Branches are jointed splines. A traveling gust reaches their tips after the base.
function leaf(c, x, y, angle, size, tone) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(0.25, -0.36, 0.66, -0.12, 1, 0)
  c.bezierCurveTo(0.73, 0.05, 0.4, 0.36, 0, 0)
  c.fillStyle = tone
  c.fill()
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(0.4, -0.045, 0.82, 0)
  c.strokeStyle = '#d6d5975c'
  c.lineWidth = 0.014
  c.stroke()
  c.restore()
}
function stem(c, length, bend, t, branch) {
  let x = 0,
    y = 0
  const n = 7
  for (let i = 1; i <= n; i++) {
    const gust = 0.14 * Math.sin(1.6 * t + branch - 0.42 * i) + 0.07 * Math.sin(t * 3 - 0.31 * i)
    const angle = bend + (i / n) * (gust + 0.18)
    const dx = (Math.sin(angle) * length) / n,
      dy = (-Math.cos(angle) * length) / n
    c.strokeStyle = '#204339'
    c.lineWidth = (1.15 - i / (n * 1.2)) * length * 0.031
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + dx * 0.45, y + dy * 0.54, x + dx, y + dy)
    c.stroke()
    x += dx
    y += dy
    if (i > 1)
      leaf(
        c,
        x,
        y,
        angle - Math.PI / 2 + (i % 2 ? -1 : 1) * (0.75 + gust),
        length * (0.51 - i * 0.038),
        ['#12343b', '#245958', '#1e4643', '#142e3b'][i % 4],
      )
  }
}
export function grove(c, w, h, t, portrait, wind) {
  c.save()
  c.globalAlpha = 0.91
  const size = Math.min(w * 0.115, h * 0.14)
  for (const dir of [1, -1]) {
    c.save()
    c.translate(dir === 1 ? 0 : w, h)
    c.scale(dir, 1)
    for (let i = 0; i < 6; i++) {
      c.save()
      c.translate(i * size * 0.31, size * 0.16)
      stem(
        c,
        size * (1.36 - i * 0.116),
        0.61 * Math.sin(i * 1.7 + dir),
        t * (wind ? 1.17 : 0.72),
        i + dir,
      )
      c.restore()
    }
    c.restore()
  }
  if (!wind) {
    for (let i = 0; i < 5; i++) {
      const progress = (t * 0.07 + i * 0.2) % 1
      const phase = t * 1.8 + i * 2.34
      const x =
        w * (i % 2 ? 0.95 - progress * 0.19 : 0.03 + progress * 0.21) + Math.sin(phase) * size * 0.21
      c.globalAlpha = Math.min(1, progress * 8, (1 - progress) * 8) * 0.83
      leaf(
        c,
        x,
        h * progress,
        -0.28 + Math.cos(phase) * 0.9,
        size * (portrait ? 0.28 : 0.16),
        i % 3 ? '#39726a' : '#cf963d',
      )
    }
  }
  c.restore()
}
