import { sheet, draw, person, cat, icon } from './pixels'
import { path, inside, distance, walkable, nearest, counter, till, door, browsing } from './paths'
import { patience, activeEvent } from './logic'

const silhouette = [
  [
    [345, 499],
    [380, 474],
    [426, 478],
    [437, 491],
    [472, 499],
    [483, 471],
    [511, 474],
    [512, 496],
    [528, 502],
    [554, 503],
    [564, 465],
    [616, 476],
    [614, 511],
    [595, 514],
    [595, 533],
    [648, 539],
    [650, 514],
    [655, 500],
    [673, 507],
    [692, 520],
    [702, 547],
    [741, 559],
    [741, 596],
    [713, 696],
    [377, 600],
  ],
  [
    [821, 560],
    [824, 439],
    [1054, 352],
    [1118, 374],
    [1122, 484],
    [890, 590],
  ],
  [
    [1086, 647],
    [1094, 526],
    [1310, 423],
    [1375, 443],
    [1386, 562],
    [1155, 669],
  ],
  [
    [699, 684],
    [699, 611],
    [741, 573],
    [775, 585],
    [783, 599],
    [810, 591],
    [839, 643],
    [816, 677],
    [821, 709],
  ],
]
const outside = [
  [0, 0],
  [1672, 0],
  [1672, 941],
  [0, 941],
  [0, 0],
  [326, 213],
  [970, 41],
  [1573, 211],
  [1574, 484],
  [1631, 522],
  [1631, 570],
  [1042, 844],
  [333, 650],
  [326, 213],
]
const rects = [
  ['계산대', 'order', 360, 453, 382, 156, counter],
  ['따뜻한 간편식', 0, 470, 293, 230, 150, [623, 488]],
  ['커피 머신', 4, 703, 239, 208, 166, [787, 453]],
  ['음료 냉장고', 2, 1088, 175, 433, 292, [1201, 440]],
  ['라면 진열대', 1, 816, 358, 304, 222, [962, 583]],
  ['과자 진열대', 3, 1081, 437, 299, 228, [1270, 637]],
  ['고양이 달이', 'cat', 350, 650, 168, 116, [762, 545]],
]
const poly = (arr) => new Path2D('M' + arr.map((p) => p.join(',')).join('L') + 'Z')
const masks = silhouette.map(poly),
  air = poly(outside)
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const pixels = Array.from({ length: 550 }, () => [Math.random(), Math.random(), Math.random()])
const pool = Array.from({ length: 50 }, (_, i) => [
  Math.random() * 1672,
  655 + Math.random() * 284,
  i * 0.37,
])

function actor(id, at, mirror = false) {
  return { id, p: [...at], walk: [], mirror, step: 0, back: false, phase: Math.random() * 5 }
}
function go(a, p, done) {
  a.walk = path(a.p, p)
  a.done = done
  if (!a.walk.length) {
    a.done = null
    done?.()
  }
}
function advance(a, dt) {
  if (!a.walk.length) return
  const dest = a.walk[0],
    d = distance(a.p, dest)
  const speed = a.id === 0 ? 380 : 164
  const move = speed * dt
  if (d <= move) {
    a.p = a.walk.shift()
    if (!a.walk.length) {
      a.back = false
      const done = a.done
      a.done = null
      done?.()
    }
  } else {
    a.mirror = dest[0] < a.p[0]
    a.back = dest[1] - a.p[1] < -d * 0.42
    a.p = a.p.map((n, i) => n + ((dest[i] - n) * move) / d)
  }
}

