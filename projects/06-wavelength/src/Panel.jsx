import React, { useRef, useState } from 'react'
import {
  Play,
  Pause,
  Square,
  ChevronDown,
  Undo2,
  Dices,
  Eraser,
  Minus,
  Plus,
  FolderOpen,
  Save,
  Download,
  BookOpen,
  VolumeX,
} from 'lucide-react'
import { noteName, tracks } from './pattern'
import { Scope } from './Controls'

export function Header({
  dial,
  engine,
  p,
  playing,
  record,
  held,
  message,
  play,
  stop,
  arm,
  open,
  dirty,
}) {
  const [mode, setMode] = useState(0)
  return (
    <header>
      <div className="brand">
        <h1>
          <svg viewBox="0 0 46 36" aria-hidden="true">
            {[12, 22, 32, 42].map((x, i) => (
              <path
                key={x}
                d={'M' + (x - 8) + ' ' + [26, 33, 26, 21][i] + 'L' + x + ' ' + [11, 4, 11, 16][i]}
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              />
            ))}
          </svg>
          WAVELENGTH
        </h1>
        <div>
          <strong>WL–16</strong> <span>Groove Synthesizer</span>
        </div>
      </div>
      <div className="screen">
        <div className="glass">
          <button className="program" aria-label="Open patterns" onClick={() => open('library')}>
            <small>
              <i className={record ? 'armed' : ''} />
              {record ? 'Recording' : held.length ? 'Note' : 'Pattern'}{' '}
              {dirty && !held.length ? '*' : ''}
              <ChevronDown />
            </small>
            <b>{held.length ? held.slice(-3).map(noteName).join(' ') : p.name}</b>
          </button>
          {dial('bpm', 'Tempo', 'tempo', 55, 190)}
          <Scope {...{ p, engine, mode, setMode }} />
          {message && !held.length && (
            <div className="toast" role="status">
              {message}
            </div>
          )}
        </div>
      </div>
      <div className="transport">
        <div>
          <button
            className="key orange"
            aria-label={playing ? 'Pause' : 'Play'}
            aria-pressed={playing}
            onClick={play}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <span>{playing ? 'Pause' : 'Play'}</span>
        </div>
        <div>
          <button className="key light" aria-label="Stop" onClick={stop}>
            <Square />
          </button>
          <span>Stop</span>
        </div>
        <div>
          <button className="key light record" aria-label="Record" aria-pressed={record} onClick={arm}>
            <i />
          </button>
          <span>Rec</span>
        </div>
      </div>
      <div className="master">{dial('volume', 'Master')}</div>
    </header>
  )
}

