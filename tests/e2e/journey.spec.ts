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
      (url) => url.endsWith('deep.webp') || url.endsWith('atmosphere.webp'),
    ),
  ).toBe(false)
  await page.getByRole('button', { name: 'Ascend', exact: true }).click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '+3,000',
  )
  await expect(
    page.getByRole('button', { name: 'Ascend', exact: true }),
  ).toBeDisabled()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0')
  await page.getByRole('button', { name: 'Descend', exact: true }).click()
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '−1,000',
  )
  await expect(
    page.getByRole('heading', { name: 'Twilight zone.' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Descend', exact: true }),
  ).toBeDisabled()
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
  await page.getByRole('button', { name: 'Open journey profile' }).click()
  await page.getByRole('button', { name: /Troposphere/ }).click()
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
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '−1,000',
  )
  await page.getByRole('button', { name: 'Field note' }).click()
  await expect(page.getByText('Collected for this session')).toBeVisible()
})
