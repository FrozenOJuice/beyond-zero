import { expect, test, type Page } from '@playwright/test'

// Compare adjacent views of the running renderer. Downsampling averages over
// wave glints while retaining the large jump caused by a rearward cloud hit.
async function sampleView(page: Page) {
  const frame = await page.locator('canvas').screenshot({ type: 'jpeg' })
  return page.evaluate(async (jpeg) => {
    const image = new Image()
    image.src = 'data:image/jpeg;base64,' + jpeg
    await image.decode()
    const sample = document.createElement('canvas')
    sample.width = 32
    sample.height = 20
    const ctx = sample.getContext('2d')!
    ctx.drawImage(image, 0, 0, sample.width, sample.height)
    return Array.from(
      ctx.getImageData(0, 0, sample.width, sample.height).data,
    ).filter((_, i) => i % 4 !== 3)
  }, frame.toString('base64'))
}

test('looking away from the cloud bank stays continuous across its altitude bounds', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  await page.waitForLoadState('networkidle')
  const { width, height } = page.viewportSize()!
  const travelCoordinate = (meters: number) =>
    2 * Math.log1p((meters - 1.5) / 7)
  const travel = async (from: number, to: number) => {
    await canvas.dispatchEvent('wheel', {
      deltaY: (travelCoordinate(from) - travelCoordinate(to)) / (0.011 * 0.19),
    })
    await expect(page.locator('.meter')).toHaveText('+' + Math.round(to) + ' m')
  }

  for (const [below, above, lookUp] of [
    [144, 146, false],
    [564, 566, true],
  ] as const) {
    await page.keyboard.press('Home')
    await travel(1.5, below)
    const startY = lookUp ? height * 0.1 : height * 0.85
    await page.mouse.move(width * 0.65, startY)
    await page.mouse.down()
    await page.mouse.move(width * 0.65, startY + (lookUp ? 430 : -430))
    await page.mouse.up()
    const before = await sampleView(page)
    await travel(below, above)
    const after = await sampleView(page)
    expect(Math.max(...before) - Math.min(...before)).toBeGreaterThan(20)
    const difference = before.reduce(
      (sum, value, i) => sum + Math.abs(value - after[i]!),
      0,
    )
    expect(
      difference / before.length,
      'mean RGB change across ' + above + ' m',
    ).toBeLessThan(6)
  }
})
