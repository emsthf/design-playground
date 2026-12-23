import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildSofa } from './sofa.js'
import { createTextures } from './materials.js'
import { measure, move } from './config.js'

function shadowMap(d) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 768
  const ctx = canvas.getContext('2d')
  const { slots } = measure(d)
  const rects = slots.map(({ x, w, depth, i }) => {
    const l = i === 0 && d.left ? 0.2 : 0,
      r = i === slots.length - 1 && d.right ? 0.2 : 0
    return [x - w / 2 - l, -0.5, w + l + r, depth]
  })
  function paint(rectangles, blur, alpha, dx = 0, dz = 0, inset = 0) {
    ctx.filter = 'blur(' + blur + 'px)'
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#292118'
    ctx.beginPath()
    for (const [x, z, w, h] of rectangles)
      ctx.roundRect(
        768 + 192 * (x + dx + inset),
        384 + 192 * (z + dz + inset),
        (w - inset * 2) * 192,
        (h - inset * 2) * 192,
        16,
      )
    ctx.fill()
  }
  paint(rects, 63, 0.18, 0.13, -0.08)
  paint(rects, 29, 0.27, 0.12, -0.055, 0.015)
  paint(rects, 14, 0.52, 0.04, -0.02, 0.062)
  paint(rects, 8, 0.57, 0.015, -0.01, 0.105)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

const PI = Math.PI,
  clamp = T.MathUtils.clamp
