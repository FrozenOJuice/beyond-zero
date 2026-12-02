import { useEffect, useRef, useState } from 'react'
import { useJourney } from '../journey/store'
function timbre(position: number) {
  const surface = Math.exp(-Math.abs(position) * 4)
  return {
    cutoff: 180 + 640 * surface + 930 * Math.max(0, position),
    swell: 0.022 + 0.058 * surface,
  }
}

export function useAmbience() {
  const [enabled, setEnabled] = useState(false)
  const [failed, setFailed] = useState(false)
  const sound = useRef<AudioContext | null>(null)
  const swell = useRef<GainNode | null>(null)
  const filter = useRef<BiquadFilterNode | null>(null)
  useEffect(() => {
    const off = useJourney.subscribe(({ position }) => {
      const context = sound.current
      if (!context) return
      const profile = timbre(position)
      filter.current?.frequency.setTargetAtTime(
        profile.cutoff,
        context.currentTime,
        0.35,
      )
      swell.current?.gain.setTargetAtTime(
        profile.swell,
        context.currentTime,
        0.45,
      )
    })
    return () => {
      off()
      void sound.current?.close()
      sound.current = null
    }
  }, [])
  const toggle = async () => {
    if (sound.current) {
      const old = sound.current
      sound.current = null
      filter.current = null
      swell.current = null
      setEnabled(false)
      await old.close()
      return
    }
    try {
      const context = new AudioContext()
      sound.current = context
      const buffer = context.createBuffer(
        1,
        context.sampleRate * 4,
        context.sampleRate,
      )
      const samples = buffer.getChannelData(0)
      let last = 0
      for (let i = 0; i < samples.length; i++) {
        last = (last + 0.12 * (Math.random() * 2 - 1)) / 1.08
        samples[i] = last
      }
      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      const tone = context.createBiquadFilter()
      tone.type = 'lowpass'
      const profile = timbre(useJourney.getState().position)
      tone.frequency.value = profile.cutoff
      filter.current = tone
      const gain = context.createGain()
      gain.gain.setValueAtTime(0, context.currentTime)
      gain.gain.linearRampToValueAtTime(0.22, context.currentTime + 0.8)
      source.connect(tone).connect(gain).connect(context.destination)
      const pulse = context.createOscillator()
      pulse.frequency.value = 0.115
      const modulation = context.createGain()
      modulation.gain.value = profile.swell
      pulse.connect(modulation).connect(gain.gain)
      swell.current = modulation
      pulse.start()
      source.start()
      await context.resume()
      if (sound.current === context) {
        setEnabled(true)
        setFailed(false)
      }
    } catch {
      await sound.current?.close().catch(() => {})
      sound.current = null
      filter.current = null
      swell.current = null
      setEnabled(false)
      setFailed(true)
    }
  }
  return { enabled, toggle, failed }
}
