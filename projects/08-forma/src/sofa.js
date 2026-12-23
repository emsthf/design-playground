import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { fabrics, finishes, measure, hasBack } from './config.js'
import { surface } from './materials.js'
const { abs, sin, cos, PI, max, min, exp } = Math

// Subdivide straight sections too, so long cushions can crown and crease.
function upholstered(size, r, bulge, style, seed) {
  const half = size.map((s) => s / 2)
  const seg = style === 'scatter' ? [42, 42, 14] : size.map((v) => max(12, Math.ceil(v * 38)))
  const box = new T.BoxGeometry(...size, ...seg)
  box.deleteAttribute('uv')
  box.deleteAttribute('normal')
  const geo = mergeVertices(box)
  box.dispose()
  const pos = geo.attributes.position
  const p = new T.Vector3(),
    normal = new T.Vector3(),
    core = new T.Vector3(...half.map((n) => n - r))
  const creases = (u, v, phase) => {
    const near = 1 - abs(v)
    return exp(-near * 9) * sin(u * 24 + phase + near * 4) * sin(u * 47 + phase - near * 5)
  }
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i)
    const x = p.x / half[0],
      y = p.y / half[1],
      z = p.z / half[2]
    normal.copy(p)
    p.clamp(minus(core), core)
    normal.sub(p).normalize()
    const nx = normal.x,
      ny = normal.y,
      nz = normal.z
    const a = 1 - x * x,
      b = 1 - y * y,
      c = 1 - z * z
    const puff = nx * nx * b * c + ny * ny * a * c + nz * nz * a * b
    let inflate = bulge * puff
    if (style !== 'scatter' && bulge) {
      const across = abs(nz) > 0.6 ? y : z
      inflate += 0.0038 * (creases(x, across, seed) + creases(across, x, seed + 2))
      inflate += 0.002 * sin(9 * x + seed + z) * cos(6 * y + z * 7)
      if (style === 'back') inflate -= 0.012 * exp(-((y + 0.53) ** 2) * 34) * a * max(0, nz)
    }
    p.addScaledVector(normal, r + inflate)
    if (style === 'scatter') {
      const u = p.x / half[0],
        v = p.y / half[1]
      const across = max(0, 1 - u * u),
        vertical = max(0, 1 - v * v)
      const fold = 0.003 * (creases(u, v, seed) + creases(v, u, 1 + seed))
      p.x *= 1 - 0.085 * vertical + 0.014 * sin(v * 8 + seed)
      p.y *= 1 - 0.09 * across + 0.014 * sin(u * 7)
      p.z *= 0.145 + 1.02 * Math.pow(across * vertical, 0.46)
      p.z +=
        0.014 * sin(y * 3 + x * 2 + seed) +
        fold -
        0.016 * exp(-((x - 0.25) ** 2) * 22 - (y + 0.67) ** 2 * 8) * max(0, z)
    }
    pos.setXYZ(i, p.x, p.y, p.z)
  }
  geo.computeVertexNormals()
  return geo
}
const temp = new T.Vector3()
function minus(v) {
  return temp.copy(v).negate()
}
function piping(size, r, vertical, offset, bulge) {
  const a = size[0] / 2,
    b = size[vertical ? 1 : 2] / 2
  const points = []
  for (let j = 0; j < 4; j++) {
    const cx = j === 0 || j === 3 ? a - r : r - a,
      cy = j < 2 ? b - r : r - b
    // Trace the long edges as well as the corners so the seam follows the crown.
    for (let i = 0; i < 35; i++) {
      const t = ((j + min(1, i / 10)) * PI) / 2
      const f = max(0, i - 10) / 25
      const x = cx * (1 - (j % 2 === 0 ? 2 * f : 0)) + r * cos(t)
      const y = cy * (1 - (j % 2 === 1 ? 2 * f : 0)) + r * sin(t)
      const amount = bulge * (1 - (offset / (size[vertical ? 2 : 1] / 2)) ** 2)
      const X = x * (1 + (amount / a) * (1 - (y * y) / (b * b)))
      const Y = y * (1 + (amount / b) * (1 - (x * x) / (a * a)))
      const k = offset + 0.001 * sin(13 * x + y * 11)
      points.push(vertical ? new T.Vector3(X, Y, k) : new T.Vector3(X, k, Y))
    }
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 280, 0.0029, 6, true)
}
// Approximate diffuse occlusion at each vertex from the rounded solids around it.
// Store it on the part so movement and camera orbit need no extra render passes.
function bake(pieces) {
  const v = new T.Vector3(),
    point = new T.Vector3()
  for (const item of pieces) {
    item.inv = item.mesh.matrixWorld.clone().invert()
    item.half = item.size.map((s) => s / 2 - item.r)
    item.center = item.mesh.getWorldPosition(new T.Vector3())
  }
  for (const self of pieces) {
    const near = pieces.filter((o) => o !== self && self.center.distanceTo(o.center) < 1.8)
    for (const mesh of [self.mesh, ...self.mesh.children]) {
      const geom = mesh.geometry,
        pos = geom.attributes.position,
        values = new Float32Array(pos.count)
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
        let shadow = 1
        for (const other of near) {
          v.copy(point).applyMatrix4(other.inv)
          const [a, b, c] = other.half
          const x = max(0, abs(v.x) - a),
            y = max(0, abs(v.y) - b),
            z = max(0, abs(v.z) - c)
          const dist = max(0, Math.sqrt(x * x + y * y + z * z) - other.r)
          if (other.style === 'scatter') shadow *= 1 - 0.25 * exp(-dist * 12)
          if (dist < 0.38) shadow *= 1 - 0.59 * exp(-dist * 30) - 0.26 * exp(-dist * 8)
        }
        values[i] = max(0.08, shadow)
      }
      geom.setAttribute('contact', new T.BufferAttribute(values, 1))
    }
  }
}
function feetMaterial(leg, env) {
  return new T.MeshStandardMaterial({
    color: leg === 2 ? 0xd7d8da : 0x363638,
    metalness: leg === 2 ? 0.93 : 0.46,
    roughness: leg === 2 ? 0.24 : 0.45,
    envMap: env,
    envMapIntensity: 1.25,
  })
}
export function buildSofa(d, textures, env) {
  const group = new T.Group(),
    fittings = [],
    solids = [],
    joints = [],
    modules = []
  const { slots, width } = measure(d)
  const tone = fabrics[d.fabric].colors[d.color][1]
  const cloth = surface(textures, d.fabric, tone),
    trim = surface(textures, d.fabric, tone, 0, 1)
  const metal = feetMaterial(d.legs, env)
  const oak = surface(textures, 3, finishes[d.legs < 2 ? d.legs : 1][1])
  const ivory = surface(textures, 0, '#f1e7d5'),
    striped = surface(textures, 1, '#e2d6bf', 1)
  // Each contact disk follows its foot when the modules slide apart.
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 local;
      void main(){
        local = uv - .5;
        vec4 p = modelMatrix * vec4(position, 1.);
        p.y = .001;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `varying vec2 local;
      void main(){
        float r = length(local);
        float alpha = .43*(1. - smoothstep(.12,.48,r))+.46*(1. - smoothstep(.14,.23,r));
        gl_FragColor=vec4(.12,.09,.055,alpha);
      }`,
  })
  const materials = [cloth, trim, metal, oak, ivory, striped, shadow]
  function joint(parent, mesh, home, away) {
    parent.add(mesh)
    mesh.position.set(...home)
    joints.push({ mesh, home: mesh.position.clone(), delta: new T.Vector3(...away) })
    return mesh
  }
  function block(parent, size, xyz, r, b, away, style = '', material = cloth) {
    const mesh = joint(
      parent,
      new T.Mesh(upholstered(size, r, b, style, solids.length * 7), material),
      xyz,
      away,
    )
    solids.push({ mesh, size, r, style })
    if (style === 'arm') fittings.push([mesh, xyz[0] < 0 ? 'left' : 'right'])
    if (style === 'scatter') fittings.push([mesh, 'pillows'])
    if (style === 'seat' || style === 'back' || style === 'arm') {
      const vertical = style === 'back',
        offset = size[vertical ? 2 : 1] / 2 - r
      mesh.add(new T.Mesh(piping(size, r, vertical, offset, b), trim))
    }
    return mesh
  }
  const cylinder = (a, b, h, m) => new T.Mesh(new T.CylinderGeometry(a, b, h, 36), m)
  for (const { key, i, x, w, depth } of slots) {
    const part = joint(group, new T.Group(), [x, 0, 0], [0.2 * (i - (slots.length - 1) / 2), 0, 0])
    part.userData.index = i
    modules.push(part)
    const z = (depth - 1) / 2
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) {
        const pt = [(w / 2 - 0.095) * dx, 0.061, z + dz * (depth / 2 - 0.1)]
        const leg = cylinder(0.042, 0.031, 0.115, d.legs < 2 ? oak : metal)
        if (d.legs < 2) {
          leg.geometry.setAttribute(
            'contact',
            new T.BufferAttribute(
              new Float32Array(leg.geometry.attributes.position.count).fill(0.84),
              1,
            ),
          )
        }
        const glide = cylinder(0.032, 0.032, 0.008, metal)
        glide.position.y = -0.057
        leg.add(glide)
        const contact = new T.Mesh(new T.PlaneGeometry(0.22, 0.22), shadow)
        contact.rotation.x = -PI / 2
        contact.position.y = -0.06
        contact.renderOrder = 1
        contact.raycast = () => {}
        leg.add(contact)
        const collar = cylinder(0.048, 0.048, 0.016, metal)
        collar.position.y = 0.049
        leg.add(collar)
        joint(part, leg, pt, [dx * 0.035, 0, dz * 0.035])
      }
    if (key === 'table') {
      block(part, [w - 0.01, 0.306, 0.974], [0, 0.265, 0], 0.024, 0, [0, 0.18, 0], '', oak)
      continue
    }
    block(part, [w - 0.006, 0.134, depth - 0.014], [0, 0.173, z], 0.036, 0.003, [0, 0.17, 0])
    const high = hasBack(key)
    const length = depth - (high ? 0.18 : 0)
    block(
      part,
      [w - 0.002, 0.181, length - 0.012],
      [0, 0.326, z + (high ? 0.091 : 0)],
      0.061,
      0.019,
      [0, 0.412, 0.186],
      'seat',
    )
    if (high) {
      block(part, [w - 0.006, 0.375, 0.188], [0, 0.422, -0.402], 0.05, 0.005, [0, 0.382, -0.237])
      const back = block(
        part,
        [w - 0.006, 0.399, 0.223],
        [0, 0.57, -0.302],
        0.079,
        0.028,
        [0, 0.663, -0.025],
        'back',
      )
      back.rotation.x = -0.18
    }
  }
  for (const side of [-1, 1]) {
    if (!(side === -1 ? d.left : d.right)) continue
    const end = side === -1 ? 0 : slots.length - 1
    block(
      modules[end],
      [0.199, 0.498, 0.995],
      [side * (slots[end].w / 2 + 0.1), 0.357, 0],
      0.068,
      0.007,
      [side * 0.34, 0.21, 0],
      'arm',
    )
  }
  const seats = slots.filter((s) => hasBack(s.key))
  for (let i = 0; i < d.pillows && seats.length; i++) {
    const s = i ? seats.at(-1) : seats[0],
      dir = i ? 1 : -1
    const cushion = block(
      modules[s.i],
      i ? [0.46, 0.357, 0.166] : [0.466, 0.451, 0.18],
      [dir * (s.w / 2 - (seats.length === 1 ? 0.24 : 0.2)), i ? 0.575 : 0.603, i ? -0.024 : 0.02],
      0.026,
      0.033,
      [dir * 0.18, 0.75, 0.37],
      'scatter',
      i ? striped : ivory,
    )
    cushion.rotation.set(-0.31, -dir * (i ? 0.43 : 0.1), dir * 0.265)
  }
  group.updateMatrixWorld()
  bake(solids)
  function position(t, attach = 1, last = null) {
    for (const j of joints) {
      // Soft accessories lift first, then seat pads and finally the base.
      const delay = j.mesh.isGroup ? 0 : j.delta.y > 0.5 ? 0 : j.delta.y > 0.25 ? 0.09 : 0.19
      const step = T.MathUtils.smoothstep(t, delay, 1)
      j.mesh.position.copy(j.home).addScaledVector(j.delta, step)
    }
    if (last && attach < 1) {
      let pillow = 0
      for (const [mesh, key] of fittings) {
        if (key === 'pillows' ? pillow++ < last.pillows : last[key]) continue
        const progress = (1 - attach) ** 3
        if (key === 'pillows') mesh.position.y += progress * 0.42
        else mesh.position.x += progress * (key === 'left' ? -0.46 : 0.46)
      }
    }
    materials.forEach((m) => {
      if (m.uniforms?.separated) m.uniforms.separated.value = min(1, t * 2.6)
    })
  }
  function recolor(next) {
    for (const m of [cloth, trim]) {
      m.uniforms.kind.value = next.fabric
      m.uniforms.weave.value = textures[next.fabric]
      m.uniforms.dye.value.set(fabrics[next.fabric].colors[next.color][1])
    }
  }
  return {
    group,
    modules,
    position,
    width,
    recolor,
    dispose() {
      group.traverse((o) => o.geometry?.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
