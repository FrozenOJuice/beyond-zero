import { test, expect } from '@playwright/test'

test('descends through the live ocean, reaches the floor and retraces the stations', async ({
  page,
}) => {
  test.setTimeout(60000)
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  const media: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/media/')) media.push(r.url())
  })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        options?: Record<string, unknown>,
      ) {
        return Reflect.apply(get, this, [
          type,
          type === 'webgl2'
            ? { ...options, preserveDrawingBuffer: true }
            : options,
        ])
      },
    })
  })
  await page.goto('/')
  await expect(page.locator('.webgl canvas')).toBeVisible()
  expect(media.some((m) => /twilight|midnight|abyss|hadal/.test(m))).toBe(false)
  const elevation = page.getByLabel('Elevation', { exact: true })
  // The escarpment passage takes 4.8 s in either direction, before assertion polling.
  const arrival = expect.configure({ timeout: 8000 })
  const readings = ['−12', '−600', '−2,200', '−4,500', '−10,935']
  for (const meters of readings) {
    await page.getByRole('button', { name: 'Descend', exact: true }).click()
    await arrival(elevation).toHaveText(meters)
    // Read actual GPU pixels. HTML illustration fallback cannot conceal a failed optical pass.
    await expect
      .poll(() =>
        page.locator('.webgl canvas').evaluate((canvas) => {
          const probe = document.createElement('canvas')
          probe.width = 64
          probe.height = 40
          const ctx = probe.getContext('2d')!
          ctx.drawImage(canvas as HTMLCanvasElement, 0, 0, 64, 40)
          const bytes = ctx.getImageData(0, 0, 64, 40).data
          const luminance = Array.from(
            { length: 64 * 40 },
            (_, i) =>
              (bytes[i * 4]! + bytes[i * 4 + 1]! + bytes[i * 4 + 2]!) / 3,
          ).sort((a, b) => a - b)
          return luminance[Math.floor(luminance.length * 0.98)]! - luminance[0]!
        }),
      )
      .toBeGreaterThan(7)
  }
  expect(media.some((m) => /abyss-(early|enrichment)/.test(m))).toBe(false)
  await expect(
    page.getByRole('button', { name: 'Descend', exact: true }),
  ).toBeDisabled()
  for (const meters of [...readings.slice(0, -1)].reverse().concat('0')) {
    await page.keyboard.press('ArrowUp')
    await arrival(elevation).toHaveText(meters)
  }
  expect(issues).toEqual([])
})

test('deep studies work with still imagery, direct travel and journal replay', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  async function visit(name: string, point: string) {
    await button('Open journey map').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Travel to ' + name, exact: true })
      .click()
    await button(point).click()
  }
  await visit('Twilight zone', 'Track the migration')
  const clock = page.getByRole('slider', { name: /Local solar time/ })
  await clock.press('Home')
  await expect(page.getByText('Night feeding')).toBeVisible()
  await expect(page.getByText('80 m', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await visit('Midnight zone', 'Observe living light')
  await button('Communication').click()
  await expect(
    page.getByText('Midwater octopus', { exact: false }).first(),
  ).toBeVisible()
  await button('Defence').click()
  await expect(
    page.getByText('Bomber worm', { exact: false }).first(),
  ).toBeVisible()
  await page.getByRole('button', { name: /Observation light/ }).click()
  await expect(
    page.getByRole('button', { name: /Observation light/ }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await visit('The abyss', 'Revisit the whale fall')
  for (const [when, file] of [
    ['First months', 'abyss-early.webp'],
    ['Months to years', 'abyss-enrichment.webp'],
    ['Years to decades', 'abyss.webp'],
  ] as const) {
    await button(when).click()
    await expect(
      page.locator('.deep-static[src$="' + file + '"]'),
    ).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await visit('Challenger Deep', 'Sound the trench')
  await expect(page.getByText('113.0 MPa', { exact: true })).toBeVisible()
  await page.getByRole('slider', { name: /Probe depth/ }).press('Home')
  await expect(page.getByText('0.1 MPa', { exact: true })).toBeVisible()
  await page.getByLabel('Compare with Everest').uncheck()
  await expect(page.getByText(/summit would still/)).toHaveCount(0)
  await button('Journal & source').click()
  await expect(page.getByRole('dialog').getByRole('link')).toHaveAttribute(
    'href',
    /noaa.gov/,
  )
  await page.reload()
  await button('Field journal').click()
  await button('After the fall').click()
  await button('Revisit the whale fall').click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '−4,500',
  )
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('recovers the trench composition and controls after losing the WebGL context', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open journey map' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Travel to Challenger Deep' })
    .click()
  await expect(
    page.getByRole('button', { name: 'Sound the trench' }),
  ).toBeVisible({ timeout: 14000 })
  const lost = await page.locator('.webgl canvas').evaluate((el) => {
    const gl = (el as HTMLCanvasElement).getContext('webgl2')
    const extension = gl?.getExtension('WEBGL_lose_context')
    extension?.loseContext()
    return !!extension
  })
  test.skip(!lost, 'The browser does not expose context-loss simulation')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.deep-static[src$="hadal.webp"]')).toBeVisible()
  await page.getByRole('button', { name: 'Sound the trench' }).click()
  await expect(page.getByText('113.0 MPa', { exact: true })).toBeVisible()
})
