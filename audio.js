let ctx,
  timer,
  index = 0
let options
function tone(f, d = 0.25, delay = 0, end = f, type = 'sine', v = 0.08) {
  if (!ctx) return
  const now = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(f, now)
  osc.frequency.exponentialRampToValueAtTime(end, now + d * 0.8)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(v, now + 0.017)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + d)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + d + 0.1)
}
export function audio(opt) {
  options = opt
  if (!window.AudioContext || opt.mute) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  if (timer) return
  const notes = [
    392, 494, 587, 0, 659, 587, 494, 0, 440, 523, 659, 0, 784, 659, 523, 0, 392, 494, 587, 784, 880, 0, 784,
    0, 659, 523, 440, 392, 0, 0, 0, 0,
  ]
  timer = setInterval(() => {
    if (options.mute || !options.music || document.hidden) return
    const note = notes[index % notes.length],
      low = [196, 220, 196, 174.61][Math.floor(index / 8) % 4]
    if (index % 4 === 0) tone(low, 1.4, 0, low, 'sine', 0.055)
    if (note) tone(note, 0.85, 0, note, 'sine', 0.028)
    index++
  }, 355)
}
export function sound(k) {
  if (!options || options.mute || document.hidden) return
  if (k === 'chirp') {
    tone(580, 0.19, 0.16, 925)
    tone(861, 0.28, 0.29, 1210)
  } else if (['lily0', 'lily1', 'lily2'].includes(k)) {
    const hz = [392, 523.25, 659.25][+k.at(-1)]
    tone(hz, 0.54, 0, hz, 'sine', 0.17)
    tone(hz * 2, 0.24, 0, hz * 2, 'sine', 0.044)
  } else if (k === 'croak') {
    tone(420, 0.24, 0, 124, 'triangle', 0.17)
    tone(300, 0.32, 0.11, 112, 'triangle', 0.13)
  } else if (k === 'loot') {
    ;[523, 659, 784, 1046].forEach((n, j) => tone(n, 0.32, j * 0.075))
  } else if (k === 'mine') tone(435, 0.14, 0, 159, 'triangle')
  else if (k === 'hop') tone(224, 0.19, 0, 740)
  else if (k === 'cast') tone(730, 0.14, 0, 358)
  else if (k === 'hurt') tone(174, 0.23, 0, 98, 'triangle')
  else if (typeof k === 'number') {
    tone(k, 0.1, 0, k * 1.1, 'triangle')
    tone(k * 1.16, 0.14, 0.08, k * 0.93, 'triangle')
  } else tone(531, 0.11)
}
