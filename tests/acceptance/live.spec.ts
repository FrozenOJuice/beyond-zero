import { expect, test } from '@playwright/test'

// Tracing records screenshots throughout the flight. On a shared GPU that can
// trigger the visitor's low-frame-rate fallback before the last framebuffer.
test.use({ trace: 'off' })

// Chromium's full live routes are covered by tests/e2e/ocean and space.
test('paints every ocean and space stop during continuous live navigation', async ({
  page,
}) => {
  test.setTimeout(180_000)
  const faults: string[] = []
  page.on('pageerror', (e) => faults.push(e.message))
  page.on('response', (r) => {
    if (r.url().includes('/media/') && r.status() >= 400)
      faults.push(r.status() + ' ' + r.url())
  })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        options?: Record<string, unknown>,
      ) {
        return Reflect.apply(original, this, [
          type,
          type === 'webgl2'
            ? { ...options, preserveDrawingBuffer: true }
            : options,
        ])
      },
    })
  })
  await page.goto('/')
  const canvas = page.locator('.webgl canvas')
  const check = async (id: string, point: string) => {
    await expect(page.locator('main')).toHaveAttribute('data-environment', id, {
      timeout: 18000,
    })
    await expect(
      page.getByRole('button', { name: point, exact: true }),
    ).toBeVisible({ timeout: 18000 })
    await expect
      .poll(
        () =>
          canvas.evaluate((node) => {
            const sample = document.createElement('canvas')
            sample.width = 64
            sample.height = 40
            const ctx = sample.getContext('2d')!
            ctx.drawImage(node as HTMLCanvasElement, 0, 0, 64, 40)
            const pixels = ctx.getImageData(0, 0, 64, 40).data
            let lo = 765,
              hi = 0
            for (let i = 0; i < pixels.length; i += 4) {
              const v = pixels[i]! + pixels[i + 1]! + pixels[i + 2]!
              lo = Math.min(lo, v)
              hi = Math.max(hi, v)
            }
            return hi - lo
          }),
        { message: id + ' has a nonuniform WebGL framebuffer', timeout: 10000 },
      )
      .toBeGreaterThan(28)
  }
  await check('surface', 'Trace the swell')
  for (const [id, point] of [
    ['reef', 'Follow the light'],
    ['twilight', 'Track the migration'],
    ['midnight', 'Observe living light'],
    ['abyss', 'Revisit the whale fall'],
    ['hadal', 'Sound the trench'],
  ] as const) {
    await page.keyboard.press('ArrowDown')
    await check(id, point)
  }
  await page.keyboard.press('Home')
  await check('surface', 'Trace the swell')
  for (const [id, point] of [
    ['air', 'Sample the clouds'],
    ['upper', 'Trace the aurora'],
    ['orbit', 'Set an orbit'],
    ['moon', 'Turn the Moon'],
    ['solar', 'Explore the worlds'],
    ['stellar', 'Follow a star'],
    ['cosmos', 'Read the light'],
  ] as const) {
    await page.keyboard.press('ArrowUp')
    await check(id, point)
  }
  expect(faults).toEqual([])
})