export function world(canvas, game) {
  const ctx = canvas.getContext('2d', { alpha: false })
  const bg = new Image()
  const ui = document.querySelector('#hover')
  const player = actor(0, counter)
  let cast = [],
    queue = [],
    t = 0,
    roam = 0,
    last = 0,
    W,
    H,
    sx,
    sy,
    ox,
    oy,
    pan = 0,
    mobile = false,
    pressed,
    marker,
    hover,
    focus = false
  let still = false,
    top = 0,
    guest,
    flash = 0,
    fridge = 0,
    heart = 0,
    seenDay = 0
  const down = new Set()
  const icons = { love: icon('heart'), box: icon('box'), star: icon('star') }
  const street = sheet(1672, 941),
    st = street.getContext('2d')
  const wash = sheet(1672, 941)
  function setup() {
    st.drawImage(bg, 0, 0)
    const f = st.createLinearGradient(0, 0, 0, 941)
    f.addColorStop(0, '#07062060')
    f.addColorStop(0.2, '#08042300')
    f.addColorStop(0.68, '#13092a00')
    f.addColorStop(1, '#07032555')
    st.fillStyle = f
    st.fillRect(0, 0, 1672, 941)
    const c = wash.getContext('2d')
    c.save()
    c.clip(air, 'evenodd')
    const g = c.createLinearGradient(0, 0, 0, 941)
    g.addColorStop(0, '#ffbea2')
    g.addColorStop(0.35, '#ff967f')
    g.addColorStop(1, '#eb9677')
    c.fillStyle = g
    c.fillRect(0, 0, 1672, 941)
    c.restore()
    resize()
    requestAnimationFrame(loop)
  }
  function reset() {
    const s = game.state()
    seenDay = s.day
    pan = 0
    still = false
    flash = heart = fridge = 0
    resize()
    player.p = [...counter]
    player.walk = []
    player.mirror = false
    player.done = null
    player.back = false
    queue = []
    cast = []
    guest = null
    const already = new Set(s.queue.map((n) => n.id))
    for (let i = 0; i < 2; i++) {
      let id = (s.arrivals + 2 * (s.day - 1) + i) % 8
      while (already.has(id)) id = (id + 1) % 8
      already.add(id)
      const npc = actor(id + 1, browsing[i], i === 0)
      npc.shop = true
      cast.push(npc)
    }
    sync(true)
    focus = false
    roam = t + 10
    marker = null
  }
  function sync(first = false) {
    const s = game.state()
    for (const a of queue) {
      if (!s.queue.some((v) => v.seq === a.seq)) {
        a.leaving = true
        go(a, door, () => {
          a.gone = true
        })
      }
    }
    cast = cast.filter((a) => !a.gone)
    const places = [till, [898, 630], [1030, 682]]
    const old = queue
    queue = s.queue.map(({ id, seq }, i) => {
      let a = old.find((v) => v.seq === seq)
      if (!a) {
        a = cast.find((v) => v.shop && v.id === id + 1)
        if (!a) {
          a = actor(id + 1, first ? places[i] : nearest(door), true)
          cast.push(a)
        }
        a.seq = seq
        a.shop = false
      }
      if (a.slot !== i) {
        a.slot = i
        if (!first)
          go(a, places[i], () => {
            a.mirror = true
          })
      }
      return a
    })
    guest = queue[0]
  }
  function freeAisle(shopper) {
    const free = browsing.filter((p) =>
      [player, ...cast].every((a) => distance(a.walk.at(-1) ?? a.p, p) > 106),
    )
    return free[Math.floor(Math.random() * free.length)] ?? shopper.p
  }
  function populate() {
    const s = game.state()
    if (cast.filter((a) => a.shop).length < 2 && s.minutes < 328) {
      const seq = s.arrivals + cast.filter((a) => a.shop).length
      const id = ((seq + 2 * (s.day - 1)) % 8) + 1
      if (!cast.some((a) => a.id === id)) {
        const a = actor(id, nearest(door), true)
        a.shop = true
        cast.push(a)
        go(a, freeAisle(a))
        game.chime()
      }
    }
  }
  function resize() {
    still = false
    top = canvas.getBoundingClientRect().top
    W = canvas.clientWidth
    H = canvas.clientHeight
    const density = Math.min(1.6, devicePixelRatio)
    canvas.width = Math.round(W * density)
    canvas.height = Math.round(H * density)
    mobile = innerWidth / innerHeight < 1.18
    if (mobile) {
      sy = H / 941
      sx = Math.max(W / 1380, sy * 0.92)
      ox = clamp(W * 0.5 - (786 + pan) * sx, W - 1672 * sx, 0)
      oy = 0
    } else {
      sx = Math.max(W / 1672, Math.min(H / 941, W / 1450))
      sy = Math.max(H / 941, Math.min(W / 1672, H / 880))
      ox = (W - 1672 * sx) * 0.44
      oy = (H - 941 * sy) * 0.42
    }
    ctx.imageSmoothingEnabled = false
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  function renderActor(a) {
    const [x, y] = a.p
    const fade = clamp(distance(a.p, door) / 95, 0, 1)
    ctx.save()
    if (a.id && fade < 1) ctx.globalAlpha = fade
    const step = a.walk.length ? [-1, 0, 1, 0][Math.floor(t * 10) % 4] : 0
    const size = (a.id === 0 ? 3.58 : 3.25) + (y - 540) * 0.0014
    const lift = reduce.matches ? 0 : Math.round(Math.sin((t + a.phase) * 3) * 1.5)
    ctx.fillStyle = '#49274745'
    ctx.beginPath()
    ctx.ellipse(x, y - 4, 38, 11, 0, 0, 7)
    ctx.fill()
    draw(ctx, person(a.id, step, (t + a.phase) % 3.9 < 0.14, a.back), x, y + lift + 4, size, a.mirror)
    for (let i = 0; i < masks.length; i++) {
      const behind = [
        y < 562 && x < 774,
        y < 595 - (x - 867) * 0.42 && x < 1177 && x > 780,
        y < 672 - (x - 1153) * 0.46 && x > 1035,
        y < 657 && x < 870,
      ][i]
      if (!behind) continue
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 58, y - 159, 116, 175)
      ctx.clip()
      ctx.clip(masks[i])
      ctx.drawImage(street, 0, 0)
      ctx.restore()
    }
    ctx.restore()
  }
  function glow(x, y, size, color, n) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = n
    ctx.fillStyle = g
    ctx.fillRect(x - size, y - size, 2 * size, 2 * size)
    ctx.restore()
  }
  function atmosphere(s) {
    if (reduce.matches) return
    const rain = clamp((288 - s.minutes) / 72, 0, 1)
    ctx.save()
    ctx.clip(air, 'evenodd')
    for (let i = 0; i < pool.length; i++) {
      const [x, y, seed] = pool[i],
        phase = (t * 1.46 + seed) % 1
      const width = Math.floor(phase * 18)
      ctx.fillStyle = 'rgba(134,194,255,' + (1 - phase) * 0.46 * rain + ')'
      ctx.fillRect(x - width, y, width * 2, 2)
      ctx.fillRect(x - width / 2, y + 4, width, 2)
    }
    for (const [u, v, k] of pixels) {
      const y = ((v + t * (0.52 + k * 0.5)) % 1) * 941,
        x = ((u + 2 - ((t * 0.068) % 1)) % 1) * 1672
      ctx.fillStyle = 'rgba(166,194,255,' + rain * (0.24 + k * 0.41) + ')'
      for (let i = 0; i < 2 + k * 3; i++)
        ctx.fillRect(Math.floor(x - i), Math.floor(y + i * 4), k > 0.74 ? 2 : 1, 4)
    }
    for (const [u, v, k] of pixels.slice(0, 19)) {
      const f = (t * 0.085 + v) % 1
      const x = 1670 - u * 232 - f * 343 + 25 * Math.sin(f * 12 + k * 9),
        y = f * 921
      ctx.fillStyle = k > 0.5 ? '#ffbcca' : '#ff86b3'
      ctx.fillRect(x, y, 6 + Math.round(4 * Math.cos(t * 6 + k)), 4)
      ctx.fillRect(x + 2, y - 2, 3, 3)
    }
    const carX = ((t * 315 + 110) % 6200) - 1000
    if (carX < 1890) {
      const y = 720 + carX * 0.27
      glow(carX + 175, y + 21, 215, '#fff1be', 0.21)
      glow(carX - 82, y, 120, '#fc456c', 0.38)
      ctx.save()
      ctx.translate(carX, y)
      ctx.transform(1, 0.28, -0.37, 1, 0, 0)
      ctx.fillStyle = '#100e2b'
      ctx.fillRect(-126, -31, 246, 59)
      ctx.fillRect(-78, -68, 140, 39)
      ctx.fillStyle = '#202452'
      ctx.fillRect(-106, -42, 216, 18)
      ctx.fillRect(-69, -72, 112, 20)
      ctx.fillStyle = '#42518d'
      ctx.fillRect(-65, -53, 63, 27)
      ctx.fillRect(8, -53, 47, 27)
      ctx.fillStyle = '#fff6bf'
      ctx.fillRect(100, -23, 22, 8)
      ctx.fillStyle = '#ff4c85'
      ctx.fillRect(-130, -19, 25, 10)
      ctx.restore()
    }
    // Neighbours walk the sidewalk with a folding umbrella in the rain.
    const walker = ((t * 79 + 2080) % 2420) - 180
    if (walker < 1780) {
      const py = walker < 1000 ? 619 + walker * 0.28 : 911 - (walker - 1000) * 0.42
      const k = 2.65
      ctx.fillStyle = '#1813309e'
      ctx.beginPath()
      ctx.ellipse(walker, py, 38, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      draw(ctx, person(6, [1, 0, -1, 0][Math.floor(t * 7) % 4], false, walker > 1000), walker, py + 3, k)
      if (rain > 0.22) {
        ctx.save()
        ctx.translate(Math.floor(walker), Math.floor(py - 78 + Math.sin(t * 6) * 2))
        ctx.fillStyle = '#16132d'
        ctx.fillRect(14, -13, 4, 48)
        ctx.fillRect(-2, -54, 4, 14)
        for (let i = 0; i < 12; i++) {
          const w = Math.round(Math.sqrt(1 - ((12 - i) / 13) ** 2) * 21) * 3
          ctx.fillStyle = '#20153a'
          ctx.fillRect(-w - 3, i * 4 - 44, 2 * w + 6, 4)
          ctx.fillStyle = '#ad416a'
          ctx.fillRect(-w, i * 4 - 44, 2 * w, 4)
          ctx.fillStyle = '#f17f99'
          ctx.fillRect(-w + 4, i * 4 - 44, w, 4)
          ctx.fillStyle = '#ffafae'
          ctx.fillRect(-w * 0.45, i * 4 - 44, w * 0.8, 4)
        }
        ctx.restore()
      }
    }
    ctx.restore()
    glow(1630, 274, 90, '#ff238f', Math.sin(t * 3) > 0.91 ? 0.12 : 0.32)
    glow(532, 380, 85, '#ff9938', 0.2 + Math.sin(t * 7) * 0.09)
    glow(927, 99, 70, '#ffda6a', 0.13 + Math.sin(t * 2.4) * 0.11)
    for (let i = 0; i < 9; i++) {
      const q = (t * 0.47 + i / 9) % 1
      ctx.fillStyle = 'rgba(255,253,235,' + 0.39 * (1 - q) + ')'
      ctx.fillRect(
        506 + (i % 3) * 27 + 12 * Math.sin(t * 2 + q * 9),
        363 - 123 * q,
        8 + q * 16,
        8 + q * 14,
      )
    }
    // A moving reflection follows the refrigerator glass.
    ctx.save()
    ctx.clip(
      poly([
        [1095, 213],
        [1513, 310],
        [1510, 477],
        [1090, 350],
      ]),
    )
    const x = 1012 + ((t * 90) % 1200)
    ctx.fillStyle = '#d7ffff3a'
    ctx.fill(
      poly([
        [x, 157],
        [x + 28, 160],
        [x - 106, 496],
        [x - 133, 496],
      ]),
    )
    if (fridge > t) ((ctx.fillStyle = '#acffff47'), ctx.fillRect(1100, 214, 403, 267))
    ctx.restore()
  }
  function indicators(s) {
    const k = reduce.matches ? 0 : Math.sin(t * 4) * 4
    const [x, y] = player.p
    const h = y - 176 + k
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#15364b'
      ctx.fillRect(x - 20 + i * 4, h + i * 4, 40 - i * 8, 6)
      if (i < 4) {
        ctx.fillStyle = i ? '#2bdbbe' : '#b0ffe1'
        ctx.fillRect(x - 15 + i * 4, h + 3 + i * 4, 30 - i * 8, 4)
      }
    }
    if (guest) {
      const [a, b] = guest.p,
        top = b - 202 + k
      const r = (x, y, w, h, c) => {
        ctx.fillStyle = c
        ctx.fillRect(a + x, top + y, w, h)
      }
      r(-20, 0, 40, 53, '#241934')
      r(-26, 6, 52, 41, '#241934')
      r(-6, 50, 14, 9, '#241934')
      r(-4, 59, 7, 4, '#241934')
      const color = s.queue[0].wait > patience(s) * 0.7 ? '#ff8b93' : '#ffe675'
      r(-17, 4, 34, 45, color)
      r(-22, 9, 44, 35, color)
      r(-3, 47, 7, 8, color)
      r(-17, 5, 34, 4, '#fffbc9')
      r(-4, 12, 9, 19, '#462035')
      r(-4, 35, 9, 7, '#462035')
    }
    const job = activeEvent(s)
    if (job >= 0) {
      if (job === 1) draw(ctx, icons.box, 1304, 695, 3.7)
      else {
        ctx.fillStyle = '#5989cb86'
        ctx.beginPath()
        ctx.ellipse(1304, 675, 51, 18, -0.33, 0, 7)
        ctx.fill()
        ctx.fillStyle = '#fffde1'
        for (const [a, b] of [
          [1290, 675],
          [1325, 663],
        ]) {
          ctx.fillRect(a - 7, b, 14, 3)
          ctx.fillRect(a - 1, b - 6, 3, 14)
        }
      }
      draw(ctx, icons.star, 1304, job === 1 ? 618 + k : 652 + k, 1.8)
    }
    if (marker && marker.until > t) {
      ctx.strokeStyle = '#159283'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.ellipse(...marker.p, 18, 7, 0, 0, 7)
      ctx.stroke()
    }
    if (heart > t) draw(ctx, icons.love, 442, 613 - (2 - heart + t) * 25, 1.8)
    if (flash > t) {
      ctx.font = 'bold 26px Galmuri11'
      ctx.lineWidth = 8
      ctx.textAlign = 'center'
      ctx.strokeStyle = '#21133d'
      ctx.fillStyle = '#ffdf53'
      const y = 390 - (2 - flash + t) * 30
      ctx.strokeText('+' + game.payout(), 670, y)
      ctx.fillText('+' + game.payout(), 670, y)
    }
  }
  function loop(now) {
    requestAnimationFrame(loop)
    if (document.hidden || now - last < 1000 / 40 - 1) return
    const dt = Math.min(0.095, (now - last) / 1000)
    last = now
    const s = game.state()
    if (seenDay !== s.day) reset()
    if (game.frozen() && still) return
    still = game.frozen()
    if (!still) {
      t += dt
      game.tick(dt)
      const dx = Number(down.has('right')) - Number(down.has('left')),
        dy = Number(down.has('down')) - Number(down.has('up'))
      if (dx || dy) {
        const [x, y] = player.p,
          next = [x + dx * 12, y + dy * 8]
        if (walkable(next)) {
          player.walk = [next]
          player.done = null
          focus = true
        }
      }
      ;[player, ...cast].forEach((a) => advance(a, dt))
      cast = cast.filter((a) => !a.gone)
      if (t > roam && !reduce.matches) {
        roam = t + 6 + Math.random() * 4
        populate()
        const idle = cast.filter((a) => a.shop && !a.walk.length)
        const shopper = idle[Math.floor(Math.random() * idle.length)]
        if (shopper)
          go(shopper, freeAisle(shopper), () => {
            shopper.mirror = !shopper.mirror
          })
      }
      if (mobile && focus && !pressed) {
        pan += (player.p[0] - 786 - pan) * Math.min(1, dt * 5)
        ox = clamp(W / 2 - (786 + pan) * sx, W - 1672 * sx, 0)
      }
    }
    ctx.setTransform(
      (sx * canvas.width) / W,
      0,
      0,
      (sy * canvas.height) / H,
      (ox * canvas.width) / W,
      (oy * canvas.height) / H,
    )
    ctx.drawImage(street, 0, 0)
    atmosphere(s)
    ;[player, ...cast].sort((a, b) => a.p[1] - b.p[1]).forEach(renderActor)
    const dawn = clamp((s.minutes - 242) / 118, 0, 1)
    if (dawn) {
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      ctx.globalAlpha = dawn * 0.61
      ctx.drawImage(wash, 0, 0)
      ctx.globalAlpha = 0.13 * dawn
      ctx.fillStyle = '#ffbd6a'
      ctx.fillRect(0, 0, 1672, 941)
      ctx.restore()
      glow(1364, 70, 540, '#ffc881', dawn * 0.42)
    }
    ctx.fillStyle = '#100d2188'
    ctx.beginPath()
    ctx.ellipse(436, 723, 41, 11, 0, 0, Math.PI * 2)
    ctx.fill()
    draw(ctx, cat(reduce.matches ? 0 : t), 436, 723, 3.6)
    if (s.upgrades.includes(2)) glow(923, 327, 480, '#ffb56a', 0.1)
    indicators(s)
  }
  const point = (e) => [(e.clientX - ox) / sx, (e.clientY - oy - top) / sy]
  function hit([x, y]) {
    if (activeEvent(game.state()) >= 0 && Math.abs(x - 1304) < 67 && Math.abs(y - 650) < 76)
      return ['추가 업무', 'job', 0, 0, 0, 0, door]
    if (guest && Math.abs(guest.p[0] - x) < 57 && y > guest.p[1] - 219 && y < guest.p[1] + 8)
      return rects[0]
    const npc = cast.find((a) => a.shop && Math.abs(a.p[0] - x) < 42 && y > a.p[1] - 110 && y < a.p[1])
    if (npc) return ['손님에게 인사', 'hello', npc.id]
    const candidates = rects.filter(
      ([, id, a, b, w, h]) =>
        x > a &&
        x < a + w &&
        y > b &&
        y < b + h &&
        (id === 1 || id === 3 ? inside([x, y], silhouette[id === 1 ? 1 : 2]) : true),
    )
    return candidates[0]
  }
  function action(p) {
    game.start()
    const where = hit(p)
    if (where) {
      const [, id, a, , , , dest] = where
      if (id === 'hello') {
        game.interact('hello', a)
        return
      }
      if (id === 'cat') {
        heart = t + 2
        game.interact(id)
        return
      }
      if (id === 2) fridge = t + 2
      focus = true
      go(player, dest, () => {
        player.mirror = false
        game.interact(id)
      })
    } else {
      const spot = nearest(p)
      if (distance(p, spot) < 110) {
        marker = { p: spot, until: t + 0.8 }
        go(player, spot)
        focus = true
      }
    }
  }
  canvas.onpointerdown = (e) => {
    pressed = { x: e.clientX, y: e.clientY, ox, pan }
    canvas.setPointerCapture(e.pointerId)
    ui.hidden = true
    game.unlock()
  }
  canvas.onpointermove = (e) => {
    if (pressed && mobile) {
      focus = false
      ox = clamp(pressed.ox + e.clientX - pressed.x, W - 1672 * sx, 0)
      pan = (W * 0.5 - ox) / sx - 786
    }
    if (pressed || e.pointerType === 'touch') return
    hover = hit(point(e))
    canvas.style.cursor = hover ? 'pointer' : mobile ? 'grab' : 'default'
    ui.hidden = !hover
    if (hover) {
      ui.textContent = hover[0]
      ui.style.left = clamp(e.clientX, 95, W - 95) + 'px'
      ui.style.top = Math.max(e.clientY - 57, 12) + 'px'
    }
  }
  canvas.onpointerup = (e) => {
    if (pressed && Math.hypot(pressed.x - e.clientX, pressed.y - e.clientY) < 12) action(point(e))
    pressed = null
  }
  canvas.onpointercancel = () => {
    pressed = null
  }
  canvas.onpointerleave = () => {
    ui.hidden = true
  }
  window.addEventListener('blur', () => down.clear())
  bg.onload = setup
  bg.onerror = () => game.fail()
  bg.src = import.meta.env.BASE_URL + 'art/midnight.png'
  return {
    sync,
    down,
    job() {
      focus = true
      go(player, door, () => game.interact('job'))
    },
    checkout() {
      focus = true
      go(player, counter, () => {
        player.mirror = false
        game.interact('order')
      })
    },
    pay() {
      flash = t + 2
      sync()
    },
    reset,
    clear() {
      down.clear()
      ui.hidden = true
    },
    interact() {
      const nearby = rects
        .filter((r) => r[6])
        .sort((a, b) => distance(a[6], player.p) - distance(b[6], player.p))[0]
      if (distance(nearby[6], player.p) < 100 && nearby !== rects[6]) game.interact(nearby[1])
      else this.checkout()
    },
  }
}
