import React, { useEffect, useRef } from 'react'
import { artwork } from './story'
import { grove } from './grove'
function glow(c, x, y, r, color) {
  const a = c.createRadialGradient(x, y, 0, x, y, r)
  a.addColorStop(0, color)
  a.addColorStop(1, 'transparent')
  c.fillStyle = a
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function spark(c, x, y, r) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.moveTo(0, -r)
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0.12 * r, -0.12 * r, r, 0)
    c.rotate(Math.PI / 2)
  }
  c.fillStyle = '#fff1ab'
  c.fill()
  c.restore()
}
const rand = (a, b) => a + Math.random() * (b - a)
export function Night({ rain, indoors, quiet }) {
  const ref = useRef(),
    settings = useRef()
  settings.current = { rain, indoors, quiet }
  useEffect(() => {
    const el = ref.current,
      c = el.getContext('2d')
    let width = 0,
      height = 0,
      portrait = false,
      frame,
      last = 0,
      clock = 0,
      dpr
    function resize() {
      width = el.offsetWidth
      height = el.offsetHeight
      dpr = Math.min(window.devicePixelRatio, 1.65)
      el.width = width * dpr
      el.height = height * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      portrait = matchMedia('(max-aspect-ratio: 9/10)').matches
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()
    const stars = Array.from({ length: 82 }, () => [
      Math.random(),
      Math.random(),
      rand(0.3, 2.1),
      rand(0, 12),
    ])
    const bugs = Array.from({ length: 62 }, () => [
      Math.random(),
      rand(0.43, 0.99),
      rand(0.2, 0.78),
      rand(0, 20),
    ])
    const drops = Array.from({ length: 172 }, () => [Math.random(), Math.random(), rand(0.45, 1.4)])
    const smoke = Array.from({ length: 10 }, (_, i) => i / 10)
    let pointer = { x: -1000, y: -1000 },
      bursts = [],
      ripples = []
    function point(e) {
      const b = el.getBoundingClientRect()
      return { x: e.clientX - b.left, y: e.clientY - b.top }
    }
    function click(e) {
      if (settings.current.quiet || e.target.closest('dialog')) return
      const { x, y } = point(e)
      if (
        !settings.current.indoors &&
        x < width * (portrait ? 0.28 : 0.4) &&
        y > height * (portrait ? 0.62 : 0.65) &&
        y < height * 0.82
      )
        ripples.push({ x, y, start: clock })
      for (let i = 0; i < 14; i++) {
        const a = rand(0, Math.PI * 2),
          v = rand(27, 106)
        bursts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, start: clock })
      }
    }
    function move(e) {
      pointer = point(e)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', click)
    function loop(now) {
      frame = requestAnimationFrame(loop)
      const { quiet, indoors, rain } = settings.current
      if (quiet || document.hidden || now - last < 15.5) return
      const dt = Math.min(0.055, (now - last) / 1000)
      clock += dt
      last = now
      const w = width,
        h = height,
        t = clock,
        s = Math.max(0.62, Math.min(1.3, w / 1240))
      c.clearRect(0, 0, w, h)
      c.globalCompositeOperation = 'lighter'
      if (!indoors) {
        for (const [u, v, r, k] of stars) {
          if (u > (portrait ? 0.96 : 0.56)) continue
          const y = v * h * (portrait ? 0.45 : 0.54)
          c.globalAlpha = 0.46 + 0.4 * Math.sin(t * (0.45 + k / 15) + k * 5)
          spark(c, u * w, y, r * s * 1.55)
        }
        const trail = (t + 8) % 14
        if (trail < 1.9) {
          c.globalAlpha = Math.sin((Math.PI * trail) / 1.9) * 0.87
          const x = w * (0.54 - 0.22 * trail),
            y = h * (0.033 + 0.146 * trail)
          const g = c.createLinearGradient(x, y, x + w * 0.13, y - h * 0.086)
          g.addColorStop(0, '#ffedba')
          g.addColorStop(1, 'transparent')
          c.strokeStyle = g
          c.lineWidth = s * 1.45
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(x + w * 0.13, y - h * 0.086)
          c.stroke()
          spark(c, x, y, 4.2 * s)
        }
        // Flecks moving along the reflected moon and ripples on the surface.
        c.strokeStyle = '#ffe29a'
        for (let i = 0; i < 47; i++) {
          const phase = i * 8.23
          const x =
            w * ((portrait ? 0.141 : 0.251) + Math.sin(phase) * 0.035 + 0.008 * Math.sin(t * 0.55 + i))
          const y = h * ((portrait ? 0.629 : 0.678) + (i / 47) * (portrait ? 0.052 : 0.114))
          c.globalAlpha = Math.max(0, Math.sin(t * 1.6 + phase)) * 0.58
          c.lineWidth = randStatic(i) * s * 1.6
          const len = s * (1 + 0.54 * Math.sin(phase + t * 2)) * (portrait ? 5 : 12)
          c.beginPath()
          c.moveTo(x - len, y)
          c.lineTo(x + len, y)
          c.stroke()
        }
        ripples = ripples.filter((v) => t - v.start < 2.9)
        for (const wave of ripples) {
          for (let n = 0; n < 4; n++) {
            const age = t - wave.start - 0.28 * n
            if (age < 0 || age > 2) continue
            c.globalAlpha = 0.64 * (1 - age / 2)
            c.lineWidth = 1.7 - age * 0.62
            c.beginPath()
            const radius = Math.sqrt(age) * w * 0.087
            c.ellipse(wave.x, wave.y, radius, radius * 0.19, 0, 0, Math.PI * 2)
            c.stroke()
          }
        }
        for (const a of smoke) {
          const v = (t / 7 + a) % 1
          const x = (portrait ? 0.589 : 0.68) * w - h * (v * 0.052 + 0.011 * Math.sin(7 * v + t * 0.84))
          const y = h * ((portrait ? 0.48 : 0.074) - v * 0.135)
          c.globalAlpha = 0.12 * (1 - v) * Math.sin(v * Math.PI)
          glow(c, x, y, (v * 0.03 + 0.012) * h, '#e3e3e8')
        }
      }
      const lamps = indoors
        ? [
            [0.817, 0.142],
            [0.058, 0.56],
            [0.608, 0.104],
          ]
        : portrait
          ? [
              [0.656, 0.648],
              [0.514, 0.65],
              [0.686, 0.56],
            ]
          : [
              [0.747, 0.45],
              [0.57, 0.546],
              [0.71, 0.31],
            ]
      lamps.forEach(([x, y], i) => {
        c.globalAlpha = 0.12 + 0.078 * Math.sin(3 * t + i) + 0.034 * Math.cos(7 * t - i)
        glow(c, w * x, h * y, w * (portrait ? 0.105 : 0.056), '#ffc251')
      })
      if (indoors || !rain)
        for (const [u, v, r, k] of bugs) {
          const x = w * u + Math.cos(k + t * r) * 27 + Math.sin(k + t * 0.65) * 12
          const y = h * (indoors ? u * v : v) + Math.sin(k + t * r * 0.73) * 31
          const close = Math.max(0, 1 - Math.hypot(pointer.x - x, pointer.y - y) / 125)
          const power = 0.52 + 0.48 * Math.sin(t * r * 3 + k)
          c.globalAlpha = indoors ? 0.38 * power : power * 0.84
          const rad = (indoors ? 0.6 : 1.1) * s * (1 + r) + close * 1.5
          glow(c, x, y, rad * 6, '#ffb221')
          c.fillStyle = '#ffe68f'
          c.beginPath()
          c.arc(x, y, rad, 0, Math.PI * 2)
          c.fill()
        }
      c.globalCompositeOperation = 'source-over'
      if (!indoors) grove(c, w, h, t, portrait, rain)
      if (rain) {
        if (indoors) {
          c.save()
          c.beginPath()
          c.roundRect(w * 0.065, h * 0.06, w * 0.237, h * 0.458, [w * 0.12, w * 0.12, 0, 0])
          c.clip()
        }
        const snow = rain === 2
        for (const [u, v, r] of drops) {
          const x =
            ((u + t * (snow ? 0.017 : 0.08) * r) % 1) * w + Math.sin(t + u * 36) * (snow ? 17 : 1)
          const y = ((v + t * (snow ? 0.078 : 1.1) * r) % 1) * h
          c.globalAlpha = r * (snow ? 0.56 : 0.29)
          if (snow) {
            c.fillStyle = '#f9fcff'
            c.beginPath()
            c.arc(x, y, r * 1.98 * s, 0, Math.PI * 2)
            c.fill()
          } else {
            c.strokeStyle = '#cad9f8'
            c.lineWidth = r * 0.76
            c.beginPath()
            c.moveTo(x, y)
            c.lineTo(x - 2.7 * r, y - 19 * r)
            c.stroke()
          }
        }
        if (indoors) c.restore()
      }
      bursts = bursts.filter((b) => t - b.start < 0.9)
      for (const b of bursts) {
        const age = t - b.start
        c.globalAlpha = 1 - age / 0.9
        spark(c, b.x + age * b.vx, b.y + age * b.vy + 70 * age * age, 4.6 - age * 4)
      }
      c.globalAlpha = 1
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointerdown', click)
      window.removeEventListener('pointermove', move)
    }
  }, [])
  return <canvas className="night" ref={ref} hidden={quiet} aria-hidden="true" />
}
const randStatic = (n) => 0.3 + 0.7 * Math.abs(Math.sin(n * 9.1))

