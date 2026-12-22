import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { clamp, cutoffHz, decayTime, waves } from './pattern'

const units = {
  bpm: (n) => n + ' BPM',
  cutoff: (n) => cutoffHz(n) + ' Hz',
  decay: (n) => Math.round(decayTime(n) * 1000) + ' ms',
}
export function Dial({ id, label, value, set, reset, type = 'knob', min = 0, max = 100 }) {
  const drag = useRef(null),
    timeout = useRef()
  const [active, flash] = useState(false)
  const ratio = (value - min) / (max - min)
  const text = units[id]?.(value) ?? value + '%'
  const update = (n) => set(clamp(Math.round(n), min, max))
  const wake = () => {
    flash(true)
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => flash(false), 1150)
  }
  const ref = useRef()
  const onWheel = useRef()
  onWheel.current = (e) => {
    if (document.activeElement !== ref.current) return
    e.preventDefault()
    update(value - Math.sign(e.deltaY))
    wake()
  }
  useEffect(() => {
    const el = ref.current
    const listen = (e) => onWheel.current(e)
    el.addEventListener('wheel', listen, { passive: false })
    return () => {
      el.removeEventListener('wheel', listen)
      clearTimeout(timeout.current)
    }
  }, [])
  function start(e) {
    if (e.button !== 0) return
    e.currentTarget.focus({ preventScroll: true })
    e.currentTarget.setPointerCapture(e.pointerId)
    const box = e.currentTarget.getBoundingClientRect()
    let initial = value
    if (type === 'fader' && !e.target.closest('.cap')) {
      initial = clamp(
        Math.round(100 * (0.5 + (box.top + box.height * 0.5 - e.clientY) / (0.77 * box.height))),
        0,
        100,
      )
      update(initial)
    }
    drag.current = { x: e.clientX, y: e.clientY, n: initial, id: e.pointerId, height: box.height }
    clearTimeout(timeout.current)
    flash(true)
  }
  function move(e) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const change =
      (d.y - e.clientY + (type === 'fader' ? 0 : (e.clientX - d.x) * 0.6)) / (e.shiftKey ? 5 : 1)
    update(d.n + change * (type === 'fader' ? 100 / (d.height * 0.77) : 0.68))
  }
  function keys(e) {
    const n = {
      ArrowUp: value + 1,
      ArrowRight: value + 1,
      ArrowDown: value - 1,
      ArrowLeft: value - 1,
      PageUp: value + 10,
      PageDown: value - 10,
      Home: min,
      End: max,
    }[e.key]
    if (n == null) return
    e.preventDefault()
    update(n)
    wake()
  }
  const bpm = type === 'tempo'
  return (
    <div className={'dial ' + type + (active ? ' active' : '')} style={{ '--ratio': ratio }}>
      <div
        className="handle"
        ref={ref}
        tabIndex={0}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
        onKeyDown={keys}
        onPointerDown={start}
        onPointerMove={move}
        onLostPointerCapture={() => {
          drag.current = null
          wake()
        }}
        onDoubleClick={() => {
          update(reset)
          wake()
        }}
      >
        {bpm ? (
          <>
            <b>{value}</b>
            <span>BPM</span>
          </>
        ) : type === 'fader' ? (
          <>
            <div className="rail" />
            <div className="cap">
              <i />
            </div>
          </>
        ) : (
          <>
            <svg className="ticks" viewBox="0 0 100 100">
              {Array.from({ length: 31 }, (_, i) => (
                <line
                  key={i}
                  x1="50"
                  x2="50"
                  y1="2"
                  y2={i % 5 === 0 ? 10 : 6}
                  stroke="currentColor"
                  strokeWidth={i % 5 === 0 ? 2.1 : 1.3}
                  transform={'rotate(' + (i * 9 - 135) + ' 50 50)'}
                />
              ))}
            </svg>
            <div className="wheel">
              <div className="grip" />
              <div className="face" />
              <div className="pointer" />
            </div>
          </>
        )}
      </div>
      {bpm ? (
        <div className="tempoArrows">
          <button aria-label="Faster" disabled={value >= max} onClick={() => update(value + 1)}>
            <ChevronUp />
          </button>
          <button aria-label="Slower" disabled={value <= min} onClick={() => update(value - 1)}>
            <ChevronDown />
          </button>
        </div>
      ) : (
        <span className="caption">{active ? text : label}</span>
      )}
    </div>
  )
}

