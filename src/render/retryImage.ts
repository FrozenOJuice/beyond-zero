// Retry once after a transient failure and again if the browser reconnects.
// The owner releases listeners and timers when its scene leaves the asset window.
export function retryImage(image: HTMLImageElement | null) {
  if (!image) return
  let timer: number | undefined
  let frame: number | undefined
  let retried = false
  const retry = () => {
    const source = image.getAttribute('src')
    if (!source || !image.complete || image.naturalWidth) return
    // WebKit remembers a failed source on the element until it renders a
    // frame without it. Keep the original URL so normal HTTP caching applies.
    image.removeAttribute('src')
    frame = requestAnimationFrame(() => {
      if (!image.hasAttribute('src')) image.src = source
    })
  }
  const failed = () => {
    if (retried) return
    retried = true
    timer = window.setTimeout(retry, 450)
  }
  image.addEventListener('error', failed)
  window.addEventListener('online', retry)
  return () => {
    window.clearTimeout(timer)
    if (frame !== undefined) cancelAnimationFrame(frame)
    image.removeEventListener('error', failed)
    window.removeEventListener('online', retry)
  }
}