export function Fox({ onClick, indoors = false }) {
  return (
    <button
      className={'fox ' + (indoors ? 'host' : '')}
      aria-label="우체국장 여울과 이야기하기"
      onClick={onClick}
    >
      <img className="tail" draggable={false} src={artwork('tail')} alt="" />
      <span className="cub">
        <img draggable={false} src={artwork('fox')} alt="" />
        <svg className="blink" viewBox="0 0 580 887" aria-hidden="true">
          {[
            [181, 237],
            [304, 264],
          ].map(([x, y]) => (
            <g key={x} transform={'translate(' + x + ' ' + y + ') rotate(16)'}>
              <ellipse rx="13" ry="18" fill="#ed7918" />
              <path
                d="M-13 1q13 11 26 0"
                fill="none"
                stroke="#4a291c"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      </span>
    </button>
  )
}
export function Landscape({ indoors, rain, quiet, children }) {
  return (
    <div
      className={'stage ' + (indoors ? 'room' : 'forest') + (rain ? ' mist' : '')}
      key={String(indoors)}
    >
      <picture className="scenery">
        {!indoors && <source media="(max-aspect-ratio: 9/10)" srcSet={artwork('portrait')} />}
        <img
          alt=""
          draggable={false}
          src={artwork(indoors ? 'inside' : 'forest')}
          fetchPriority="high"
        />
      </picture>
      <Night {...{ indoors, rain, quiet }} />
      {children}
    </div>
  )
}
