// All sounds are synthesized in the browser from short pressure pulses,
// filtered noise and damped inharmonic material resonances.
const rate = 24000
const tau = Math.PI * 2
const { sin, exp, min, max, abs, pow, random } = Math
const pick = (a, b) => a + (b - a) * random()

// Seconds, minimum inter-onset gap, relative gain, pitch scatter
const events = {
  down: [0.29, 0.08, 0.32, 0.055],
  swing: [0.21, 0.08, 0.52, 0.09],
  impact: [0.71, 0.07, 1, 0.055],
  chip: [0.21, 0.052, 0.22, 0.26],
  clack: [0.34, 0.064, 0.37, 0.24],
  pop: [0.59, 0.106, 0.8, 0.11],
  reply: [0.25, 0.12, 0.53, 0.04],
  smack: [0.72, 0.08, 0.93, 0.07],
  rewind: [0.815, 0.25, 0.63, 0],
  back: [0.3, 0.115, 0.49, 0.015],
  tap: [0.12, 0.045, 0.27, 0.12],
  win: [0.97, 0.4, 0.62, 0.02],
}

function synth(key, variant) {
  const signal = new Float32Array(Math.ceil(events[key][0] * rate))
  // A moving impulse with most of the bending occurring at the instant
  // of contact. The modal frequencies are deliberately non-harmonic.
  function mode(at, duration, hz, amount, bend = 0.0, ring = 6) {
    const k = Math.round(at * rate),
      len = min(Math.ceil(duration * rate), signal.length - k)
    let a = 0,
      env = amount,
      sweep = bend
    const lose = exp(-ring / (duration * rate)),
      relax = exp(-10 / (duration * rate))
    for (let i = 0; i < len; i++) {
      a += (tau * hz * (1 + sweep)) / rate
      signal[k + i] += sin(a) * env * min(1, i / 9)
      env *= lose
      sweep *= relax
    }
  }
  // Two one-pole filters isolate air rush, splinter, felt or bass.
  function noise(at, duration, low, high, amount, attack = 0.03, decay = 3.5) {
    let slow = 0,
      fast = 0
    const gl = 1 - exp((-tau * low) / rate),
      gh = 1 - exp((-tau * high) / rate)
    const k = Math.round(at * rate),
      len = min(Math.ceil(duration * rate), signal.length - k)
    for (let i = 0; i < len; i++) {
      const x = random() * 2 - 1,
        u = i / (duration * rate)
      slow += (x - slow) * gl
      fast += (x - fast) * gh
      const env = u < attack ? u / attack : pow((1 - u) / (1 - attack), decay)
      signal[k + i] += (fast - slow) * amount * env
    }
  }
  function knock(at, size, gain) {
    noise(at, 0.025, 550, 5400, gain * 0.65)
    mode(at, 0.119, 293 * size, 0.52 * gain, 0.09)
    mode(at + 0.0006, 0.078, 756 * size, 0.27 * gain, 0.026)
    mode(at, 0.048, 1364 * size, 0.16 * gain)
    mode(at + 0.001, 0.053, 1903 * size, 0.068 * gain)
  }
  function crack(at, count, spread, gain) {
    for (let j = 0; j < count; j++) {
      const u = (j + random()) / count,
        t = at + spread * u * u
      const strength = (1 - 0.56 * u) * pick(0.53, 1) * gain
      noise(t, pick(0.005, 0.027), 610, 4700, strength, 0.031, 2.7)
      mode(t, 0.038, pick(620, 1740), 0.23 * strength, 0.13)
    }
  }
  function thump(at, weight) {
    noise(at, 0.29, 50, 430, 1.35 * weight)
    mode(at, 0.36, 65, 0.67 * weight, 2.1)
    mode(at + 0.004, 0.48, 91, 0.31 * weight, 0.35)
    mode(at, 0.15, 158, 0.32 * weight, 0.74)
  }
  switch (key) {
    case 'down':
      knock(0, 1.24, 0.36)
      noise(0.014, 0.224, 125, 884, 0.53, 0.45, 2)
      for (let i = 0; i < 4; i++) mode(0.027 + i * 0.039, 0.096, 311 + i * 44, 0.092, 1.05)
      break
    case 'tap':
      knock(0, 1.92, 0.54)
      mode(0.001, 0.1, 448, 0.28, 0.58)
      break
    case 'swing':
      noise(0, 0.18, 110, 1310, 1.74, 0.48, 1.8)
      noise(0.022, 0.135, 970, 3600, 0.39, 0.55, 2)
      mode(0.01, 0.2, 86, 0.14, 4)
      break
    case 'impact':
      if (variant === 1) {
        thump(0.006, 0.87)
        for (let t of [0, 0.052, 0.113]) {
          knock(t, pick(0.7, 1.16), 1.05)
          crack(t, 6, 0.08, 0.94)
        }
      } else if (variant === 2) {
        thump(0.002, 0.96)
        knock(0, 0.92, 0.9)
        crack(0.025, 9, 0.17, 0.78)
        for (let j = 0; j < 3; j++) noise(0.012 + j * 0.129, 0.38, 84, 980, 0.86, 0.34, 2)
        noise(0.057, 0.59, 1230, 3020, 0.33, 0.27, 2.5)
      } else {
        thump(0.004, 1.24)
        knock(0, 0.73, 1.1)
        crack(0.001, 19, 0.19, 1.32)
        knock(0.07, 0.57, 0.42)
        noise(0.035, 0.42, 140, 1730, 0.64, 0.24)
      }
      break
    case 'clack':
      if (variant === 1) {
        knock(0, 0.78, 0.48)
        mode(0, 0.32, 854, 0.35, 0.006)
        mode(0.001, 0.239, 1651, 0.19)
        mode(0, 0.17, 2030, 0.11)
        noise(0.003, 0.07, 471, 4800, 0.4)
      } else if (variant === 2) {
        mode(0, 0.302, 1194, 0.29, 0.001)
        mode(0, 0.174, 2427, 0.13)
        noise(0, 0.034, 1200, 6000, 0.65)
        mode(0.056, 0.165, 1741, 0.11)
        crack(0.019, 5, 0.09, 0.26)
      } else {
        knock(0, 0.89, 0.83)
        knock(0.046, 1.17, 0.37)
        noise(0.019, 0.194, 111, 644, 0.34, 0.18)
      }
      break
    case 'chip':
      crack(0, 6, 0.084, 0.85)
      knock(0.012, 1.62, 0.26)
      noise(0.021, 0.122, 720, 2600, 0.42)
      break
    case 'pop':
      noise(0, 0.147, 320, 4100, 1.34)
      mode(0, 0.22, 112, 0.86, 3.46)
      noise(0.008, 0.34, 39, 620, 1.7, 0.06)
      crack(0.012, 14, 0.31, 0.94)
      break
    case 'reply':
      noise(0, 0.208, 56, 1600, 1.43, 0.86, 2)
      noise(0.017, 0.201, 820, 3120, 0.37, 0.8, 2)
      crack(0, 11, 0.161, 0.24)
      mode(0, 0.244, 490, 0.16, 1.24, 3)
      break
    case 'smack':
      thump(0.003, 1.05)
      knock(0.001, 0.62, 1.38)
      crack(0.018, 23, 0.295, 1.19)
      noise(0.037, 0.344, 132, 822, 1.14, 0.13)
      mode(0.01, 0.42, 732, 0.12, 0.01)
      break
    case 'rewind':
      // Reversing many short bodies produces a vacuum effect. The reel
      // accelerates and brakes without a looping tone.
      for (let i = 0; i < 19; i++) {
        const u = i / 19
        knock(0.024 + 0.65 * pow(u, 1.7), pick(0.65, 1.41), pick(0.07, 0.22))
      }
      noise(0, 0.78, 92, 1220, 0.85, 0.29, 1.4)
      noise(0, 0.72, 1200, 3500, 0.31, 0.27, 1.7)
      mode(0.017, 0.738, 84, 0.259, 5.74, 3.8)
      signal.reverse()
      break
    case 'back':
      knock(0.006, 0.68, 1.1)
      knock(0.052, 1.27, 0.58)
      mode(0.003, 0.251, 113, 0.5, 1.81)
      noise(0.003, 0.18, 90, 810, 0.65)
      break
    case 'win':
      // A spring latch followed by a confetti shower.
      mode(0.003, 0.28, 149, 0.52, 1.7)
      knock(0, 1.27, 0.65)
      noise(0.013, 0.48, 163, 2070, 0.94, 0.1)
      for (let i = 0; i < 40; i++) {
        const t = 0.05 + random() * 0.75
        noise(t, 0.097, 780, 4200, 0.215 * (1 - t))
        mode(t, 0.136, pick(920, 2480), pick(0.05, 0.11) * (1 - t), 0.015)
      }
      break
  }
  let peak = 0.001
  for (let i = 0; i < signal.length; i++) {
    if (i > 432) signal[i] += 0.108 * signal[i - 432]
    if (i > 1032) signal[i] += 0.045 * signal[i - 1032]
    signal[i] *= min(1, i / 9, (signal.length - i) / 110)
    peak = max(peak, abs(signal[i]))
  }
  // Mild saturation gives transients useful body on a phone speaker.
  for (let i = 0; i < signal.length; i++) signal[i] = Math.tanh((1.56 * signal[i]) / peak)
  return signal
}

