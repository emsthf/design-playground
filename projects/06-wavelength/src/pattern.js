export const tracks = ['Kick', 'Snare', 'Hi-hat', 'Clap', 'Synth']
export const waves = ['sine', 'triangle', 'sawtooth', 'square']
export const defaults = {
  bpm: 112,
  swing: 14,
  cutoff: 54,
  resonance: 22,
  decay: 38,
  delay: 21,
  reverb: 18,
  drums: 82,
  synth: 69,
  wave: 'sawtooth',
}
const pitches = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export const noteName = (n) => pitches[n % 12] + (Math.floor(n / 12) - 1)
export const frequency = (n) => 440 * 2 ** ((n - 69) / 12)
export const cutoffHz = (value) => Math.round(110 * 145 ** (value / 100))
export const decayTime = (value) => 0.075 + 1.65 * (value / 100) ** 2
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max))
export const stepSeconds = (p, n) => (15 / p.bpm) * (1 + ((n % 2 ? -1 : 1) * p.swing) / 300)
export const emptySteps = () => tracks.map((_, i) => Array(16).fill(i === 4 ? null : false))
export function pattern(name, knobs, beats, notes) {
  const rows = emptySteps()
  beats.forEach((row, i) => row.forEach((step) => (rows[i][step - 1] = true)))
  for (const [step, ...chord] of notes) rows[4][step - 1] = chord
  return { ...defaults, ...knobs, name, rows, mute: tracks.map(() => false) }
}
export const presets = [
  pattern(
    'Night Drive',
    {},
    [
      [1, 5, 8, 9, 13],
      [5, 13],
      [1, 3, 4, 7, 9, 11, 12, 15],
      [5, 12, 13],
    ],
    [
      [1, 45],
      [4, 52],
      [7, 57],
      [9, 41],
      [11, 53],
      [14, 48],
      [16, 43],
    ],
  ),
  pattern(
    'Velvet Keys',
    { wave: 'triangle', cutoff: 70, bpm: 88, swing: 54, decay: 60, reverb: 36, delay: 12 },
    [[1, 7, 9, 12], [5, 13], [1, 3, 5, 7, 8, 9, 11, 13, 15], [16]],
    [
      [1, 50, 53, 57],
      [7, 57, 60, 64],
      [10, 48, 52, 55],
      [15, 52, 55, 59],
    ],
  ),
  pattern(
    'Acid Test',
    { wave: 'square', cutoff: 33, resonance: 68, decay: 22, delay: 31, bpm: 132, swing: 0 },
    [
      [1, 5, 9, 13],
      [5, 13, 16],
      [3, 7, 11, 14, 15],
      [4, 11],
    ],
    [
      [1, 36],
      [3, 48],
      [4, 36],
      [6, 39],
      [7, 43],
      [9, 36],
      [10, 48],
      [11, 36],
      [13, 46],
      [15, 43],
      [16, 39],
    ],
  ),
  pattern(
    'Blue Orbit',
    { wave: 'sine', bpm: 100, reverb: 60, delay: 53, decay: 54, swing: 24 },
    [[1, 9, 11], [5, 13], [3, 4, 7, 11, 14, 15], [13]],
    [
      [1, 50],
      [3, 57],
      [6, 62],
      [8, 64],
      [10, 65],
      [13, 60],
      [15, 57],
    ],
  ),
  pattern(
    'Break Room',
    { wave: 'sawtooth', cutoff: 39, bpm: 154, decay: 34, swing: 18, reverb: 12 },
    [
      [1, 4, 7, 11, 15],
      [5, 8, 10, 13, 16],
      [1, 3, 4, 6, 7, 9, 11, 12, 13, 15],
      [5, 13],
    ],
    [
      [1, 40],
      [7, 40],
      [9, 43],
      [11, 38],
      [15, 45],
    ],
  ),
]
export const blank = () => pattern('Untitled', {}, [], [])
export function edit(p, row, index, note, add = false) {
  const rows = p.rows.slice()
  rows[row] = rows[row].slice()
  const old = rows[row][index]
  if (row === 4)
    rows[row][index] = add ? [...new Set([...(old || []), note])].slice(-6) : old ? null : [note]
  else rows[row][index] = add || !old
  return { ...p, rows }
}
export function randomize(p) {
  const rows = emptySteps()
  const odds = [
    [0.95, 0.08, 0.2, 0.22],
    [0.1, 0.06, 0.04, 0.08],
    [0.78, 0.22, 0.8, 0.3],
    [0.04, 0.05, 0.12, 0.08],
  ]
  for (let n = 0; n < 16; n++) {
    odds.forEach((set, i) => (rows[i][n] = Math.random() < set[n % 4]))
    if (Math.random() < (n % 2 ? 0.2 : 0.62))
      rows[4][n] = [[45, 48, 50, 52, 55, 57, 60][Math.floor(Math.random() * 7)]]
  }
  rows[0][0] = rows[1][4] = rows[1][12] = true
  rows[4][0] = [45]
  return { ...p, rows }
}
export function valid(p) {
  return (
    p &&
    typeof p.name === 'string' &&
    waves.includes(p.wave) &&
    Object.keys(defaults).every(
      (k) =>
        k === 'wave' ||
        (Number.isInteger(p[k]) && p[k] >= (k === 'bpm' ? 55 : 0) && p[k] <= (k === 'bpm' ? 190 : 100)),
    ) &&
    Array.isArray(p.mute) &&
    p.mute.length === 5 &&
    p.mute.every((v) => typeof v === 'boolean') &&
    Array.isArray(p.rows) &&
    p.rows.length === 5 &&
    p.rows.every(
      (row, i) =>
        Array.isArray(row) &&
        row.length === 16 &&
        row.every((v) =>
          i === 4
            ? v === null ||
              (Array.isArray(v) &&
                v.length >= 1 &&
                v.length <= 6 &&
                v.every((n) => Number.isInteger(n) && n >= 12 && n <= 108))
            : typeof v === 'boolean',
        ),
    )
  )
}
