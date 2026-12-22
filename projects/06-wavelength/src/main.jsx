import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/standard.css'
import './style.css'
import { Engine } from './audio'
import { presets, edit, valid, randomize, emptySteps, defaults, clamp } from './pattern'
import { Dial, Controls } from './Controls'
import { Header, Sequencer, Keyboard, codes } from './Panel'
import Library from './Library'

const key = 'wl16.patterns.v1'
const draft = 'wl16.draft.v1'
function read(id, fallback) {
  try {
    return JSON.parse(localStorage.getItem(id)) ?? fallback
  } catch {
    return fallback
  }
}
const narrow = matchMedia('(max-width:760px)')
const last = read(draft, null)
function App() {
  const [mobile, size] = useState(narrow.matches)
  const [p, set] = useState(() => (valid(last) ? last : presets[0]))
  const [patterns, store] = useState(() => {
    const list = read(key, [])
    return Array.isArray(list) ? list.filter(valid) : []
  })
  const [volume, level] = useState(64)
  const [oct, octave] = useState(3)
  const [page, setPage] = useState(0)
  const [playing, running] = useState(false),
    [record, armState] = useState(false)
  const [beat, light] = useState(-1)
  const [hit, mark] = useState({})
  const [held, hold] = useState([])
  const [modal, show] = useState(null)
  const [message, say] = useState('')
  const r = useRef({ patch: p, volume, history: [], held: new Map(), timers: [], resume: 0, note: 48 })
  const data = r.current
  const notify = (text) => {
    say(text)
    clearTimeout(data.msg)
    data.msg = setTimeout(() => say(''), 1700)
  }
  const [engine] = useState(
    () =>
      new Engine(
        () => data,
        () => notify('오디오가 차단됐어요. 브라우저 권한을 확인하세요.'),
      ),
  )
  const dirty = ![...patterns, ...presets].some((item) => JSON.stringify(item) === JSON.stringify(p))
  function change(next, group = null) {
    if (
      group === null ||
      data.group !== group ||
      (performance.now() - data.at > 650 && group !== 'take')
    ) {
      data.history.push(data.patch)
      if (data.history.length > 64) data.history.shift()
    }
    data.at = performance.now()
    data.group = group
    assign(next)
  }
  function assign(next) {
    data.patch = next
    set(next)
    engine.update()
  }
  const update = (delta) => change({ ...data.patch, ...delta })
  function undo() {
    const prev = data.history.pop()
    if (prev) {
      data.group = null
      assign(prev)
      notify('Undo')
    }
  }
  function dial(id, label, type, min, max) {
    const master = id === 'volume'
    return (
      <Dial
        {...{ id, label, type, min, max }}
        value={master ? volume : p[id]}
        reset={master ? 64 : defaults[id]}
        set={(n) => {
          if (master) {
            data.volume = n
            level(n)
            engine.update()
          } else if (n !== data.patch[id]) change({ ...data.patch, [id]: n }, id)
        }}
      />
    )
  }
  function release() {
    data.held.clear()
    hold([])
    engine.release()
  }
  function stop() {
    data.resume = 0
    data.lit = -1
    engine.stop()
    running(false)
    armState(false)
    light(-1)
    release()
    data.group = null
  }
  function play() {
    say('')
    if (engine.timer) {
      const cursor = engine.last
      stop()
      data.resume = (cursor + 1) % 16
      light(cursor)
    } else if (engine.play(data.resume)) {
      running(true)
      data.resume = 0
    }
  }
  function arm() {
    if (!record && !engine.timer) {
      play()
      if (!engine.timer) return
    }
    data.group = null
    armState(!record)
    if (record) notify('Take complete')
    else say('')
  }
  function capture(row, note) {
    if (record && engine.timer) change(edit(data.patch, row, engine.nearest(), note, true), 'take')
  }
  function blink(i) {
    mark((h) => ({ ...h, [i]: true }))
    clearTimeout(data.timers[i])
    data.timers[i] = setTimeout(() => mark((h) => ({ ...h, [i]: false })), 118)
  }
  function trigger(row) {
    if (row === 4) {
      engine.down('demo', 4, data.note)
      clearTimeout(data.demo)
      data.demo = setTimeout(() => engine.up('demo'), 145)
    } else engine.down(null, row)
    blink(row)
    capture(row, data.note)
  }
  function press(id, note) {
    data.held.set(id, note)
    data.note = note
    hold([...data.held.values()])
    engine.down(id, 4, note)
    blink(4)
    capture(4, note)
  }
  function lift(id) {
    data.held.delete(id)
    engine.up(id)
    hold([...data.held.values()])
  }
  function editCell(row, n, merge) {
    const next = edit(data.patch, row, n, data.note)
    if (!merge) data.group = null
    change(next, 'paint')
    if (!engine.timer && next.rows[row][n]) trigger(row)
  }
  function toggleMute(i) {
    update({ mute: p.mute.map((m, j) => (j === i ? !m : m)) })
  }
  function shift(n) {
    release()
    octave((v) => clamp(v + n, 1, 6))
  }
  function open(kind) {
    release()
    show(kind)
  }
  function load(a) {
    stop()
    change(a)
    setPage(0)
    show(null)
    notify(a.name)
  }
  function persist(list) {
    try {
      localStorage.setItem(key, JSON.stringify(list))
      store(list)
      return true
    } catch {
      return false
    }
  }
  function save(name) {
    const a = { ...data.patch, name }
    if (!persist([a, ...patterns.filter((item) => item.name !== name)])) return false
    assign(a)
    show(null)
    notify('Saved · ' + name)
    return true
  }
  useEffect(() => {
    const resize = () => size(narrow.matches)
    narrow.addEventListener('change', resize)
    const blur = () => {
      release()
      if (document.hidden) stop()
    }
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', blur)
    let frame
    function paint() {
      const n = engine.display()
      if (engine.timer && data.lit !== n) {
        data.lit = n
        light(n)
      }
      frame = requestAnimationFrame(paint)
    }
    paint()
    return () => {
      cancelAnimationFrame(frame)
      narrow.removeEventListener('change', resize)
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', blur)
      stop()
      engine.ctx?.close()
    }
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(draft, JSON.stringify(p))
    } catch {
      /* Manual save reports unavailable storage. */
    }
  }, [p])
  useEffect(() => {
    function keyDown(e) {
      if (modal || e.altKey) return
      if (e.metaKey || e.ctrlKey) {
        if (e.code === 'KeyZ') {
          e.preventDefault()
          if (!e.repeat) undo()
        }
        return
      }
      if (e.code === 'Space') e.preventDefault()
      if (e.repeat) return
      const index = codes.indexOf(e.code)
      if (index !== -1 && e.code) press(e.code, (oct + 1) * 12 + index)
      else if (/^Digit[1-4]$/.test(e.code)) trigger(+e.code.at(-1) - 1)
      else if (e.code === 'Space') play()
      else if (e.code === 'KeyR') arm()
      else if (e.code === 'KeyZ' || e.code === 'KeyX') shift(e.code === 'KeyZ' ? -1 : 1)
      else if (e.code === 'Escape') stop()
      else if (e.code === 'Slash') open('guide')
    }
    function keyUp(e) {
      if (data.held.has(e.code)) lift(e.code)
    }
    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    return () => {
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
    }
  })
  return (
    <main>
      <div className="machine">
        <div className="plate">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={'screw s' + i} />
          ))}
          <Header
            {...{ p, playing, record, held, message, play, stop, arm, open, engine, dial, dirty }}
          />
          <Controls {...{ p, dial, update }} />
          <Sequencer
            {...{ p, beat, hit, trigger, editCell, toggleMute, undo, mobile, page, setPage }}
            canUndo={!!data.history.length}
            random={() => {
              change(randomize(p))
              notify('New rhythm')
            }}
            clear={() => {
              update({ rows: emptySteps() })
              notify('Cleared · Undo to restore')
            }}
          />
          <Keyboard {...{ oct, shift, held, press, lift, open, beat, p, mobile }} />
        </div>
      </div>
      {modal && (
        <Library
          kind={modal}
          close={() => show(null)}
          remove={(i) => persist(patterns.filter((_, j) => j !== i))}
          {...{ save, load, patterns, p, volume, notify }}
        />
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
