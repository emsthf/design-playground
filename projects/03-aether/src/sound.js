// A slow beating chord. Nothing starts until an explicit user gesture.
let context, master
export async function sound(on) {
  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)
    ;[73.42, 73.55, 110, 146.83, 220.1, 293.66, 440.1].forEach((hz, i) => {
      const osc = context.createOscillator(),
        volume = context.createGain()
      osc.frequency.value = hz
      volume.gain.value = 0.12 / (1 + i * 0.48)
      osc.connect(volume).connect(master)
      osc.start()
      const pulse = context.createOscillator(),
        modulation = context.createGain()
      pulse.frequency.value = 0.024 + i * 0.008
      modulation.gain.value = volume.gain.value * 0.69
      pulse.connect(modulation).connect(volume.gain)
      pulse.start()
    })
  }
  await context.resume()
  master.gain.setTargetAtTime(on ? 0.42 : 0, context.currentTime, on ? 0.65 : 0.08)
}
