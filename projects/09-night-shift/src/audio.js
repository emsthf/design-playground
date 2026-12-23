// A quiet swing loop, two filtered bands of rain, and short synthesised foley.
export function soundtrack() {
  let ac,
    bus,
    rain,
    buffer,
    interval,
    enabled = false,
    beat = 0,
    next = 0
  const hz = (n) => 440 * 2 ** ((n - 69) / 12)
  function tone(n, at, dur, vol, type = 'sine', slide = 0) {
    const osc = ac.createOscillator(),
      env = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(hz(n), at)
    if (slide) osc.frequency.exponentialRampToValueAtTime(hz(n + slide), at + dur)
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(vol, at + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    osc.connect(env).connect(bus)
    osc.start(at)
    osc.stop(at + dur + 0.01)
  }
  function noise(f, at, vol, dur) {
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      g = ac.createGain()
    src.buffer = buffer
    src.loop = !dur
    filter.type = 'bandpass'
    filter.frequency.value = f
    filter.Q.value = 0.55
    src
      .connect(filter)
      .connect(g)
      .connect(dur ? bus : rain)
    g.gain.setValueAtTime(vol, at)
    if (dur) g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    src.start(at)
    if (dur) src.stop(at + dur + 0.02)
  }
  const chords = [
    [41, 57, 60, 64, 67],
    [40, 55, 59, 62, 67],
    [38, 53, 57, 60, 64],
    [43, 53, 57, 59, 64],
    [36, 52, 55, 59, 62],
    [45, 55, 60, 64, 67],
    [38, 53, 57, 60, 64],
    [43, 53, 57, 59, 62],
  ]
  const tune = [76, 79, 81, 84, 83, 79, 76, 74, 72, 76, 77, 81, 79, 76, 74, 71]
  function schedule() {
    if (!enabled || document.hidden) return
    next = Math.max(next, ac.currentTime + 0.01)
    while (next < ac.currentTime + 0.17) {
      const bar = Math.floor(beat / 8) % 8,
        tick = beat % 8,
        at = next + (beat % 2 ? 0.052 : 0)
      const chord = chords[bar]
      if (tick === 0 || tick === 5) {
        chord.forEach((n, i) =>
          tone(n, at + i * 0.023, tick ? 1.35 : 2.5, i ? 0.048 : 0.14, i ? 'sine' : 'triangle'),
        )
      }
      if (tick === 2 || (tick === 7 && bar % 2 === 0))
        tone(tune[bar * 2 + (tick === 7 ? 1 : 0)], at, 1.6, 0.033, 'triangle')
      if (tick === 0 || tick === 4) tone(44, at, 0.29, 0.128, 'sine', -22)
      if (tick === 2 || tick === 6) noise(1000, at, 0.056, 0.22)
      if (tick % 2) noise(6700, at, 0.014, 0.083)
      beat++
      next += 60 / 76 / 2
    }
  }
  function toggle() {
    if (!ac) {
      ac = new AudioContext()
      bus = ac.createGain()
      bus.gain.value = 0
      bus.connect(ac.destination)
      buffer = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      rain = ac.createGain()
      rain.connect(bus)
      noise(560, ac.currentTime, 0.068)
      noise(4000, ac.currentTime, 0.024)
    }
    enabled = !enabled
    clearInterval(interval)
    if (enabled) {
      ac.resume()
      next = ac.currentTime + 0.04
      interval = setInterval(schedule, 80)
    }
    bus.gain.setTargetAtTime(enabled ? 0.69 : 0, ac.currentTime, 0.04)
    return enabled
  }
  function fx(name) {
    if (!enabled) return
    const t = ac.currentTime
    if (name === 'scan') tone(95, t, 0.125, 0.12, 'sine')
    else if (name === 'bell') [83, 79].forEach((n, i) => tone(n, t + i * 0.22, 1.3, 0.14))
    else if (name === 'coins')
      [72, 76, 79, 84].forEach((n, i) => tone(n, t + i * 0.072, 0.3, 0.13, 'triangle'))
    else if (name === 'bad') tone(48, t, 0.32, 0.09, 'triangle', -5)
    else if (name === 'restock') {
      noise(860, t, 0.18, 0.36)
      tone(58, t + 0.09, 0.2, 0.12, 'triangle', 7)
    } else if (name === 'cat') {
      tone(73, t, 0.18, 0.08, 'triangle', 6)
      tone(79, t + 0.15, 0.33, 0.07, 'triangle', -11)
    } else tone(76, t, 0.095, 0.055, 'triangle', 5)
  }
  document.addEventListener('visibilitychange', () => {
    if (ac && enabled) document.hidden ? ac.suspend() : ac.resume()
  })
  return {
    toggle,
    fx,
    unlock() {
      if (enabled && ac?.state === 'suspended') ac.resume()
    },
    weather(v) {
      if (rain) rain.gain.setTargetAtTime(v, ac.currentTime, 0.5)
    },
  }
}
