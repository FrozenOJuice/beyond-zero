import { test, expect } from '@playwright/test'
test('starts at sea level, loads plates on demand and reverses through the origin', async ({
  page,
}) => {
  const requested: string[] = []
  const errors: string[] = []
  page.on('request', (req) => requested.push(req.url()))
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Sea level.' })).toBeVisible()
  expect(
    requested.some(
      (url) => url.endsWith('reef.webp') || url.endsWith('atmosphere.webp'),
    ),
  ).toBe(false)
  await page.getByRole('button', { name: 'Ascend', exact: true }).click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '+3,000',
  )
  await expect(
    page.getByRole('button', { name: 'Ascend', exact: true }),
  ).toBeEnabled()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0')
  await page.getByRole('button', { name: 'Descend', exact: true }).click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('−12')
  await expect(
    page.getByRole('heading', { name: 'Sunlit reef.' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Descend', exact: true }),
  ).toBeEnabled()
  await page.keyboard.press('Home')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0')
  expect(errors).toEqual([])
})
test('collects a cited field note, preserves it on reload and isolates modal input', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Field note' }).click()
  await expect(page.getByRole('dialog').getByRole('link')).toHaveAttribute(
    'href',
    /noaa.gov/,
  )
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0')
  await page.reload()
  await page.getByRole('button', { name: 'Field journal' }).click()
  await page.getByRole('button', { name: 'The sunlit layer' }).click()
  await expect(
    page.getByRole('heading', { name: 'The sunlit layer' }),
  ).toBeVisible()
})
test('reduced motion and static rendering preserve direct navigation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open journey map' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Travel to Cloud sea' })
    .click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '+3,000',
  )
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Reduced motion' }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})
test('continuous wheel and touch movement follow user input', async ({
  page,
  isMobile,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const scene = page.getByRole('region', { name: 'Interactive environment' })
  await expect(scene).toBeVisible()
  if (isMobile) {
    const client = await context.newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 160, y: 380 }],
    })
    for (const y of [350, 320, 290, 260]) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 160, y }],
      })
    }
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
  } else {
    await scene.hover()
    await page.mouse.wheel(0, 180)
  }
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(/^−/)
  await page.keyboard.press('Home')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0')
})
test('user initiated audio and low power controls work', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Turn sound on' }).click()
  await expect(
    page.getByRole('button', { name: 'Turn sound off' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Turn sound off' }).click()
  await page.getByRole('button', { name: 'Adaptive quality' }).click()
  await page.getByRole('checkbox', { name: 'Low power' }).check()
  await page.getByRole('button', { name: 'Close panel' }).click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Low power' })).toBeVisible()
})
test('keeps the scene, controls and notes usable without WebGL or IndexedDB', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (
        this: HTMLCanvasElement,
        kind: string,
        ...args: unknown[]
      ) {
        return kind.includes('webgl')
          ? null
          : Reflect.apply(original, this, [kind, ...args])
      },
    })
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw new Error('Storage unavailable')
      },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Descend', exact: true }).click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('−12')
  await page.getByRole('button', { name: 'Field note' }).click()
  await expect(
    page.getByText('In this session’s reading history'),
  ).toBeVisible()
})

// Keep the drawing buffer readable only in these GPU probes. The HTML fallback cannot mask a broken shader.
for (const view of [
  { scene: 'sunrise', action: null, elevation: '0' },
  { scene: 'reef', action: 'Descend', elevation: '−12' },
  { scene: 'clouds', action: 'Ascend', elevation: '+3,000' },
]) {
  test(
    'live renderer paints the ' + view.scene + ' scene',
    async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext
        Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
          value: function (
            this: HTMLCanvasElement,
            kind: string,
            options?: Record<string, unknown>,
          ) {
            return Reflect.apply(original, this, [
              kind,
              kind === 'webgl2'
                ? { ...options, preserveDrawingBuffer: true }
                : options,
            ])
          },
        })
      })
      await page.goto('/')
      const supported = await page.evaluate(
        () => !!document.createElement('canvas').getContext('webgl2'),
      )
      test.skip(
        !supported,
        'WebGL2 unavailable; the separate HTML fallback scenario covers this device.',
      )
      const canvas = page.locator('.webgl canvas')
      await expect(canvas).toBeVisible()
      const readImage = async () => {
        return canvas.evaluate((element) => {
          const probe = document.createElement('canvas')
          probe.width = 24
          probe.height = 16
          const ctx = probe.getContext('2d')!
          ctx.drawImage(element as HTMLCanvasElement, 0, 0, 24, 16)
          const pixels = ctx.getImageData(0, 0, 24, 16).data
          let red = 0,
            green = 0,
            max = 0,
            min = 255
          for (let i = 0; i < pixels.length; i += 4) {
            red += pixels[i]!
            green += pixels[i + 1]!
            const light = (pixels[i]! + pixels[i + 1]! + pixels[i + 2]!) / 3
            min = Math.min(min, light)
            max = Math.max(max, light)
          }
          return {
            detail: max - min,
            red: red / (24 * 16),
            green: green / (24 * 16),
          }
        })
      }
      if (view.action)
        await page
          .getByRole('button', { name: view.action, exact: true })
          .click()
      await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
        view.elevation,
      )
      await expect
        .poll(async () => {
          const sample = await readImage()
          return (
            sample.detail > 45 &&
            (view.scene === 'reef'
              ? sample.green - sample.red > 12
              : view.scene === 'clouds'
                ? sample.red - sample.green > 3
                : true)
          )
        })
        .toBe(true)
      expect(errors).toEqual([])
    },
  )
}

