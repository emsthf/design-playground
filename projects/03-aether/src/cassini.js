import * as T from 'three'
// Exhibition model of the Cassini orbiter, with proportions in metres.
export function cassini() {
  const craft = new T.Group()
  const finish = (color, metalness = 0.2) =>
    new T.MeshStandardMaterial({ color, roughness: 0.52, metalness, side: T.DoubleSide })
  const dark = finish(0x232937),
    gold = finish(0xd59037, 0.46),
    ivory = finish(0xfaf1df),
    aluminium = finish(0x898d94, 0.48)
  function part(geometry, mat, x, y, z) {
    const item = new T.Mesh(geometry, mat)
    item.position.set(x, y, z)
    craft.add(item)
    return item
  }
  function drum(r, h, y, mat) {
    return part(new T.CylinderGeometry(r, r, h, 20), mat, 0, y, 0)
  }
  function rod(start, end, r, mat = aluminium) {
    const a = new T.Vector3(...start),
      b = new T.Vector3(...end)
    const item = part(
      new T.CylinderGeometry(r, r, b.distanceTo(a), 6),
      mat,
      ...a.clone().lerp(b, 0.5).toArray(),
    )
    item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize())
  }
  drum(1, 3.6, -0.4, gold)
  drum(1.21, 0.72, 1.04, dark)
  drum(0.94, 0.19, 1.47, ivory)
  drum(1.08, 0.82, -1.61, dark)
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7,
      c = Math.cos(a),
      s = Math.sin(a)
    part(
      new T.BoxGeometry(0.42, 0.68, 0.18),
      i % 4 ? gold : aluminium,
      1.18 * s,
      1.05,
      1.18 * c,
    ).rotation.y = a
    rod([s, -1.5, c], [s, 0.9, c], 0.036)
  }
  for (let j = 0; j < 3; j++) {
    const a = (j * 2 * Math.PI) / 3,
      c = Math.cos(a),
      s = Math.sin(a)
    const rtg = part(new T.CylinderGeometry(0.24, 0.24, 1.24, 12), dark, s * 1.14, -2, c * 1.14)
    for (let i = 0; i < 8; i++) {
      part(
        new T.BoxGeometry(0.035, 1.16, 0.7),
        aluminium,
        rtg.position.x,
        -2,
        rtg.position.z,
      ).rotation.y = i * 0.4
    }
    rod([s, 1.16, c], [s * 7, -2, c * 7], 0.022, ivory)
  }
  part(new T.CylinderGeometry(0.46, 0.23, 0.56, 12), aluminium, 0, -2.49, 0)
  // Shallow parabolic reflector with tripod and feed.
  const section = Array.from({ length: 25 }, (_, i) => new T.Vector2(i / 12, (i * i) / 1152))
  part(new T.LatheGeometry(section, 64), ivory, 0, 1.6, 0)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    rod([1.53 * Math.sin(a), 1.87, 1.53 * Math.cos(a)], [0, 3.09, 0], 0.034, dark)
  }
  drum(0.13, 0.66, 3, aluminium)
  rod([-1, 0.76, 0], [-10, 0.76, 0], 0.068, gold)
  for (let x = -2; x > -10; x--) rod([x, 0.77, -0.075], [x, 0.77, 0.075], 0.084, dark)
  part(new T.BoxGeometry(0.28, 0.27, 0.22), aluminium, -10, 0.76, 0)
  const sun = new T.DirectionalLight(0xfff5de, 3.6)
  sun.position.set(-5, 8, 4)
  craft.add(sun, new T.HemisphereLight(0xadc5ec, 0x564535, 1.4))
  craft.rotation.set(0.49, -0.41, 0.63)
  return craft
}
