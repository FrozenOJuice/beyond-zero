/* global window, document, performance, requestAnimationFrame, WebGL2RenderingContext */
import process from 'node:process'
import console from 'node:console'
import { chromium } from '@playwright/test'

const origin = process.argv[2] ?? 'http://127.0.0.1:4188'
const browser = await chromium.launch({
  args:
    process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : [],
})

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })
  const cdp = await page.context().newCDPSession(page)
  await page.addInitScript(() => {
    window.profile = {
      frames: [],
      resources: new WeakMap(),
      firstAllocation: 0,
    }
    for (const kind of [
      'Texture',
      'Framebuffer',
      'Renderbuffer',
      'Buffer',
      'VertexArray',
      'Program',
    ]) {
      const prototype = WebGL2RenderingContext.prototype
      const create = prototype['create' + kind]
      const remove = prototype['delete' + kind]
      prototype['create' + kind] = function (...args) {
        const resource = create.apply(this, args)
        if (resource) {
          window.profile.firstAllocation ||= performance.now()
          const objects = window.profile.resources.get(this) ?? {}
          objects[kind] ??= new Set()
          objects[kind].add(resource)
          window.profile.resources.set(this, objects)
        }
        return resource
      }
      prototype['delete' + kind] = function (resource) {
        window.profile.resources.get(this)?.[kind]?.delete(resource)
        return remove.call(this, resource)
      }
    }
    let previous = 0
    function frame(now) {
      if (previous) window.profile.frames.push(now - previous)
      previous = now
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (/shader error|error linking program/i.test(message.text()))
      errors.push(message.text())
  })
  await page.goto(origin)
  await page.waitForFunction(() => window.profile.firstAllocation > 0)
  await page.waitForLoadState('networkidle')
  console.log(
    'Cold loopback',
    await page.evaluate(() => ({
      loadMs: performance.getEntriesByType('navigation')[0].loadEventEnd,
      firstAllocationMs: window.profile.firstAllocation,
      resourceBytes: performance
        .getEntriesByType('resource')
        .reduce((sum, entry) => sum + entry.transferSize, 0),
    })),
  )

  const readout = page.locator('.meter')
  const clearFrames = () =>
    page.evaluate(() => {
      window.profile.frames = []
    })
  const frameStats = () =>
    page.evaluate(() => {
      const sorted = window.profile.frames.slice(1).sort((a, b) => a - b)
      const quantile = (q) =>
        Number(sorted[Math.floor(q * (sorted.length - 1))].toFixed(1))
      const canvas = document.querySelector('canvas')
      const gl = canvas.getContext('webgl2')
      const driver = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        intervals: sorted.length,
        fps: Math.round(
          (1000 * sorted.length) / sorted.reduce((sum, ms) => sum + ms, 0),
        ),
        p50Ms: quantile(0.5),
        p95Ms: quantile(0.95),
        p99Ms: quantile(0.99),
        maxMs: quantile(1),
        over25Ms: sorted.filter((ms) => ms > 25).length,
        over50Ms: sorted.filter((ms) => ms > 50).length,
        bufferPixels: [canvas.width, canvas.height],
        renderer: driver && gl.getParameter(driver.UNMASKED_RENDERER_WEBGL),
      }
    })
  async function resources() {
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = await cdp.send('Runtime.getHeapUsage')
    const gpu = await page.evaluate(() => {
      const context = document.querySelector('canvas').getContext('webgl2')
      return Object.fromEntries(
        Object.entries(window.profile.resources.get(context)).map(
          ([kind, objects]) => [kind, objects.size],
        ),
      )
    })
    return { heapMiB: Number((heap.usedSize / 2 ** 20).toFixed(2)), gpu }
  }
  async function hold(key, reading) {
    await clearFrames()
    const start = Date.now()
    await page.keyboard.down(key)
    try {
      await page.waitForFunction(
        (target) => {
          const reading = document.querySelector('.meter').textContent.trim()
          return target === 'waterline'
            ? reading.startsWith('+')
            : target === 'surface'
              ? document.querySelector('.water-zone').textContent ===
                'Open water'
              : reading === target
        },
        reading,
        { timeout: 180_000 },
      )
    } finally {
      await page.keyboard.up(key)
    }
    console.log(key, reading, {
      durationMs: Date.now() - start,
      reading: await readout.textContent(),
      ...(await frameStats()),
    })
  }
  async function jump(name, reading) {
    await page.getByRole('button', { name: 'All areas' }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Jump to ' + name })
      .click()
    await page.waitForFunction(
      (value) => document.querySelector('.meter').textContent.trim() === value,
      reading,
      { timeout: 30_000 },
    )
    await page.waitForTimeout(900)
  }

  if (!process.argv.includes('--repeat-only')) {
    await page.waitForTimeout(2500)
    await clearFrames()
    await page.waitForTimeout(3600)
    console.log('Parked at surface', await frameStats())
    await hold('ArrowDown', '−10935 m')
    await hold('ArrowUp', 'waterline')
    await page.keyboard.press('Home')
    await hold('ArrowUp', '46 Gly')
    await hold('ArrowDown', 'surface')
    await page.keyboard.press('Home')
  }
  for (let circuit = 0; circuit <= 3; circuit++) {
    await jump('Challenger Deep', '−10935 m')
    await jump('Cosmic frontier', '46 Gly')
    await jump('Open water', '+1.5 m')
    console.log('Warm surface after circuit', circuit + 1, await resources())
  }
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser.close()
}
