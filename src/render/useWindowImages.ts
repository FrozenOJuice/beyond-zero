import { useEffect, useRef, useState } from 'react'

// The key is the ordered URL set. Scrolling within the same window does not
// restart loads. Leaving a window detaches pending callbacks and releases images.
export function useWindowImages(key: string) {
  const pool = useRef(new Map<string, HTMLImageElement>())
  const [ready, setReady] = useState<ReadonlyMap<string, HTMLImageElement>>(
    new Map(),
  )
  useEffect(() => {
    const images = pool.current
    const wanted = key ? key.split('|') : []
    const publish = () =>
      setReady(
        new Map([...images].filter(([, i]) => i.complete && i.naturalWidth)),
      )
    for (const [url, image] of images)
      if (!wanted.includes(url)) {
        image.onload = null
        images.delete(url)
      }
    for (const url of wanted)
      if (!images.has(url)) {
        const image = new Image()
        images.set(url, image)
        image.onload = publish
        image.src = url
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
  return ready
}
