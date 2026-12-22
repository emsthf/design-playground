import { frequency, cutoffHz, decayTime, stepSeconds, clamp } from './pattern.js'

// The realtime and offline paths use exactly the same voices and effects.
export class Rack {
  constructor(ctx, p, volume) {
    const c = (this.ctx = ctx)
    function gain(to, v = 1) {
      const g = c.createGain()
      g.gain.value = v
      g.connect(to)
      return g
    }
    this.gain = gain
    this.master = gain(c.destination, volume / 100)
    const compressor = (this.mix = c.createDynamicsCompressor())
    compressor.threshold.value = -14
    compressor.ratio.value = 5
    compressor.attack.value = 0.003
    compressor.release.value = 0.13
    compressor.knee.value = 9
    compressor.connect(this.master)
    this.drums = gain(compressor)
    this.synth = gain(compressor)
    const filter = (this.filter = c.createBiquadFilter())
    filter.type = 'lowpass'
    filter.connect(this.synth)
    const echo = c.createDelay()
    this.echo = echo
    this.send = gain(echo, 0)
    this.synth.connect(this.send)
    const pan = c.createStereoPanner()
    pan.pan.value = 0.28
    echo.connect(pan)
    pan.connect(compressor)
    echo.connect(gain(echo, 0.32))
    const convolver = c.createConvolver()
    const noise = (seconds, channels, fade) => {
      let seed = 167
      const buf = c.createBuffer(channels, Math.floor(seconds * c.sampleRate), c.sampleRate)
      for (let ch = 0; ch < channels; ch++) {
        const a = buf.getChannelData(ch)
        for (let n = 0; n < a.length; n++) {
          seed = (seed * 16807) % 2147483647
          a[n] = (seed / 1073741824 - 1) * (1 - n / a.length) ** fade
        }
      }
      return buf
    }
    this.noise = noise(0.55, 1, 0)
    convolver.buffer = noise(1.75, 2, 3)
    this.space = gain(convolver)
    this.synth.connect(this.space)
    convolver.connect(compressor)
    this.update(p, volume, true)
  }
  update(p, volume, init = false) {
    const set = (param, v) => {
      if (init) param.value = v
      else if (Math.abs(param.value - v) > 0.00001)
        param.setTargetAtTime(v, this.ctx.currentTime, 0.012)
    }
    set(this.filter.frequency, cutoffHz(p.cutoff))
    set(this.filter.Q, p.resonance * 0.14)
    set(this.master.gain, volume / 100)
    set(this.drums.gain, p.drums / 100)
    set(this.synth.gain, p.synth / 100)
    set(this.echo.delayTime, 45 / p.bpm)
    set(this.send.gain, p.delay * 0.007)
    set(this.space.gain, p.reverb * 0.012)
  }
  drum(row, t, accent = 1) {
    const c = this.ctx
    const out = this.gain(this.drums, accent)
    const tone = (hz, end, amp, seconds, type = 'sine') => {
      const osc = c.createOscillator()
      osc.type = type
      osc.frequency.setValueAtTime(hz, t)
      osc.frequency.exponentialRampToValueAtTime(end, t + seconds * 0.24)
      const g = this.gain(out, 0)
      osc.connect(g)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(amp, t + 0.002)
      g.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
      osc.start(t)
      osc.stop(t + seconds + 0.01)
    }
    const hiss = (freq, q, amp, seconds, { offset = 0, type = 'bandpass' } = {}) => {
      const start = t + offset
      const n = c.createBufferSource()
      n.buffer = this.noise
      const f = c.createBiquadFilter()
      f.type = type
      f.frequency.value = freq
      f.Q.value = q
      n.connect(f)
      const g = this.gain(out, 0)
      f.connect(g)
      g.gain.setValueAtTime(amp, start)
      g.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
      n.start(start, offset)
      n.stop(start + seconds)
    }
    if (row === 0) {
      tone(165, 49, 1.18, 0.47)
      tone(360, 85, 0.25, 0.042, 'triangle')
      hiss(3900, 1, 0.24, 0.026)
    }
    if (row === 1) {
      tone(235, 153, 0.46, 0.18, 'triangle')
      tone(365, 285, 0.17, 0.13)
      hiss(2100, 0.55, 0.88, 0.24)
      hiss(7000, 0.6, 0.35, 0.16, { type: 'highpass' })
    }
    if (row === 2) {
      hiss(7900, 0.8, 0.39, 0.092, { type: 'highpass' })
      hiss(11050, 3, 0.2, 0.055)
    }
    if (row === 3) {
      for (const d of [0, 0.012, 0.025, 0.039])
        hiss(1260, 0.82, 0.64, d > 0.03 ? 0.32 : 0.035, { offset: d })
      hiss(2900, 1, 0.48, 0.36, { offset: 0.033 })
    }
    return (time) => out.gain.setTargetAtTime(0, time, 0.003)
  }
  note(midi, t, p, gate = null, vel = 1) {
    const c = this.ctx
    const env = this.gain(this.filter, 0)
    const v = 0.23 * vel * (p.wave === 'sine' || p.wave === 'triangle' ? 1.6 : 1)
    const sources = [
      [0, 1, 1],
      [7, 0.42, 1],
      [0, 0.34, 0.5],
    ].map(([detune, amp, mult]) => {
      const osc = c.createOscillator()
      osc.type = mult === 0.5 ? 'sine' : p.wave
      osc.frequency.value = frequency(midi) * mult
      osc.detune.value = detune
      osc.connect(this.gain(env, amp))
      osc.start(t)
      return osc
    })
    const a = env.gain
    a.setValueAtTime(0, t)
    a.linearRampToValueAtTime(v, t + 0.007)
    a.setTargetAtTime(v * 0.58, t + 0.009, 0.072)
    function release(at, decay = decayTime(p.decay)) {
      const end = Math.max(t + 0.009, at)
      a.cancelScheduledValues(end)
      a.setTargetAtTime(0, end, decay * 0.21)
      sources.forEach((osc) => osc.stop(end + decay * 1.5 + 0.02))
    }
    const stop = (at) => {
      if (at <= t) {
        a.cancelScheduledValues(t)
        a.setValueAtTime(0, t)
        sources.forEach((o) => o.stop(t + 0.01))
      } else release(at, 0.03)
    }
    if (gate !== null) {
      release(t + gate)
      return stop
    }
    return (at) => release(at)
  }
  step(p, n, t) {
    const stops = []
    p.rows.forEach((row, i) => {
      if (p.mute[i] || !row[n]) return
      if (i < 4) stops.push(this.drum(i, t, n % 4 === 0 ? 1 : n % 2 ? 0.75 : 0.93))
      else
        for (const note of row[n])
          stops.push(this.note(note, t, p, stepSeconds(p, n) * 0.68, 1 / Math.sqrt(row[n].length)))
    })
    return stops
  }
}