export function WaveIcon({ name }) {
  const d = {
    sine: 'M1 12q3.5 -13 7 0t7 0t7 0t7 0',
    triangle: 'M1 13L5 5L12 19L19 5L26 19L29 12',
    square: 'M1 18V6H8V18H15V6H22V18H29V6',
    sawtooth: 'M1 18L10 5V18L19 5V18L28 5V18',
  }
  return (
    <svg viewBox="0 0 30 24" aria-hidden="true">
      <path d={d[name]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function Controls({ p, dial, update }) {
  return (
    <section className="synthesis" aria-label="Sound controls">
      <div className="module source">
        <h2>Oscillator</h2>
        <div className="shapes">
          {waves.map((w) => (
            <button
              key={w}
              className="key light"
              onClick={() => update({ wave: w })}
              aria-pressed={p.wave === w}
              aria-label={w}
              title={w}
            >
              <i className="led" />
              <WaveIcon name={w} />
            </button>
          ))}
        </div>
      </div>
      <div className="module filter">
        <h2>Filter</h2>
        {dial('cutoff', 'Cutoff')}
        {dial('resonance', 'Reso')}
      </div>
      <div className="module effects">
        <h2>Envelope & FX</h2>
        {dial('decay', 'Decay')}
        {dial('delay', 'Delay')}
        {dial('reverb', 'Reverb')}
      </div>
      <div className="module rhythm">
        <h2>Groove</h2>
        {dial('swing', 'Swing')}
      </div>
      <div className="module mixer">
        <h2>Mixer</h2>
        {dial('drums', 'Drums', 'fader')}
        {dial('synth', 'Synth', 'fader')}
      </div>
    </section>
  )
}

export function Scope({ engine, p, mode, setMode }) {
  const canvas = useRef(),
    settings = useRef()
  settings.current = { p, mode }
  useEffect(() => {
    const el = canvas.current,
      ctx = el.getContext('2d')
    const buffers = [new Float32Array(2048), new Float32Array(2048)]
    const bands = new Uint8Array(1024)
    let frame,
      last = 0,
      idleKey = null,
      levels = [0, 0]
    function draw(now) {
      frame = requestAnimationFrame(draw)
      if (now - last < 1000 / 47) return
      last = now
      const { p, mode } = settings.current
      const live =
        engine.scopes && (engine.timer || engine.voices.size || engine.ctx.currentTime < engine.recent)
      const signature = mode + p.wave
      if (!live && idleKey === signature) return
      idleKey = live ? null : signature
      const w = el.width,
        h = el.height,
        end = w - 49
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = '#a5fa7533'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x <= end; x += end / 12) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      for (let y = 0; y <= h; y += h / 6) {
        ctx.moveTo(0, y)
        ctx.lineTo(end, y)
      }
      ctx.stroke()
      if (live) engine.scopes.forEach((a, i) => a.getFloatTimeDomainData(buffers[i]))
      const signal = buffers[0]
      if (!live)
        for (let i = 0; i < signal.length; i++) {
          const x = i / 375,
            phase = x % 1,
            a = 2 * Math.PI * x
          const osc = {
            sine: Math.sin(a),
            triangle: Math.asin(Math.sin(a)) * 0.637,
            sawtooth: 2 * phase - 1,
            square: phase < 0.5 ? 1 : -1,
          }[p.wave]
          signal[i] =
            (0.5 * Math.sin(a) + 0.26 * Math.sin(3 * a + 0.5) + 0.18 * Math.sin(a * 6) + osc * 0.2) *
            (0.75 + 0.2 * Math.cos(a * 0.36))
        }
      ctx.lineWidth = 2.6
      ctx.strokeStyle = '#b4ff82'
      ctx.fillStyle = '#a0ef77'
      ctx.shadowBlur = 6
      ctx.shadowColor = '#76ef43'
      if (mode === 0) {
        let start = 0
        if (live)
          for (let i = 1; i < 480; i++)
            if (signal[i - 1] < 0 && signal[i] >= 0) {
              start = i
              break
            }
        ctx.beginPath()
        for (let x = 0; x < end; x++) {
          const y = h * 0.5 - signal[start + Math.floor((x * 1280) / end)] * h * (live ? 0.75 : 0.49)
          ctx.lineTo(x, clamp(y, 1, h - 1))
        }
        ctx.stroke()
      } else {
        if (live) engine.scopes[0].getByteFrequencyData(bands)
        for (let i = 0; i < 36; i++) {
          const v = live
            ? bands[Math.round(1.19 ** i)] / 255
            : Math.abs(Math.sin(i * 0.62)) * Math.exp(-i / 30)
          ctx.fillRect((i * end) / 36, h, end / 36 - 3, -Math.max(2, v * h))
        }
      }
      ctx.shadowBlur = 0
      for (let i = 0; i < 2; i++) {
        const peak = live ? buffers[i].reduce((v, n) => Math.max(v, Math.abs(n)), 0) : 0
        levels[i] = live ? Math.max(peak, levels[i] * 0.86) : 0
        for (let j = 0; j < 14; j++) {
          ctx.fillStyle =
            levels[i] > (j / 14) ** 2 + 0.001 ? (j > 11 ? '#ffc64f' : '#9af962') : '#35502f'
          ctx.fillRect(w - 35 + i * 19, h - ((j + 1) * h) / 14, 14, h / 14 - 2)
        }
      }
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [engine])
  return (
    <button
      className="scope"
      aria-label={mode ? 'Show waveform' : 'Show spectrum'}
      onClick={() => setMode(1 - mode)}
    >
      <canvas width="530" height="128" ref={canvas} />
    </button>
  )
}