const views = {
  perspective: [-0.51, 0.36],
  front: [0, 0.052],
  side: [-PI / 2, 0.12],
  top: [0, PI / 2 - 0.001],
}
export function studio(el, onZoom, onDrop, onSelect) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const canvas = renderer.domElement
  el.prepend(canvas)
  const camera = new T.PerspectiveCamera(26, 1, 0.05, 60)
  const scene = new T.Scene()
  const room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer)
  const env = pm.fromScene(room, 0.03)
  room.dispose()
  pm.dispose()
  scene.add(new T.HemisphereLight(0xfffbf2, 0xc0b8a7, 1.6))
  const lamp = new T.DirectionalLight(0xfff8f2, 2)
  lamp.position.set(-4, 7, 5)
  scene.add(lamp)
  const floor = new T.Mesh(
    new T.PlaneGeometry(8, 4),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  )
  floor.rotation.x = -PI / 2
  scene.add(floor)
  const textures = createTextures()
  const pointers = new Map()
  const ray = new T.Raycaster()
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.32)
  const left = el.querySelector('.add-left'),
    right = el.querySelector('.add-right')
  const lineGroups = [...el.querySelectorAll('.guide')]
  const selector = el.querySelector('.selector')
  const measureLayer = el.querySelector('.measure')
  let sofa,
    d,
    previous,
    frame,
    explode = 0,
    dimensions = false,
    edit = false,
    selected = 0,
    drag,
    grab
  let width = 1,
    height = 1,
    zoom = 1,
    yaw = views.perspective[0],
    pitch = views.perspective[1]
  let goal = { yaw, pitch, zoom, explode },
    prev = 0,
    enter = 1,
    transition = [],
    targetSize = 1,
    size = 0,
    dimensionsInfo
  const project = (x, y, z) => {
    const p = new T.Vector3(x, y, z).project(camera)
    return [((p.x + 1) * width) / 2, ((1 - p.y) * height) / 2]
  }
  function place(node, [x, y]) {
    node.style.left = x + 'px'
    node.style.top = y + 'px'
  }
  function guide(i, a, b, label) {
    const g = lineGroups[i],
      p = project(...a),
      q = project(...b)
    let angle = Math.atan2(q[1] - p[1], q[0] - p[0])
    if (Math.cos(angle) < 0) angle += PI
    const len = Math.hypot(q[0] - p[0], q[1] - p[1])
    place(g, [clamp((p[0] + q[0]) / 2, 37, width - 37), clamp((p[1] + q[1]) / 2, 36, height - 36)])
    g.hidden = len < 38
    g.style.width = len + 'px'
    g.style.transform = 'translate(-50%,-50%) rotate(' + angle + 'rad)'
    const span = g.firstElementChild
    span.style.transform = 'rotate(' + -angle + 'rad)'
    span.textContent = label + ' mm'
  }
  function overlays() {
    const { width: w, depth: h, height: t, slots } = dimensionsInfo
    const X = w / 2000,
      Z = h / 1000 - 0.5,
      H = t / 1000
    const extra = explode * (0.1 * (slots.length - 1) + 0.32)
    for (const [node, s] of [
      [left, -1],
      [right, 1],
    ]) {
      const p = project(s * (X + 0.195 + extra), 0.37, 0.19)
      place(node, p)
      node.hidden =
        dimensions ||
        goal.explode > 0 ||
        edit ||
        d.modules.length === 5 ||
        Math.abs(Math.cos(yaw)) < 0.42 ||
        p[0] < 17 ||
        p[0] > width - 17 ||
        p[1] < 36 ||
        p[1] > height - 35
    }
    measureLayer.hidden = !dimensions
    if (dimensions) {
      const side = Math.sin(yaw) > 0 ? 1 : -1,
        front = Math.cos(yaw) > 0 ? Z + 0.19 : -0.69
      guide(0, [-X, 0, front], [X, 0, front], w)
      guide(1, [side * (X + 0.17), 0, -0.5], [side * (X + 0.17), 0, Z], h)
      const outer = Math.cos(yaw) > 0 ? Math.min(Z, 0.76) : -0.5
      guide(2, [-side * (X + 0.145), 0, outer], [-side * (X + 0.145), H, outer], t)
    }
    selector.hidden = !edit || dimensions || !!goal.explode
    const slot = slots[selected]
    if (slot) place(selector, project(grab?.x ?? slot.x, 0.29 + (grab ? 0.085 : 0), slot.depth - 0.47))
  }
  // Compute the camera fit from the projected extents of all parts, including the chaise.
  function layout() {
    const { slots, width: w, depth } = dimensionsInfo
    const center = new T.Vector3(0, 0.38 + 0.27 * explode, (depth / 1000 - 1) * 0.41)
    const dir = new T.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    const distance = 5 + w / 1000
    camera.position.copy(center).addScaledVector(dir, distance)
    camera.lookAt(center)
    camera.aspect = width / height
    camera.zoom = 1
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity
    for (const s of slots) {
      const extra = explode * 0.1 * (slots.length - 1)
      const l = s.x - s.w / 2 - (s.i === 0 ? (d.left ? 0.2 : 0) + extra + 0.34 * explode : 0)
      const r =
        s.x + s.w / 2 + (s.i === slots.length - 1 ? (d.right ? 0.2 : 0) + extra + 0.34 * explode : 0)
      for (const x of [l, r])
        for (const [z, y] of [
          [-0.5 - 0.25 * explode, 0.78 + 0.63 * explode],
          [-0.5, 0],
          [s.depth - 0.5 + 0.2 * explode, 0.42 + 0.43 * explode],
          [s.depth - 0.5, 0],
        ]) {
          const p = new T.Vector3(x, y, z).project(camera)
          minX = Math.min(minX, p.x)
          maxX = Math.max(maxX, p.x)
          minY = Math.min(minY, p.y)
          maxY = Math.max(maxY, p.y)
        }
    }
    const tall = height > width
    const fit = dimensions ? (width < 600 ? 0.65 : 0.7) : width < 600 ? 0.86 : 0.875
    targetSize = Math.min((2 * fit) / (maxX - minX), (2 * (tall ? 0.56 : 0.65)) / (maxY - minY))
    if (!size || reduced.matches) size = targetSize
    size += (targetSize - size) * 0.22
    camera.zoom = size * zoom
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = (minX + maxX) * 0.5 * camera.zoom
    camera.projectionMatrix.elements[9] = (minY + maxY) * 0.5 * camera.zoom - 0.005
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  function draw() {
    layout()
    sofa.position(explode, enter, previous)
    floor.material.opacity = 1 - 0.73 * explode
    if (enter < 1) {
      const t = 1 - enter
      for (const [part, offset, added] of transition) {
        part.position.x += offset * t * t * t
        part.position.y += added ? 0.28 * t * t : 0
        if (added) part.scale.setScalar(1 - 0.4 * t * t * t)
      }
    } else for (const [part] of transition) part.scale.setScalar(1)
    if (grab && sofa.modules[grab.index]) {
      const part = sofa.modules[grab.index]
      part.position.x = grab.x
      part.position.y = 0.085
    }
    renderer.render(scene, camera)
    overlays()
  }
  function tick(time) {
    frame = 0
    const dt = Math.min(50, time - prev || 16)
    prev = time
    const t = reduced.matches
      ? 1
      : 1 - Math.exp(-dt / (Math.abs(explode - goal.explode) > 0.005 ? 130 : 63))
    let moving = false
    function step(x, y) {
      if (Math.abs(x - y) < 0.0002 || t === 1) return y
      moving = true
      return x + (y - x) * t
    }
    zoom = step(zoom, goal.zoom)
    yaw = step(yaw, goal.yaw)
    pitch = step(pitch, goal.pitch)
    explode = step(explode, goal.explode)
    enter = reduced.matches ? 1 : Math.min(1, enter + dt / 440)
    draw()
    if (moving || enter < 1 || Math.abs(size - targetSize) > 0.0003) wake()
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function setZoom(v) {
    goal.zoom = clamp(v, 0.55, 2.5)
    onZoom(Math.round(goal.zoom * 100))
    wake()
  }
  function view(key) {
    const [a, b] = views[key]
    goal.yaw = yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw))
    goal.pitch = b
    setZoom(1)
  }
  function hit(e) {
    const bounds = canvas.getBoundingClientRect()
    ray.setFromCamera(
      { x: ((e.clientX - bounds.left) * 2) / width - 1, y: 1 - ((e.clientY - bounds.top) * 2) / height },
      camera,
    )
    const p = ray.ray.intersectPlane(plane, new T.Vector3())
    return p?.x
  }
  function pinch() {
    const [a, b] = pointers.values()
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
    if (pointers.size > 1) {
      drag = { pinch: pinch(), zoom: goal.zoom }
      grab = null
      wake()
      return
    }
    drag = { x: e.clientX, y: e.clientY, a: yaw, b: pitch }
    const x = hit(e)
    if (edit && !dimensions && !goal.explode && x != null && Math.abs(Math.cos(yaw)) > 0.17) {
      let obj = ray.intersectObject(sofa.group)[0]?.object
      while (obj && obj.userData.index === undefined) obj = obj.parent
      if (obj) {
        const index = obj.userData.index
        onSelect(index)
        const start = dimensionsInfo.slots[index].x
        grab = { index, x: start, offset: start - x }
        wake()
      }
    }
  }
  canvas.onpointermove = (e) => {
    if (!drag || !pointers.has(e.pointerId)) return
    pointers.set(e.pointerId, e)
    if (drag.pinch) {
      if (pointers.size === 2) setZoom((drag.zoom * pinch()) / Math.max(1, drag.pinch))
    } else if (grab) {
      const x = hit(e),
        slots = dimensionsInfo.slots
      if (x != null) grab.x = clamp(x + grab.offset, slots[0].x - 0.2, slots.at(-1).x + 0.2)
    } else {
      goal.yaw = drag.a - (e.clientX - drag.x) * 0.009
      goal.pitch = clamp(drag.b + (e.clientY - drag.y) * 0.008, 0.015, PI / 2 - 0.001)
    }
    wake()
  }
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId)
    if (grab && e.type === 'pointerup') {
      const { slots } = dimensionsInfo
      const nearest = slots.reduce((a, b) => (Math.abs(grab.x - a.x) < Math.abs(grab.x - b.x) ? a : b))
      if (grab.index !== nearest.i) onDrop(move(d.modules, grab.index, nearest.i), nearest.i)
    }
    grab = null
    drag = null
    wake()
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    setZoom(goal.zoom * Math.exp(-e.deltaY * 0.0014))
  }
  canvas.ondblclick = () => view('perspective')
  const observer = new ResizeObserver(() => {
    width = el.clientWidth
    height = el.clientHeight
    if (!height || !width) return
    renderer.setSize(width, height)
    size = 0
    wake()
  })
  observer.observe(el)
  return {
    update(next) {
      grab = null
      const old = dimensionsInfo
      if (
        d &&
        d.modules.join() === next.modules.join() &&
        ['left', 'right', 'pillows', 'legs'].every((k) => d[k] === next[k])
      ) {
        sofa.recolor(next)
        d = next
        wake()
        return
      }
      if (sofa) {
        scene.remove(sofa.group)
        sofa.dispose()
        floor.material.map.dispose()
      }
      previous = d
      d = next
      dimensionsInfo = measure(d)
      sofa = buildSofa(d, textures, env.texture)
      scene.add(sofa.group)
      floor.material.map = shadowMap(d)
      transition = []
      const unused = old ? [...old.slots] : []
      for (const s of dimensionsInfo.slots) {
        const i = unused.findIndex((o) => o.key === s.key)
        const match = i >= 0 ? unused.splice(i, 1)[0] : null
        transition.push([sofa.modules[s.i], match ? match.x - s.x : 0, !match])
      }
      const attaching = previous && ['left', 'right', 'pillows'].some((k) => previous[k] < next[k])
      enter = old && (attaching || previous.modules.join() !== next.modules.join()) ? 0 : 1
      wake()
    },
    options(opts) {
      goal.explode = Number(opts.explode)
      dimensions = opts.dimensions
      edit = opts.edit
      selected = opts.selected
      if (goal.explode || dimensions) setZoom(1)
      canvas.classList.toggle('edit', edit)
      wake()
    },
    separate(value) {
      goal.explode = value
      wake()
    },
    view,
    zoomBy: (delta) => setZoom(goal.zoom + delta),
    resetZoom: () => setZoom(1),
    rotate(dx, dy) {
      goal.yaw += dx
      goal.pitch = clamp(goal.pitch + dy, 0.015, PI / 2 - 0.001)
      wake()
    },
    capture(full) {
      const w = Math.round((full ? 3200 : 580) * Math.min(1, width / height)),
        h = Math.round((w * height) / width)
      const ratio = renderer.getPixelRatio()
      renderer.setPixelRatio(1)
      renderer.setSize(w, h, false)
      renderer.render(scene, camera)
      const output = document.createElement('canvas')
      output.width = w
      output.height = h
      const ctx = output.getContext('2d')
      ctx.fillStyle = '#f4f3ef'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(canvas, 0, 0)
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height)
      draw()
      return full ? output.toDataURL() : output.toDataURL('image/webp', 0.83)
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      sofa?.dispose()
      textures.forEach((t) => t.dispose())
      env.dispose()
      floor.geometry.dispose()
      floor.material.map?.dispose()
      floor.material.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
