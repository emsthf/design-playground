// Small bell piano, filtered wind, paper rustle and rain synthesized locally.
let ctx,
  main,
  air,
  weatherGain,
  echo,
  loop,
  nextBar,
  bar = 0
const tune = [
  [62, 69, 74, 76, 78, null, 76, 74],
  [61, 69, 73, null, 76, 73, 69, null],
  [59, 66, 69, 73, 74, null, 71, 69],
  [55, 62, 67, 69, 71, null, null, null],
  [54, 61, 66, 69, 73, 78, 76, null],
  [55, 62, 67, null, 74, 76, 78, 74],
  [57, 64, 69, 71, 73, null, 76, 71],
  [50, 57, 62, 66, 69, null, null, null],
]
function gain(dest, v) {
  const n = ctx.createGain()
  n.gain.value = v
  n.connect(dest)
  return n
}
function noise(dest, hz, type, q) {
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = hz
  f.Q.value = q
  f.connect(dest)
  const src = ctx.createBufferSource(),
    b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
    a = b.getChannelData(0)
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  src.buffer = b
  src.loop = true
  src.connect(f)
  src.start()
  return f
}
function start() {
  ctx = new AudioContext()
  main = gain(ctx.destination, 0)
  const delay = ctx.createDelay()
  delay.delayTime.value = 0.48
  delay.connect(main)
  echo = gain(delay, 0.21)
  delay.connect(echo)
  air = gain(main, 0.075)
  noise(air, 450, 'lowpass', 0.35)
  weatherGain = gain(main, 0)
  noise(weatherGain, 1950, 'bandpass', 0.33)
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.087
  lfo.connect(gain(air.gain, 0.034))
  lfo.start()
  const paper = gain(main, 0)
  noise(paper, 4300, 'bandpass', 0.88)
  rustle = paper.gain
}
let rustle,
  enabled = false
function note(n, time, level, length = 2.6) {
  if (!enabled) return
  const pan = ctx.createStereoPanner()
  pan.pan.value = Math.sin(n) * 0.32
  pan.connect(main)
  pan.connect(echo)
  const f = 440 * 2 ** ((n - 69) / 12)
  for (const [pitch, amp, tail] of [
    [1, 1, 1],
    [2.002, 0.24, 0.51],
    [3.01, 0.095, 0.21],
    [4.15, 0.05, 0.12],
  ]) {
    const osc = ctx.createOscillator(),
      env = gain(pan, 0)
    osc.frequency.value = f * pitch
    osc.connect(env)
    env.gain.setValueAtTime(0, time)
    env.gain.linearRampToValueAtTime(amp * level, time + 0.022)
    env.gain.exponentialRampToValueAtTime(0.00001, time + length * tail)
    osc.start(time)
    osc.stop(time + length * tail + 0.1)
  }
}
function schedule() {
  if (!enabled || ctx.currentTime + 0.22 < nextBar) return
  const t = Math.max(ctx.currentTime + 0.01, nextBar)
  const notes = tune[bar++ % tune.length]
  note(notes[0] - 12, t, 0.045, 5.6)
  notes.forEach((n, i) => {
    if (n) note(n, t + i * 0.49 + (i % 2 ? 0.025 : 0), i < 4 ? 0.048 : 0.058, i === 0 ? 4.7 : 2.7)
  })
  nextBar = t + 3.92
}
export function setRain(w) {
  if (weatherGain) weatherGain.gain.setTargetAtTime(w === 1 ? 0.075 : 0, ctx.currentTime, 0.25)
}
export async function music(on, w) {
  if (on && !ctx) start()
  if (!ctx) return
  enabled = on
  clearInterval(loop)
  main.gain.setTargetAtTime(on ? 0.84 : 0, ctx.currentTime, 0.07)
  if (on) {
    await ctx.resume()
    if (!enabled) return
    setRain(w)
    nextBar = ctx.currentTime + 0.02
    schedule()
    loop = setInterval(schedule, 90)
  }
}
export function sound(event = 'star') {
  if (!enabled) return
  const t = ctx.currentTime
  if (event === 'paper') {
    rustle.cancelScheduledValues(t)
    rustle.setValueAtTime(0, t)
    for (const d of [0, 0.12]) {
      rustle.linearRampToValueAtTime(0.074, t + d + 0.04)
      rustle.exponentialRampToValueAtTime(0.0001, t + d + 0.12)
    }
    return
  }
  const notes = {
    star: [86, 93],
    door: [78, 81, 86],
    tap: [81],
    seal: [62, 69],
    sent: [74, 78, 81, 86, 90],
    water: [88, 85, 81],
    fox: [76, 81],
  }[event]
  notes.forEach((n, i) => note(n, t + i * 0.115, 0.078, 1.38))
}