export class Foley {
  constructor() {
    this.enabled = true
    this.samples = new Map()
    this.buffers = new Map()
    this.last = new Map()
    this.active = new Set()
    this.ctx = null
    this.ready = false
    this.live = false
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 18))
    const queue = [
      ['down', 0],
      ['swing', 0],
      ['impact', 0],
      ['chip', 0],
      ['clack', 0],
      ['impact', 1],
      ['impact', 2],
      ['clack', 1],
      ['clack', 2],
      ...Object.keys(events)
        .slice(5)
        .map((k) => [k, 0]),
    ]
    const prepare = () => {
      const [k, v] = queue.shift()
      if (!this.samples.has(k + v)) this.samples.set(k + v, synth(k, v))
      if (queue.length) idle(prepare)
    }
    idle(prepare)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.hush()
      else if (this.enabled && this.ready) this.unlock()
    })
  }
  enable(on) {
    this.enabled = !!on
    if (!this.enabled) this.hush()
    else this.unlock()
  }
  unlock() {
    if (!this.enabled || document.hidden) return
    try {
      const Context = window.AudioContext || window.webkitAudioContext
      if (!Context) return
      if (!this.ctx) {
        const c = (this.ctx = new Context({ latencyHint: 'interactive' }))
        this.bus = c.createDynamicsCompressor()
        this.bus.threshold.value = -11
        this.bus.knee.value = 8
        this.bus.ratio.value = 6
        this.bus.attack.value = 0.001
        this.bus.release.value = 0.112
        this.master = c.createGain()
        this.master.gain.value = 0
        this.bus.connect(this.master)
        this.master.connect(c.destination)
      }
      this.ready = true
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
      if (!this.live) this.master.gain.setTargetAtTime(0.78, this.ctx.currentTime, 0.002)
      this.live = true
    } catch {
      /* No audio device: gameplay is still available. */
    }
  }
  hush() {
    this.live = false
    if (!this.ctx || !this.master) return
    const c = this.ctx
    this.master.gain.setTargetAtTime(0, c.currentTime, 0.003)
    this.cut(document.hidden ? 0 : 0.014)
    if (document.hidden) c.suspend().catch(() => {})
    else
      setTimeout(() => {
        if (!this.live) c.suspend().catch(() => {})
      }, 40)
  }
  cut(offset) {
    for (const node of this.active) node.stop(this.ctx.currentTime + offset)
    this.active.clear()
    this.last.clear()
  }
  play(key, x = 0.5, param = 0) {
    if (!this.live || !this.enabled || document.hidden || !Object.hasOwn(events, key)) return
    const c = this.ctx,
      now = c.currentTime
    const [, gap, amount, spread] = events[key]
    if (key === 'rewind') this.cut(0.012)
    const small = key === 'chip' || key === 'clack'
    if (now - (this.last.get(key) ?? -1) < gap || this.active.size >= (small ? 14 : 24)) return
    this.last.set(key, now)
    const v =
      key === 'clack'
        ? param === 'metal'
          ? 1
          : param === 'glass'
            ? 2
            : 0
        : key === 'impact'
          ? [1, 2].includes(param)
            ? param
            : 0
          : 0
    const id = key + v
    if (!this.buffers.has(id)) {
      const s = this.samples.get(id) || synth(key, v)
      this.samples.set(id, s)
      const buf = c.createBuffer(1, s.length, rate)
      buf.getChannelData(0).set(s)
      this.buffers.set(id, buf)
    }
    const source = c.createBufferSource(),
      gain = c.createGain()
    source.buffer = this.buffers.get(id)
    source.playbackRate.value = pick(1 - spread, 1 + spread)
    gain.gain.value = amount * (small ? pick(0.5, 1) : 1)
    source.connect(gain)
    if (c.createStereoPanner) {
      const pan = c.createStereoPanner()
      pan.pan.value = Number.isFinite(x) ? min(0.71, max(-0.71, (x - 0.5) * 1.4)) : 0
      gain.connect(pan)
      pan.connect(this.bus)
    } else gain.connect(this.bus)
    this.active.add(source)
    source.onended = () => this.active.delete(source)
    source.start()
  }
}
