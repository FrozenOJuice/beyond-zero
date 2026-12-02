/* global window, document, requestAnimationFrame, performance, WebGL2RenderingContext */
import assert from 'node:assert/strict'
import process from 'node:process'
import console from 'node:console'
import { chromium } from '@playwright/test'

const args = process.argv.slice(2)
const url = args.find((arg) => !arg.startsWith('--')) ?? 'http://127.0.0.1:4173'
const portrait = args.includes('--portrait')
const viewport = portrait
  ? { width: 412, height: 839 }
  : { width: 1440, height: 900 }
const browser = await chromium.launch({
  args:
    process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : [],
})

// Instrument only the benchmark page. Weak membership never retains a native handle.
function instrument() {
  const gl = WebGL2RenderingContext.prototype
  const counts = {}
  for (const kind of [
    'Texture',
    'Buffer',
    'Program',
    'VertexArray',
    'Framebuffer',
    'Renderbuffer',
  ]) {
    const live = new WeakSet()
    const entry = (counts[kind] = { created: 0, deleted: 0, peak: 0 })
    const create = gl['create' + kind],
      remove = gl['delete' + kind]
    gl['create' + kind] = function (...args) {
      const object = create.apply(this, args)
      if (object) {
        live.add(object)
        entry.created++
        entry.peak = Math.max(entry.peak, entry.created - entry.deleted)
      }
      return object
    }
    gl['delete' + kind] = function (object) {
      if (object && live.delete(object)) entry.deleted++
      return remove.call(this, object)
    }
  }
  const data = (window.profile = {
    counts,
    phase: null,
    intervals: {},
    slowFrames: [],
    draws: 0,
    firstDrawMs: null,
  })
  for (const name of [
    'drawArrays',
    'drawElements',
    'drawArraysInstanced',
    'drawElementsInstanced',
  ]) {
    const draw = gl[name]
    gl[name] = function (...args) {
      data.draws++
      data.firstDrawMs ??= performance.now()
      return draw.apply(this, args)
    }
  }
  let last, previousPhase
  function frame(time) {
    if (data.phase && data.phase === previousPhase) {
      const delta = time - last
      const samples = (data.intervals[data.phase] ??= [])
      samples.push(delta)
      if (delta > 50)
        data.slowFrames.push({
          phase: data.phase,
          environment:
            document.querySelector('[data-environment]')?.dataset.environment,
          ms: +delta.toFixed(1),
        })
    }
    previousPhase = data.phase
    last = time
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

function stats(values, budget) {
  const sorted = [...values].sort((a, b) => a - b)
  const percentile = (p) => +sorted[Math.ceil(sorted.length * p) - 1].toFixed(1)
  const missed = sorted.reduce(
    (sum, value) => sum + Math.max(0, Math.round(value / budget) - 1),
    0,
  )
  return {
    frames: sorted.length,
    p50: percentile(0.5),
    p95: percentile(0.95),
    p99: percentile(0.99),
    max: percentile(1),
    over50ms: sorted.filter((v) => v > 50).length,
    missed,
    missedPercent: +((100 * missed) / (sorted.length + missed)).toFixed(2),
  }
}

try {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
  const cdp = await page.context().newCDPSession(page)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(instrument)
  await page.goto(url)
  await page.waitForFunction(() => window.profile.draws > 10)
  await page.evaluate(() => document.fonts.ready)
  const phase = (name) =>
    page.evaluate((label) => {
      window.profile.phase = label
    }, name)
  await phase('calibration')
  await page.waitForTimeout(1600)
  await phase(null)
  const startup = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource')
    const js = resources.filter((r) => r.name.endsWith('.js'))
    const gl = document.querySelector('.webgl canvas').getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      firstDrawMs: +window.profile.firstDrawMs.toFixed(1),
      renderer: info
        ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
      javascriptBytes: js.reduce((n, r) => n + r.decodedBodySize, 0),
      javascriptRequests: js.length,
      imageRequests: [
        ...new Set(
          resources
            .filter((r) => r.name.includes('/media/'))
            .map((r) => r.name.split('/').at(-1)),
        ),
      ],
    }
  })
  const snapshots = []
  const snapshot = async (label) => {
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = await cdp.send('Runtime.getHeapUsage')
    const dom = await cdp.send('Memory.getDOMCounters')
    const pageState = await page.evaluate(() => ({
      canvases: document.querySelectorAll('.webgl canvas').length,
      draws: window.profile.draws,
      live: Object.fromEntries(
        Object.entries(window.profile.counts).map(([k, v]) => [
          k,
          v.created - v.deleted,
        ]),
      ),
    }))
    assert.equal(pageState.canvases, 1, 'GPU renderer retired during profile')
    snapshots.push({
      label,
      heapMiB: +(heap.usedSize / 1048576).toFixed(2),
      dom,
      ...pageState,
    })
  }
  await snapshot('cold surface')
  const direction = (name) => page.getByRole('button', { name, exact: true })
  const route = [
    -1, -2, -3, -4, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2,
    1, 0,
  ]
  for (let cycle = 1; cycle <= 3; cycle++) {
    let previous = 0
    for (const target of route) {
      const finale = cycle === 1 && (target === -5 || target === 7)
      await phase(
        finale
          ? target === -5
            ? 'trench arrival'
            : 'cosmic arrival'
          : 'wheel passages',
      )
      if (finale) {
        await direction(target === -5 ? 'Descend' : 'Ascend').click()
        await direction(
          target === -5 ? 'Sound the trench' : 'Read the light',
        ).waitFor({ timeout: 15000 })
      } else {
        await page.mouse.move(viewport.width * 0.25, viewport.height * 0.36)
        await page.mouse.wheel(0, (previous - target) * 668)
        await page.waitForTimeout(540)
      }
      if (target === -5 || target === 7) {
        await direction(
          target === -5 ? 'Sound the trench' : 'Read the light',
        ).waitFor()
      }
      previous = target
    }
    await phase(null)
    await page.keyboard.press('Home')
    await page.waitForFunction(
      () => document.querySelectorAll('img.scene-plate').length === 1,
    )
    await page.waitForTimeout(800)
    await snapshot('surface after circuit ' + cycle)
  }
  const result = await page.evaluate(() => ({
    intervals: window.profile.intervals,
    resources: window.profile.counts,
    slowFrames: window.profile.slowFrames,
  }))
  const budget = stats(result.intervals.calibration, 1000 / 60).p50
  assert.ok(snapshots.at(-1).draws > snapshots[0].draws)
  assert.deepEqual(errors, [])
  console.log(
    JSON.stringify(
      {
        browser: browser.version(),
        viewport,
        startup,
        refreshIntervalMs: budget,
        frames: Object.fromEntries(
          Object.entries(result.intervals).map(([k, v]) => [
            k,
            stats(v, budget),
          ]),
        ),
        slowestFrames: result.slowFrames
          .sort((a, b) => b.ms - a.ms)
          .slice(0, 5),
        resources: result.resources,
        snapshots,
      },
      null,
      2,
    ),
  )
  for (const snapshot of snapshots.slice(2)) {
    assert.deepEqual(
      snapshot.live,
      snapshots[1].live,
      'Live GL resources changed between warm returns to sea level',
    )
  }
} finally {
  await browser.close()
}
