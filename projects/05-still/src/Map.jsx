import React, { useState, useRef, useLayoutEffect } from 'react'
import { Minus, Plus, LocateFixed, ArrowUpRight } from 'lucide-react'
import { photo, price, won } from './data'

const initial = { x: 0, y: 0, zoom: 1 }
const offsets = [
  [24, 35],
  [-10, -30],
  [28, -32],
  [35, -33],
  [-32, 36],
  [-64, -38],
  [-26, 38],
]
export default function MapView({ items, q, show }) {
  const box = useRef()
  const drag = useRef()
  const [scale, resize] = useState(1)
  const [pos, move] = useState(initial)
  const [id, select] = useState(items[0].id)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: r }]) =>
      resize(Math.min((r.width - 130) / 260, (r.height - 120) / 500)),
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  const { x, y, zoom } = pos
  const factor = scale * zoom
  const center = (s) => ({
    left: 'calc(50% + ' + (x + ((s.x - 124.5) * 80 - 245) * factor) + 'px)',
    top: 'calc(50% + ' + (y + ((39 - s.y) * 100 - 340) * factor) + 'px)',
  })
  const change = (k) => move({ x: x * k, y: y * k, zoom: zoom * k })
  const active = items.find((s) => s.id === id) || items[0]
  return (
    <section className="mapWrap">
      <div
        ref={box}
        className="map"
        onPointerDown={(e) => {
          if (e.target.closest('button')) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX - x, y: e.clientY - y }
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (!drag.current) return
          const limit = (v, l) => Math.min(l, Math.max(-l, v))
          move({
            x: limit(e.clientX - drag.current.x, 200 * factor),
            y: limit(e.clientY - drag.current.y, 300 * factor),
            zoom,
          })
        }}
      >
        <img
          alt=""
          draggable="false"
          src="./land.svg"
          style={{ ...center({ x: 124.5 - 180 / 80, y: 40.8 }), width: 920 * factor }}
        />
        {items.map((s) => {
          const [dx, dy] = offsets[s.id]
          return (
            <div className="point" key={s.id} style={center(s)}>
              <i
                style={{
                  width: Math.hypot(dx, dy),
                  transform: 'rotate(' + Math.atan2(dy, dx) + 'rad)',
                }}
              />
              <button
                aria-label={s.name + ' 위치'}
                aria-pressed={active.id === s.id}
                style={{ left: dx, top: dy }}
                onClick={() => {
                  select(s.id)
                  box.current.parentElement.scrollIntoView({ block: 'nearest' })
                }}
              >
                <small>{s.city}</small>
                {price(s, q).total / 10000}만
              </button>
            </div>
          )
        })}
        <div className="zoom">
          <button aria-label="지도 확대" disabled={zoom >= 4} onClick={() => change(2)}>
            <Plus />
          </button>
          <button aria-label="지도 축소" disabled={zoom <= 1} onClick={() => change(0.5)}>
            <Minus />
          </button>
          <button aria-label="지도 초기화" onClick={() => move(initial)}>
            <LocateFixed />
          </button>
        </div>
        <small className="credit">모의 위치 · Natural Earth</small>
      </div>
      <button className="mapCard" onClick={() => show(active)}>
        <img src={photo(active)} alt="" />
        <span>
          <b>{active.name}</b>
          <small>
            {active.location} · {active.type}
          </small>
        </span>
        <strong>
          {won(price(active, q).total)}
          {!q.from && '~'}
        </strong>
        <ArrowUpRight />
      </button>
    </section>
  )
}
