import { useEffect, useRef, useState } from 'react'

import { retryImage } from './retryImage'

interface LoadingPlate {
  image: HTMLImageElement
  release: () => void
}

// The key is the ordered URL set. Scrolling within the same window does not
// restart loads. Leaving a window detaches pending callbacks and releases images.
export function useWindowImages(key: string) {
  const pool = useRef(new Map<string, LoadingPlate>())
  const [ready, setReady] = useState<ReadonlyMap<string, HTMLImageElement>>(
    new Map(),
  )
  useEffect(() => {
    const images = pool.current
    const wanted = key ? key.split('|') : []
    const publish = () =>
      setReady(
        new Map(
          [...images]
            .filter(
              ([, plate]) => plate.image.complete && plate.image.naturalWidth,
            )
            .map(([url, plate]) => [url, plate.image]),
        ),
      )
    for (const [url, plate] of images)
      if (!wanted.includes(url)) {
        plate.release()
        images.delete(url)
      }
    for (const url of wanted)
      if (!images.has(url)) {
        const image = new Image()
        const cancelRetry = retryImage(image)
        images.set(url, {
          image,
          release: () => {
            cancelRetry?.()
            image.onload = null
          },
        })
        image.onload = publish
        image.src = url
      }
    publish()
  }, [key])
  useEffect(() => {
    const images = pool.current
    return () => {
      for (const plate of images.values()) plate.release()
      images.clear()
    }
  }, [])
  return ready
}
