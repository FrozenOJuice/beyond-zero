import { expect, test } from '@playwright/test'
const stops = [
  ['Upper atmosphere', 'Trace the aurora'],
  ['Earth orbit', 'Set an orbit'],
  ['Earthrise', 'Turn the Moon'],
  ['Giant worlds', 'Explore the worlds'],
  ['Between stars', 'Follow a star'],
  ['Cosmic frontier', 'Read the light'],
] as const

test('traverses the live ascent, paints the sky, explores a ringed planet and returns to sea level', async ({
  page,
}) => {
  test.setTimeout(100000)
  const issues: string[] = [],
    media: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  page.on('request', (r) => {
    if (r.url().includes('/media/')) media.push(r.url())
  })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        options?: object,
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
  await expect(page.locator('.webgl canvas')).toBeVisible()
  expect(
    media.some((u) => /upper-sky|earth-orbit|stellar-cloud|worlds\//.test(u)),
  ).toBe(false)
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  await button('Ascend').click()
  await expect(button('Sample the clouds')).toBeVisible()
  for (const [name, poi] of stops) {
    await button('Ascend').click()
    await expect(button(poi)).toBeVisible({ timeout: 12000 })
    await expect
      .poll(() =>
        page.locator('.webgl canvas').evaluate((c) => {
          const image = document.createElement('canvas')
          image.width = 72
          image.height = 45
          const ctx = image.getContext('2d')!
          ctx.drawImage(c as HTMLCanvasElement, 0, 0, 72, 45)
          const pixels = ctx.getImageData(0, 0, 72, 45).data
          let light = 0
          for (let i = 0; i < pixels.length; i += 4)
            if (pixels[i]! + pixels[i + 1]! + pixels[i + 2]! > 100) light++
          return light
        }),
      )
      .toBeGreaterThan(18)
    if (name === 'Giant worlds') {
      await button(poi).click()
      await page.getByLabel('Visit a world').selectOption('6')
      await expect(page.getByText('Titan · Enceladus')).toBeVisible()
      await expect
        .poll(() => media.some((u) => u.endsWith('saturn-ring.webp')))
        .toBe(true)
      await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
        '5.2',
      )
      await button('Close study').click()
    }
  }
  await button('Reveal cosmic web').click()
  await expect(button('Show telescope field')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(button('Ascend')).toBeDisabled()
  await button('Descend').click()
  await expect(button('Follow a star')).toBeVisible({ timeout: 12000 })
  await page.keyboard.press('Home')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0', {
    timeout: 15000,
  })
  expect(issues).toEqual([])
})

test('all six studies support still rendering, keyboard controls and journal replay', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  for (const [name, point] of stops) {
    await button('Open journey map').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Travel to ' + name })
      .click()
    if (name === 'Between stars') {
      await page.getByLabel('Interstellar sightline').selectOption('Proxima b')
      await expect(
        page.getByRole('heading', { name: 'Proxima b.' }),
      ).toBeVisible()
    }
    await button(point).click()
    if (name === 'Giant worlds') {
      for (let i = 0; i < 9; i++)
        await page.getByLabel('Visit a world').selectOption(String(i))
      await button('Period').click()
      await expect(page.getByText('164.791 yr')).toBeVisible()
    } else if (name === 'Earthrise') {
      await button('Full').click()
      await expect(page.getByText('100% lit')).toBeVisible()
    } else {
      if (name === 'Earth orbit') {
        await button('GPS navigation').click()
        await expect(page.getByRole('slider')).toHaveValue('20200')
        await button('GOES weather').click()
        await expect(page.getByRole('slider')).toHaveValue('35786')
      }
      await page.getByRole('slider').press('End')
      const result: Record<string, string> = {
        'Upper atmosphere': 'Expanded oval',
        'Earth orbit': '1446.6 min',
        'Between stars': 'Black hole',
        'Cosmic frontier': 'Distance today',
      }
      await expect(
        page.getByText(result[name]!, { exact: true }).last(),
      ).toBeVisible()
    }
    await button('Close study').click()
  }
  await button('Reveal cosmic web').click()
  await expect(
    page.locator('.scene-plate[src^="data:image/png"]'),
  ).toBeVisible()
  await page.reload()
  await button('Field journal').click()
  await button('A month of light').click()
  await button('Turn the Moon').click()
  await expect(page.getByRole('slider', { name: /Lunar age/ })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('retains the web reconstruction and redshift instrument after a lost graphics context', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open journey map' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Travel to Cosmic frontier' })
    .click()
  await page
    .getByRole('button', { name: 'Read the light' })
    .waitFor({ timeout: 18000 })
  await page.getByRole('button', { name: 'Reveal cosmic web' }).click()
  const canLose = await page.locator('.webgl canvas').evaluate((el) => {
    const ext = (el as HTMLCanvasElement)
      .getContext('webgl2')
      ?.getExtension('WEBGL_lose_context')
    ext?.loseContext()
    return !!ext
  })
  test.skip(!canLose, 'Browser does not expose WebGL context-loss simulation')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(
    page.locator('.scene-plate[src^="data:image/png"]'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Read the light' }).click()
  await expect(page.getByText('11.09 Gly', { exact: true })).toBeVisible()
})
