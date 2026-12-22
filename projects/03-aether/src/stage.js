import { cassini } from './cassini.js'
import * as T from 'three'
import { renderer, camera, globe } from './globe.js'
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
export function stage() {
  const canvas = document.querySelector('#universe'),
    target = document.querySelector('#target')
  const plate = document.querySelector('#fallback')
  let gl
  try {
    gl = renderer(canvas)
  } catch {
    return null
  }
  const models = new Map(),
    scene = new T.Scene(),
    probe = cassini()
  let arrived = 0
  let cam,
    model,
    requested,
    frame,
    stamp = 0,
    zoom = 1,
    size = 1,
    idx = -1,
    pitch = 0,
    roll = 0,
    rotation = 0,
    speed = 0,
    phase = 0,
    rect,
    active = false,
    transition

  function measure() {
    cam = camera(innerWidth, innerHeight)
    // Avoid allocating a full 2x framebuffer on very large displays.
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(4200000 / (innerWidth * innerHeight)))
    if (gl.getPixelRatio() !== dpr) gl.setPixelRatio(dpr)
    if (canvas.width !== Math.floor(innerWidth * dpr) || canvas.height !== Math.floor(innerHeight * dpr))
      gl.setSize(innerWidth, innerHeight, false)
    rect = target.getBoundingClientRect()
    if (active) wake()
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function reset() {
    pitch = roll = speed = 0
    if (model) model.sphere.rotation.y = rotation
    magnify(0)
  }
  function magnify(d) {
    zoom = d === 0 ? 1 : clamp(zoom + d, 0.68, 1.44)
    document.querySelector('#closer').disabled = zoom >= 1.439
    document.querySelector('#farther').disabled = zoom <= 0.681
    document.body.classList.toggle('zoomed', zoom > 1.02)
    wake()
  }
  async function show(i, view, direction) {
    const token = (requested = {})
    active = view !== 'system'
    measure()
    if (!active) return
    if (!models.has(i)) models.set(i, globe(i))
    const next = await models.get(i)
    if (token !== requested) return
    if (model !== next) {
      scene.clear()
      if (model && !reduce.matches) transition = { previous: model, start: performance.now(), direction }
      else transition = null
      model = next
      idx = i
      scene.add(next.group)
      if (transition) scene.add(transition.previous.group)
      rotation = next.initial
      phase = 0
    } else if (transition) {
      scene.remove(transition.previous.group)
      transition = null
    }
    if (view === 'missions' && i === 5) {
      scene.add(probe)
      arrived = performance.now()
    } else scene.remove(probe)
    size = 1
    reset()
    wake()
  }
  function draw(now) {
    frame = 0
    if (!active || !model || document.hidden || document.body.classList.contains('still')) return
    const dt = Math.min(0.05, (now - stamp) / 1000)
    stamp = now
    const motion = !reduce.matches
    if (
      motion &&
      document.body.dataset.view === 'explore' &&
      !pointers.size &&
      !document.querySelector('dialog[open]')
    ) {
      model.sphere.rotation.y += dt * (speed + (idx === 1 || idx === 6 ? -0.027 : 0.027))
      speed *= Math.exp(-4 * dt)
      phase += dt * 0.21
    }
    size += (zoom - size) * (motion ? 1 - Math.exp(-dt * 13) : 1)
    const x = rect.x + rect.width / 2 - innerWidth / 2,
      y = innerHeight / 2 - rect.y - rect.height / 2
    const radius = rect.height / 2
    let dx = 0,
      factor = 1
    cam.zoom = size
    if (transition) {
      const { previous, start, direction } = transition
      const p = clamp((now - start) / 850, 0, 1)
      const t = p * p * (3 - 2 * p)
      // Camera pulls out over the midpoint of a move between adjacent worlds.
      cam.zoom *= 1 - 0.29 * Math.sin(t * Math.PI)
      dx = (1 - t) * innerWidth * direction * 1.45
      factor = 0.46 + 0.54 * t
      previous.group.position.set(x - t * innerWidth * direction * 1.45, y + 70 * t, -2500)
      previous.group.scale.setScalar(radius * (1 - t * 0.78))
      if (p >= 1) {
        scene.remove(previous.group)
        transition = null
      }
    }
    cam.position.x = x * (1 - 1 / cam.zoom)
    cam.position.y = y * (1 - 1 / cam.zoom)
    cam.updateProjectionMatrix()
    model.group.position.set(x + dx, y - 60 * (1 - factor), 0)
    model.group.scale.setScalar(radius * factor)
    model.orient(pitch + (idx === 5 ? 0.016 * Math.sin(phase) : 0), 0, roll)
    // A slow flyby across the near side of the ring plane.
    const flight = motion ? Math.min(1, Math.max(0, (now - arrived) / 4800)) : 1
    if (probe.parent) {
      const t = 1 - (1 - flight) ** 3
      probe.position.set(x + radius * (2.05 - t * 0.92), y + radius * (0.2 - t * 0.94), 1500)
      probe.scale.setScalar(radius * (0.025 + t * 0.056))
      probe.rotation.y = -0.63 + 0.22 * t
    }
    gl.render(scene, cam)
    canvas.classList.add('ready')
    plate.hidden = true
    if (
      (probe.parent && flight < 1) ||
      transition ||
      Math.abs(zoom - size) > 0.0002 ||
      (motion && document.body.dataset.view === 'explore' && !document.querySelector('dialog[open]'))
    ) {
      if (!transition && !pointers.size && Math.abs(speed) < 0.01 && Math.abs(zoom - size) < 0.0002)
        frame = setTimeout(() => {
          frame = 0
          wake()
        }, 32)
      else wake()
    }
  }
  reduce.addEventListener('change', wake)
  const pointers = new Map()
  let last = 0
  function distance() {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  function move(dx, dy) {
    if (!model) return
    model.sphere.rotation.y += (dx / rect.width) * 5.3
    pitch = clamp(pitch + (dy / rect.height) * 2.2, -1.4, 1.25)
    if (idx === 5) roll = clamp(roll + (dx / rect.width) * 0.92, -1.3, 1.3)
    wake()
  }
  target.onpointerdown = (e) => {
    if (!model || e.button !== 0) return
    target.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    speed = 0
    last = e.timeStamp
    target.classList.add('dragging')
  }
  target.onpointermove = (e) => {
    const point = pointers.get(e.pointerId)
    if (!point) return
    const pinch = pointers.size === 2 ? distance() : 0
    const dx = e.clientX - point.x,
      dy = e.clientY - point.y
    point.x = e.clientX
    point.y = e.clientY
    if (pinch) {
      const diff = distance() - pinch
      if (diff) magnify((diff / rect.width) * 2)
      return
    }
    speed = reduce.matches ? 0 : clamp((dx / Math.max(9, e.timeStamp - last)) * 3, -2, 2)
    last = e.timeStamp
    move(dx, dy)
  }
  target.onlostpointercapture = (e) => {
    pointers.delete(e.pointerId)
    if (!pointers.size) target.classList.remove('dragging')
  }
  target.onkeydown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      move(0, e.key === 'ArrowDown' ? 25 : -25)
      e.preventDefault()
    }
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('resize', measure)
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    plate.hidden = false
    canvas.classList.remove('ready')
    active = false
    document.body.classList.add('still')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    document.body.classList.remove('still')
    active = document.body.dataset.view !== 'system'
    measure()
  })
  return { show, reset, magnify, wake, measure }
}
