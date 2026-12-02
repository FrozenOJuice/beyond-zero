import { useEffect, useRef, useState } from 'react'
import { oceanStops } from './deepWater'

export function useOceanPlates(position: number, succession: number | null) {
  const wanted = oceanStops
    .filter((e) => Math.abs(position - e.anchor) < 1.03)
    .map((e) => e.image)
  if (
    wanted.includes('/media/abyss.webp') &&
    succession !== null &&
    succession < 2
  ) {
    wanted.push(
      succession === 0
        ? '/media/abyss-early.webp'
        : '/media/abyss-enrichment.webp',
    )
  }
  const key = wanted.join('|')
  const pool = useRef(new Map<string, HTMLImageElement>())
  const [loaded, setLoaded] = useState<ReadonlyMap<string, HTMLImageElement>>(
    new Map(),
  )
  useEffect(() => {
    const images = pool.current
    const urls = key ? key.split('|') : []
    const publish = () =>
      setLoaded(
        new Map(
          [...images].filter(([, img]) => img.complete && img.naturalWidth),
        ),
      )
    for (const [url, img] of images)
      if (!urls.includes(url)) {
        img.onload = null
        images.delete(url)
      }
    for (const url of urls)
      if (!images.has(url)) {
        const img = new Image()
        images.set(url, img)
        img.onload = publish
        img.src = url
      }
    publish()
  }, [key])
  useEffect(() => {
    const images = pool.current
    return () => {
      for (const img of images.values()) img.onload = null
      images.clear()
    }
  }, [])
  return loaded
}
