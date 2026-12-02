import { useMemo } from 'react'
import { makeStructure, type Structure } from './galaxyDistribution'

// Low-power stills project the same seeded distributions once per mounted layer.
export function StillStructure({
  kind,
  weight,
}: {
  kind: Structure
  weight: number
}) {
  const src = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1000
    canvas.height = 640
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    const { positions: p, colors: c, diameters: d } = makeStructure(kind, false)
    const scale = kind === 'disk' ? 485 : 345
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < d.length; i++) {
      const j = 3 * i,
        k = 2.7 / (2.7 - 0.47 * p[j + 2]!)
      ctx.fillStyle = `rgba(${Math.round(c[j]! * 230)},${Math.round(c[j + 1]! * 230)},${Math.round(c[j + 2]! * 230)},.57)`
      ctx.fillRect(
        530 + p[j]! * scale * k,
        320 - p[j + 1]! * scale * k,
        d[i]!,
        d[i]!,
      )
    }
    return canvas.toDataURL('image/png')
  }, [kind])
  return (
    <img
      alt=""
      className="scene-plate"
      src={src}
      style={{ opacity: weight, objectPosition: '54% center' }}
    />
  )
}
