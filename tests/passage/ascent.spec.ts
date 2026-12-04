import { expect, test } from '@playwright/test'

test('the ascent retains its instruments, distance references and return path', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (/Shader Error|error linking program/i.test(msg.text()))
      errors.push(msg.text())
  })
  await page.goto('/')
  const world = page.locator('.water-world')
  const meter = page.locator('.meter')
  let q = 0
  async function travel(next: number) {
    await world.dispatchEvent('wheel', { deltaY: (q - next) / 0.00209 })
    q = next
  }
  await meter.click()
  for (const [next, title, reading] of [
    [22, 'A magnetic sky', '150 km'],
    [32, 'Falling around Earth', '420 km'],
    [46, 'A month of light', '384,400 km'],
    [66, 'Atlas of worlds', '5.2 AU'],
    [84, 'The lives of stars', '4.24 ly'],
    [112, 'The age of light', '46 Gly'],
  ] as const) {
    await travel(next)
    await expect(meter).toHaveText(reading)
    await page.getByRole('button', { name: title }).click()
    await expect(page.locator('#study-title')).toHaveText(title)
    if (next === 66) {
      await page.getByLabel('Visit a world').selectOption({ label: 'Saturn' })
      await expect(page.locator('.study')).toContainText('Titan')
    } else {
      const slider = page.locator('#space-control')
      await slider.press('End')
      const value = await slider.inputValue()
      await page.getByRole('button', { name: 'Journal & source' }).click()
      await expect(
        page.getByRole('dialog').getByRole('link').first(),
      ).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(slider).toHaveValue(value)
    }
    await page.getByRole('button', { name: 'Close study' }).click()
  }
  await world.locator('canvas').dispatchEvent('webglcontextlost')
  await expect(world).toHaveCSS('background-image', /galaxy-field.webp/)
  await travel(46)
  await expect(world).toHaveCSS('background-image', /moonrise.webp/)
  await travel(-2)
  await expect(page.locator('.water-zone')).toHaveText('Sunlit reef')
  expect(errors).toEqual([])
})
