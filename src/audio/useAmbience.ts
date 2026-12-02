import { useEffect, useRef, useState } from 'react'
import { useJourney } from '../journey/store'
export function useAmbience() {
  const [enabled, setEnabled] = useState(false)
  const [failed, setFailed] = useState(false)
  const sound = useRef<AudioContext | null>(null)
  const filter = useRef<BiquadFilterNode | null>(null)
  useEffect(() => {
    const off = useJourney.subscribe(({ position }) => {
      if (filter.current && sound.current)
        filter.current.frequency.setTargetAtTime(
          420 + Math.max(-1, Math.min(1, position)) * 300,
          sound.current.currentTime,
          0.3,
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
      tone.frequency.value =
        420 + Math.max(-1, Math.min(1, useJourney.getState().position)) * 300
      filter.current = tone
      const gain = context.createGain()
      gain.gain.setValueAtTime(0, context.currentTime)
      gain.gain.linearRampToValueAtTime(0.22, context.currentTime + 0.8)
      source.connect(tone).connect(gain).connect(context.destination)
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
      setEnabled(false)
      setFailed(true)
    }
  }
  return { enabled, toggle, failed }
}
