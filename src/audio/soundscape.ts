import { scorePitchesHz, soundMix } from './mix'

// Two independent channels of colored noise and sparse, damped impulses. The carriers
// loop at different speeds under free-running envelopes, so wave shapes do not repeat in lockstep.
function textures(context: BaseAudioContext) {
  const rate = 16000
  const noise = context.createBuffer(2, rate * 9, rate)
  const crackle = context.createBuffer(2, rate * 7, rate)
  let state = 73581
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let ch = 0; ch < 2; ch++) {
    const water = noise.getChannelData(ch)
    let low = 0,
      mid = 0
    for (let i = 0; i < water.length; i++) {
      const white = random() * 2 - 1
      low = 0.994 * low + 0.058 * white
      mid = 0.92 * mid + 0.21 * white
      const seam = Math.min(1, i / 256, (water.length - 1 - i) / 256)
      water[i] = (0.53 * low + 0.33 * mid + 0.14 * white) * seam
    }
    const bed = crackle.getChannelData(ch)
    for (let i = 125; i < bed.length - 240;) {
      const pitch = (2 * Math.PI * (660 + 1940 * random())) / rate
      const level = 0.13 + 0.3 * random()
      const length = 60 + Math.floor(random() * 160)
      for (let k = 0; k < length; k++) {
        bed[i + k] =
          level *
          Math.sin(pitch * k) *
          Math.min(1, k / 7) *
          Math.exp((-8 * k) / length)
      }
      i += length + Math.floor(180 + random() ** 2 * 7800)
    }
  }
  return { noise, crackle }
}

export function createSoundscape(
  context: BaseAudioContext,
  position: number,
  spaceScore: boolean,
  { oceanAudio = true, volume = 1 } = {},
) {
  const nodes: AudioNode[] = []
  const sources: AudioScheduledSourceNode[] = []
  const own = <T extends AudioNode>(node: T) => {
    nodes.push(node)
    return node
  }
  const gain = (level: number) => {
    const node = own(context.createGain())
    node.gain.value = level
    return node
  }
  const oscillator = (hz: number) => {
    const source = own(context.createOscillator())
    source.frequency.value = hz
    sources.push(source)
    return source
  }
  const loop = (buffer: AudioBuffer, speed: number) => {
    const source = own(context.createBufferSource())
    source.buffer = buffer
    source.loop = true
    source.playbackRate.value = speed
    sources.push(source)
    return source
  }
  // Modulation precedes each voice's mix fader: a silent bus cannot leak an LFO.
  const breathing = (rate: number, amount: number, destination: AudioNode) => {
    const pulse = oscillator(rate)
    const envelope = gain(1 - amount)
    pulse.connect(gain(amount)).connect(envelope.gain)
    envelope.connect(destination)
    return { envelope, pulse }
  }

  const initial = soundMix(position, spaceScore)
  const master = gain(0)
  master.connect(context.destination)
  const ambient = gain(oceanAudio ? initial.fieldLevel : 0)
  ambient.connect(master)
  const { noise, crackle } = textures(context)
  const current = gain(initial.current),
    wash = gain(initial.wash),
    grains = gain(initial.grains)
  for (const voice of [current, wash, grains]) voice.connect(ambient)
  const currentFilter = own(context.createBiquadFilter())
  currentFilter.type = 'lowpass'
  currentFilter.frequency.value = initial.cutoff
  currentFilter.Q.value = 0.5
  loop(noise, 0.81)
    .connect(currentFilter)
    .connect(breathing(0.043, 0.22, current).envelope)
  const washFilter = own(context.createBiquadFilter())
  washFilter.type = 'bandpass'
  washFilter.Q.value = 0.46
  washFilter.frequency.value = initial.band
  const swell = breathing(initial.breathHz, 0.46, wash)
  loop(noise, 1.14)
    .connect(washFilter)
    .connect(breathing(0.139, 0.23, swell.envelope).envelope)
  loop(crackle, 0.97).connect(grains)

  const wave = context.createPeriodicWave(
    new Float32Array(4),
    new Float32Array([0, 1, 0.11, 0.035]),
  )
  const score = scorePitchesHz.map((hz, i) => {
    const level = gain(initial.scoreGains[i]!)
    const pan = own(context.createStereoPanner())
    pan.pan.value = [-0.12, 0.12, -0.43, 0.26, 0.44, -0.28][i]!
    level.connect(pan).connect(master)
    const string = oscillator(hz)
    string.setPeriodicWave(wave)
    string.connect(breathing(0.041 + 0.0093 * i, 0.32, level).envelope)
    return level.gain
  })

  // A single persistent envelope avoids allocating new nodes on repeated study opens.
  const tap = gain(0)
  oscillator(512).connect(tap).connect(master)
  for (const source of sources) source.start()
  const masterLevel = 0.68
  master.gain.linearRampToValueAtTime(
    masterLevel * volume,
    context.currentTime + 0.32,
  )

  let disposed = false
  let allowCue =
    (oceanAudio && initial.fieldLevel > 0) ||
    initial.scoreGains.some((level) => level > 0)
  const targets = new Map<AudioParam, number>()
  function set(param: AudioParam, value: number) {
    if (targets.get(param) === value) return
    targets.set(param, value)
    const now = context.currentTime
    param.cancelScheduledValues(now)
    param.setTargetAtTime(value, now, 0.055)
    if (value === 0) param.setValueAtTime(0, now + 0.35)
  }
  let lastCue = -Infinity
  return {
    update(position: number, spaceScore: boolean, oceanAudio = true) {
      if (disposed) return
      const next = soundMix(position, spaceScore)
      set(current.gain, next.current)
      set(wash.gain, next.wash)
      set(grains.gain, next.grains)
      set(currentFilter.frequency, next.cutoff)
      set(washFilter.frequency, next.band)
      set(swell.pulse.frequency, next.breathHz)
      set(ambient.gain, oceanAudio ? next.fieldLevel : 0)
      score.forEach((param, i) => set(param, next.scoreGains[i]!))
      allowCue =
        (oceanAudio && next.fieldLevel > 0) ||
        next.scoreGains.some((level) => level > 0)
    },
    setVolume(volume: number) {
      if (!disposed) set(master.gain, masterLevel * volume)
    },
    cue() {
      const now = context.currentTime
      if (disposed || !allowCue || now - lastCue < 0.24) return
      lastCue = now
      tap.gain.cancelScheduledValues(now)
      tap.gain.setValueAtTime(0, now)
      tap.gain.linearRampToValueAtTime(0.028, now + 0.008)
      tap.gain.exponentialRampToValueAtTime(0.0001, now + 0.085)
      tap.gain.setValueAtTime(0, now + 0.09)
    },
    dispose() {
      if (disposed) return
      disposed = true
      for (const source of sources) source.stop()
      for (const node of nodes) node.disconnect()
    },
  }
}