export class Engine {
  constructor(read, onError) {
    this.read = read
    this.fail = onError
    this.voices = new Map()
    this.queue = []
    this.last = -1
    this.live = []
    this.recent = 0
  }
  ensure() {
    try {
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext({ latencyHint: 'interactive' }))
        const { patch, volume } = this.read()
        this.rack = new Rack(c, patch, volume)
        const splitter = c.createChannelSplitter(2)
        this.rack.master.connect(splitter)
        this.scopes = [0, 1].map((k) => {
          const a = c.createAnalyser()
          a.fftSize = 2048
          a.smoothingTimeConstant = 0.68
          splitter.connect(a, k)
          return a
        })
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(this.fail)
      return true
    } catch {
      this.fail()
      return false
    }
  }
  update() {
    const { patch, volume } = this.read()
    this.rack?.update(patch, volume)
  }
  down(id, row, note) {
    if (!this.ensure()) return
    const t = this.ctx.currentTime
    this.up(id)
    if (row === 4) this.voices.set(id, this.rack.note(note, t, this.read().patch))
    else this.rack.drum(row, t)
    this.recent = t + 0.52
  }
  up(id) {
    if (this.voices.has(id)) {
      this.voices.get(id)(this.ctx.currentTime)
      this.voices.delete(id)
      this.recent = this.ctx.currentTime + Math.max(0.55, decayTime(this.read().patch.decay))
    }
  }
  release() {
    for (const id of this.voices.keys()) this.up(id)
  }
  play(index = 0) {
    if (this.timer || !this.ensure()) return false
    this.next = this.ctx.currentTime + 0.025
    this.index = index
    this.last = -1
    this.queue = []
    const schedule = () => {
      const now = this.ctx.currentTime
      const { patch: p } = this.read()
      this.live = this.live.filter((e) => now - e.time < 3)
      // Drop missed beats instead of playing a burst after tab suspension.
      if (this.next < now - 0.15) this.next = now + 0.01
      while (this.next < now + 0.065) {
        const time = this.next,
          n = this.index
        this.live.push({ time, stops: this.rack.step(p, n, time) })
        this.queue.push({ time, n })
        this.index = (n + 1) % 16
        this.next += stepSeconds(p, n)
      }
      if (this.queue.length > 32) this.queue.splice(0, this.queue.length - 16)
    }
    schedule()
    this.timer = setInterval(schedule, 18)
    return true
  }
  audibleTime() {
    return this.ctx.currentTime - (this.ctx.outputLatency || 0)
  }
  display() {
    if (!this.timer) return -1
    const now = this.audibleTime()
    while (this.queue.length && this.queue[0].time <= now) {
      const head = this.queue.shift()
      this.last = head.n
      this.lastTime = head.time
    }
    return this.last
  }
  nearest() {
    const now = this.audibleTime()
    const next = this.queue.find((e) => e.time > now) || { n: this.index, time: this.next }
    const prev = this.queue.filter((e) => e.time <= now).pop() || { n: this.last, time: this.lastTime }
    return prev.n < 0 || next.time - now < now - prev.time ? next.n : prev.n
  }
  stop() {
    clearInterval(this.timer)
    this.timer = null
    for (const e of this.live) for (const stop of e.stops) stop(this.ctx.currentTime)
    this.queue = []
    this.live = []
    this.last = -1
    this.release()
  }
}
export function encodeWav(buffer, offset, length) {
  const bytes = new DataView(new ArrayBuffer(44 + length * 4))
  const text = (at, s) => Array.from(s, (ch, i) => bytes.setUint8(at + i, ch.charCodeAt(0)))
  const int = (at, x) => bytes.setUint32(at, x, true)
  const word = (at, x) => bytes.setUint16(at, x, true)
  text(0, 'RIFF')
  int(4, 36 + length * 4)
  text(8, 'WAVEfmt ')
  int(16, 16)
  word(20, 1)
  word(22, 2)
  int(24, buffer.sampleRate)
  int(28, buffer.sampleRate * 4)
  word(32, 4)
  word(34, 16)
  text(36, 'data')
  int(40, length * 4)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    for (let n = 0; n < length; n++)
      bytes.setInt16(44 + n * 4 + ch * 2, Math.round(clamp(data[n + offset], -1, 1) * 32767), true)
  }
  return new Blob([bytes], { type: 'audio/wav' })
}
export async function render(p, volume, bars) {
  const sr = 44100,
    bar = 240 / p.bpm
  const start = Math.round(2 * bar * sr),
    frames = Math.round(bar * bars * sr)
  const c = new OfflineAudioContext(2, start + frames, sr)
  const rack = new Rack(c, p, volume)
  // Two preparatory bars let delay, reverb and compression settle for looping.
  let t = 0
  for (let i = 0; i < (bars + 2) * 16; i++) {
    rack.step(p, i % 16, t)
    t += stepSeconds(p, i % 16)
  }
  return encodeWav(await c.startRendering(), start, frames)
}