const graphics = [
  'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  'M3 7h18v10H3z M4 7l5 10 6-10 5 10M2 4h20M2 20h20',
  'M3 10h18L12 6zM3 14h18l-9 3zM12 3v3M12 17v4',
  'M3 15V9M7.5 18V6M12 21V3M16.5 18V6M21 15V9',
  'M2 16L8 6v12L16 6v12l6-10',
]
export function Sequencer({
  p,
  beat,
  hit,
  trigger,
  editCell,
  toggleMute,
  undo,
  canUndo,
  random,
  clear,
  mobile,
  page,
  setPage,
}) {
  const drag = useRef(null)
  const cols = Array.from({ length: mobile ? 8 : 16 }, (_, n) => n + (mobile ? page * 8 : 0))
  function down(e, r, n) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, r, on: !p.rows[r][n], seen: new Set([n]) }
    editCell(r, n)
  }
  function move(e) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-step]')
    if (!cell || Number(cell.dataset.row) !== d.r) return
    const n = Number(cell.dataset.step)
    if (d.seen.has(n)) return
    d.seen.add(n)
    if (Boolean(p.rows[d.r][n]) !== d.on) editCell(d.r, n, true)
  }
  return (
    <section className="sequencer" aria-label="Step sequencer">
      <div className="seqHead">
        <h2>
          <i />
          Step Sequencer
        </h2>
        {mobile && (
          <div className="pages">
            {['1–8', '9–16'].map((s, i) => (
              <button
                key={s}
                className={Math.floor(beat / 8) === i ? 'current' : ''}
                aria-pressed={page === i}
                onClick={() => setPage(i)}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="tools">
          {[
            [Undo2, 'Undo', undo],
            [Dices, 'Random', random],
            [Eraser, 'Clear', clear],
          ].map(([Icon, title, fn], i) => (
            <button
              className="key black"
              key={title}
              disabled={!i && !canUndo}
              onClick={fn}
              aria-label={title}
            >
              <Icon />
              <span>{title}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid">
        <div className="legend">
          <span>Track</span>
          <span>Mute</span>
        </div>
        {cols.map((n) => (
          <span className={'number ' + (beat === n ? 'running' : '')} key={n}>
            <i />
            {String(n + 1).padStart(2, '0')}
          </span>
        ))}
        {tracks.map((track, r) => (
          <div className={'row row' + r + (p.mute[r] ? ' muted' : '')} key={track}>
            <div className="track">
              <button
                className={
                  'trigger ' + (hit[r] || (beat >= 0 && p.rows[r][beat] && !p.mute[r]) ? 'lit' : '')
                }
                onPointerDown={(e) => {
                  if (e.button === 0) trigger(r)
                }}
                onClick={(e) => {
                  if (!e.detail) trigger(r)
                }}
                aria-label={'Play ' + track}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={graphics[r]} />
                </svg>
                {track}
              </button>
              <button
                className="mute"
                aria-label={'Mute ' + track}
                aria-pressed={p.mute[r]}
                onClick={() => toggleMute(r)}
              >
                {p.mute[r] ? <VolumeX /> : 'M'}
              </button>
            </div>
            {cols.map((n) => {
              const value = p.rows[r][n],
                on = !!value
              return (
                <button
                  className={
                    'pad ' + (Math.floor(n / 4) % 2 ? 'even ' : '') + (beat === n ? 'running' : '')
                  }
                  key={n}
                  aria-label={
                    track +
                    ' step ' +
                    (n + 1) +
                    (r === 4 && on ? ' ' + value.map(noteName).join(' ') : '')
                  }
                  aria-pressed={on}
                  data-row={r}
                  data-step={n}
                  onPointerDown={(e) => down(e, r, n)}
                  onPointerMove={move}
                  onLostPointerCapture={(e) => {
                    if (drag.current?.id === e.pointerId) drag.current = null
                  }}
                  onClick={(e) => {
                    if (!e.detail) editCell(r, n)
                  }}
                >
                  {r === 4 && on && (
                    <span>
                      {noteName(value[0])}
                      {value.length > 1 ? '+' + (value.length - 1) : ''}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
export const codes = [
  'KeyA',
  'KeyW',
  'KeyS',
  'KeyE',
  'KeyD',
  'KeyF',
  'KeyT',
  'KeyG',
  'KeyY',
  'KeyH',
  'KeyU',
  'KeyJ',
  'KeyK',
  'KeyO',
  'KeyL',
  'KeyP',
  'Semicolon',
  'Quote',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
]
const labels = 'AWSEDFTGYHUJKOLP;’'
export function Keyboard({ oct, shift, held, press, lift, open, beat, p, mobile }) {
  const pointers = useRef(new Map())
  const base = (oct + 1) * 12
  function down(e, n) {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, n)
    press('t' + e.pointerId, n)
  }
  function slide(e) {
    const last = pointers.current.get(e.pointerId)
    if (last == null) return
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-note]')
    if (target && Number(target.dataset.note) !== last) {
      const note = Number(target.dataset.note)
      lift('t' + e.pointerId)
      pointers.current.set(e.pointerId, note)
      press('t' + e.pointerId, note)
    }
  }
  let white = 0
  return (
    <section className="lower">
      <div className="side">
        <div className="octave">
          <button
            className="key light"
            aria-label="Octave down"
            disabled={oct <= 1}
            onClick={() => shift(-1)}
          >
            <Minus />
          </button>
          <div>
            <b>Octave</b>
            <span>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <i className={'led ' + (i === oct ? 'lit' : '')} key={i} />
              ))}
            </span>
          </div>
          <button
            className="key light"
            aria-label="Octave up"
            disabled={oct >= 6}
            onClick={() => shift(1)}
          >
            <Plus />
          </button>
        </div>
        <div className="utilities">
          {[
            [FolderOpen, 'Load', 'library'],
            [Save, 'Save', 'save'],
            [Download, 'WAV', 'export'],
            [BookOpen, 'Guide', 'guide'],
          ].map(([Icon, label, name]) => (
            <button key={name} onClick={() => open(name)} className="key dark" aria-label={label}>
              <Icon />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="piano" aria-label="Piano">
        {Array.from({ length: mobile ? 13 : 25 }, (_, i) => {
          const n = base + i
          const black = noteName(n).includes('#')
          const pos = white
          if (!black) white++
          const on = held.includes(n) || (!p.mute[4] && p.rows[4][beat]?.includes(n))
          return (
            <button
              key={i}
              data-note={n}
              className={'pkey ' + (black ? 'sharp' : 'ivory') + (on ? ' pressed' : '')}
              aria-label={noteName(n)}
              style={black ? { left: (pos / (mobile ? 8 : 15)) * 100 + '%' } : undefined}
              onPointerDown={(e) => down(e, n)}
              onPointerMove={slide}
              onLostPointerCapture={(e) => {
                pointers.current.delete(e.pointerId)
                lift('t' + e.pointerId)
              }}
              onClick={(e) => {
                if (!e.detail) {
                  press('a11y', n)
                  setTimeout(() => lift('a11y'), 220)
                }
              }}
            >
              <span>{labels[i]}</span>
              {i % 12 === 0 && <b>{noteName(n)}</b>}
            </button>
          )
        })}
      </div>
    </section>
  )
}