test('explores all three probes, saves them, and replays a study from its journal source', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const visit of [
    {
      anchor: 'Sea level',
      point: 'Trace the swell',
      control: 'Local wind',
      unit: '12 m/s',
    },
    {
      anchor: 'Cloud sea',
      point: 'Sample the clouds',
      control: 'Probe altitude',
      unit: '3000 m',
    },
    {
      anchor: 'Sunlit reef',
      point: 'Follow the light',
      control: 'Probe depth',
      unit: '12 m',
    },
  ]) {
    await page.getByRole('button', { name: 'Open journey map' }).click()
    const map = page.getByRole('dialog')
    await expect(map.getByRole('navigation').getByRole('button')).toHaveCount(
      13,
    )
    await map.getByRole('button', { name: 'Travel to ' + visit.anchor }).click()
    await page.getByRole('button', { name: visit.point }).click()
    const probe = page.getByRole('slider', { name: new RegExp(visit.control) })
    await probe.press('End')
    await expect(probe).toHaveAttribute('aria-valuetext', visit.unit)
    if (visit.control === 'Probe altitude')
      await expect(page.getByText('701 hPa')).toBeVisible()
    if (visit.control === 'Probe depth')
      await expect(page.getByText('90%', { exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: visit.point })).toBeFocused()
  }
  await page.reload()
  await page.getByRole('button', { name: 'Field journal' }).click()
  await page.getByRole('button', { name: 'Light beneath the surface' }).click()
  await expect(page.getByRole('link', { name: /Ocean Optics/ })).toBeVisible()
  await page.getByRole('button', { name: 'Follow the light' }).click()
  await expect(page.getByRole('slider')).toBeVisible()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('−12')
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('unobstructed view removes chrome, supports travel and restores keyboard focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Hide interface' }).click()
  await expect(
    page.getByRole('navigation', { name: 'Experience tools' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('region', { name: 'Journey instruments' }),
  ).toHaveCount(0)
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Hide interface' }),
  ).toBeFocused()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '+3,000',
  )
  await page.getByRole('button', { name: 'Hide interface' }).click()
  await page.getByRole('button', { name: 'Restore interface' }).click()
  await expect(page.getByRole('heading', { name: 'Cloud sea.' })).toBeVisible()
})

test('a fading introduction can be recalled and kept visible for keyboard reading', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Adaptive quality' }).click()
  await page.getByRole('checkbox', { name: 'Low power' }).check()
  await page.getByRole('button', { name: 'Close panel' }).click()
  await page.clock.fastForward(11000)
  const recall = page.getByRole('button', { name: 'Show environment details' })
  await expect(recall).toBeVisible()
  await recall.focus()
  await page.keyboard.press('Enter')
  const title = page.getByRole('heading', { name: 'Sea level.' })
  await expect(title).toBeFocused()
  await page.clock.fastForward(15000)
  await expect(title).toBeVisible()
  await expect(recall).toHaveCount(0)
})

test('recovers a discovery when the page reloads before the database opens', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    if (sessionStorage.getItem('delayed-first-open')) return
    sessionStorage.setItem('delayed-first-open', '1')
    // Hold the first page's open request. Reloading restores the native database.
    Object.defineProperty(window, 'indexedDB', {
      value: { open: () => new EventTarget() },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Trace the swell' }).click()
  await page.getByRole('button', { name: 'Journal & source' }).click()
  await expect(page.getByText('Saving field note…')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Field journal' }).click()
  await expect(
    page.getByRole('button', { name: 'Wind and swell' }),
  ).toBeVisible()
  expect(
    await page.evaluate(() =>
      Object.keys(sessionStorage).filter((k) =>
        k.startsWith('beyond-zero:pending:'),
      ),
    ),
  ).toEqual([])
  await page.reload()
  await page.getByRole('button', { name: 'Field journal' }).click()
  await expect(
    page.getByRole('button', { name: 'Wind and swell' }),
  ).toBeVisible()
})
