// A seeded star field. Only redrawn on resize.
export function starfield(canvas) {
  const c = canvas.getContext('2d')
  const draw = () => {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(devicePixelRatio, 2)
    canvas.width = w * d
    canvas.height = h * d
    c.scale(d, d)
    let seed = 71
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let i = 0; i < (w * h) / 490; i++) {
      const x = rand() * w,
        y = rand() * h,
        t = rand(),
        size = 0.28 + Math.pow(rand(), 7) * 0.8
      const light = t > 0.994
      c.fillStyle = t > 0.91 ? '#ffe3bf' : t > 0.5 ? '#bdd7ff' : '#edf2ff'
      c.globalAlpha = (0.19 + rand() * 0.74) * (x < w * 0.37 ? 0.61 : 1)
      c.beginPath()
      c.arc(x, y, light ? 1.18 : size, 0, Math.PI * 2)
      c.fill()
      if (light) {
        const flare = c.createRadialGradient(x, y, 0.1, x, y, 10)
        flare.addColorStop(0, '#adc9ff38')
        flare.addColorStop(1, '#6e96ed00')
        c.fillStyle = flare
        c.fillRect(x - 11, y - 11, 22, 22)
        if (t > 0.998) {
          c.fillRect(x - 0.25, y - 10, 0.5, 20)
          c.fillRect(x - 10, y - 0.25, 20, 0.5)
        }
      }
    }
  }
  draw()
  window.addEventListener('resize', draw)
}
