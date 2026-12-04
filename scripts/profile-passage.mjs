// Run against an already running local passage. Keep the browser in the foreground.
/* global document, requestAnimationFrame, performance */
import process from 'node:process'
import console from 'node:console'
import { chromium } from '@playwright/test'

const browser = await chromium.launch({
  args:
    process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 780 },
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(process.argv[2] ?? 'http://127.0.0.1:5173')
  await page.waitForSelector('canvas')
  async function measure() {
    await page.waitForTimeout(1600)
    return page.evaluate(async () => {
      const canvas = document.querySelector('canvas')
      const gl = canvas.getContext('webgl2')
      const info = gl.getExtension('WEBGL_debug_renderer_info')
      const intervals = []
      const start = performance.now()
      let previous
      await new Promise((resolve) => {
        function frame(time) {
          if (previous !== undefined) intervals.push(time - previous)
          previous = time
          if (time - start >= 3600) resolve()
          else requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      })
      intervals.sort((a, b) => a - b)
      const percentile = (q) =>
        Number(intervals[Math.floor(intervals.length * q)].toFixed(1))
      return {
        renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null,
        buffer: [canvas.width, canvas.height],
        frames: intervals.length,
        p50Ms: percentile(0.5),
        p95Ms: percentile(0.95),
        over25Ms: intervals.filter((dt) => dt > 25).length,
      }
    })
  }
  const surface = await measure()
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(
    () => parseFloat(document.querySelector('.meter').textContent) >= 1033,
  )
  await page.keyboard.up('ArrowUp')
  const atmosphere = await measure()
  await page.keyboard.press('Home')
  await page.keyboard.down('ArrowDown')
  await page.waitForFunction(
    () =>
      parseFloat(
        document.querySelector('.meter').textContent.replace('−', '-'),
      ) <= -13,
  )
  await page.keyboard.up('ArrowDown')
  const reef = await measure()
  if (errors.length) throw new Error(errors.join('\n'))
  console.log(JSON.stringify({ surface, atmosphere, reef }, null, 2))
} finally {
  await browser.close()
}
