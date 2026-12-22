// An original 128 BPM loop. Schedule slightly ahead to keep the beat independent of painting.
export function setupSound(btn) {
  let audio, bus, timer, next, step, noise
  const tick = 60 / 128 / 4
  function hit(source, t, volume, length) {
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.linearRampToValueAtTime(volume, t + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.001, t + length)
    source.connect(gain).connect(bus)
    source.start(t)
    source.stop(t + length + 0.01)
  }
  function note(type, t, from, to, duration, volume) {
    const osc = audio.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + duration * 0.6)
    hit(osc, t, volume, duration)
  }
  function beat(i, t) {
    if (i % 4 === 0) note('sine', t, 152, 43, 0.32, 0.75)
    if (i % 2 === 0 || i % 16 === 15) {
      const snare = i % 8 === 4
      const src = audio.createBufferSource()
      src.buffer = noise
      src.playbackRate.value = snare ? 0.78 : 1.42
      hit(src, t, snare ? 0.17 : 0.058, snare ? 0.18 : 0.052)
      if (snare) note('triangle', t, 214, 175, 0.13, 0.23)
    }
    const bass = [55, 55, 65.41, 49][Math.floor(i / 16)]
    if ([2, 5, 6, 10, 14].includes(i % 16)) note('triangle', t, bass, bass, 0.21, 0.53)
    if ([3, 7, 9, 15].includes(i % 16))
      note('sawtooth', t, bass * (i % 16 === 9 ? 6 : 4), bass * 4, 0.12, 0.045)
  }
  function schedule() {
    if (next < audio.currentTime) next = audio.currentTime + 0.04
    while (next < audio.currentTime + 0.12) {
      beat(step, next)
      step = (step + 1) % 64
      next += tick
    }
  }
  async function toggle() {
    if (timer) {
      clearInterval(timer)
      timer = null
      bus.gain.setTargetAtTime(0, audio.currentTime, 0.03)
    } else {
      if (!audio) {
        audio = new AudioContext()
        bus = audio.createGain()
        bus.connect(audio.destination)
        noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.25), audio.sampleRate)
        const samples = noise.getChannelData(0)
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      }
      await audio.resume()
      bus.gain.setTargetAtTime(0.38, audio.currentTime, 0.025)
      next = audio.currentTime + 0.035
      step = 0
      schedule()
      timer = setInterval(schedule, 45)
    }
    btn.setAttribute('aria-pressed', !!timer)
    btn.querySelector('b').textContent = timer ? 'ON' : 'OFF'
    document.body.classList.toggle('playing', !!timer)
  }
  btn.onclick = async () => {
    btn.disabled = true
    try {
      await toggle()
    } catch {
      btn.querySelector('b').textContent = 'N/A'
    } finally {
      btn.disabled = false
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) toggle()
  })
}
