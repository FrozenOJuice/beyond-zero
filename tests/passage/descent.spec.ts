import { expect, test } from '@playwright/test'
import { lowestTravel, stationAtDepth } from '../../src/ocean/transect'

test('deep instruments, lighting and fallback follow one reversible route', async ({
  page,
}) => {
  test.setTimeout(100_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (/Shader Error|error linking program/i.test(message.text()))
      errors.push(message.text())
  })
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible()
  const world = page.locator('.water-world')
  const meter = page.getByRole('button', { name: 'Toggle depth instrument' })
  let position = 0
  async function travel(to: number) {
    await world.dispatchEvent('wheel', {
      deltaY: (position - to) / (0.19 * 0.011),
    })
    position = to
  }
  await travel(-10 - stationAtDepth(600))
  await expect(page.locator('.water-zone')).toHaveText('Twilight zone')
  await meter.click()
  await page.getByRole('button', { name: 'The daily ascent' }).click()
  await page.locator('#migration-hour').press('Home')
  await page.getByRole('button', { name: /Journal & source/ }).click()
  await expect(page.getByRole('dialog')).toContainText('MBARI')
  await page.keyboard.press('Escape')
  await expect(page.locator('#migration-hour')).toHaveValue('0')
  await page.getByRole('button', { name: 'Close study' }).click()
  await travel(-10 - stationAtDepth(2200))
  await page.getByLabel('Survey light').uncheck()
  await page.getByLabel('Survey light').check()
  await page.getByRole('button', { name: 'Signals in the dark' }).click()
  await page.getByRole('button', { name: 'Defence' }).click()
  await page.getByRole('button', { name: 'Release a decoy' }).click()
  await page.getByRole('button', { name: 'Close study' }).click()
  await travel(-10 - stationAtDepth(4500))
  await page.getByRole('button', { name: 'After the fall' }).click()
  await page.getByRole('button', { name: 'First months' }).click()
  await expect(page.locator('.study-result')).toContainText('Soft tissue')
  await page.getByRole('button', { name: 'Close study' }).click()
  await travel(lowestTravel)
  await expect(page.locator('.water-zone')).toHaveText('Challenger Deep')
  await expect(meter).toContainText('10935')
  await page.getByRole('button', { name: 'The weight of water' }).click()
  await expect(page.locator('.study-result')).toContainText('113.0 MPa')
  await page.locator('#pressure-depth').press('Home')
  await expect(page.locator('.study-result')).toContainText('0.1 MPa')
  await page.getByRole('button', { name: 'Close study' }).click()
  await world.locator('canvas').dispatchEvent('webglcontextlost')
  await expect(world).toHaveCSS('background-image', /hadal.webp/)
  await travel(-10 - stationAtDepth(600))
  await expect(world).toHaveCSS('background-image', /twilight.webp/)
  await page.keyboard.press('Home')
  await expect(meter).toHaveText('+1.5 m')
  expect(errors).toEqual([])
})
