import { expect, test } from '@playwright/test'

test('the vertical navigator jumps to nearby areas and either end of the route', async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const nearby = page.getByRole('navigation', { name: 'Nearby journey areas' })
  const current = nearby.getByRole('status')
  const all = nearby.getByRole('button', { name: 'All areas' })
  const dialog = page.getByRole('dialog', { name: 'Journey areas' })
  const meter = nearby.getByRole('button', { name: /Toggle .* instrument/ })
  const reef = nearby.getByRole('button', { name: 'Jump to Sunlit reef' })
  await expect(current).toHaveText('Open water')
  await expect(nearby.getByRole('button', { name: /^Jump to / })).toHaveCount(4)
  await expect(
    nearby.getByRole('button', { name: 'Jump to Lower atmosphere' }),
  ).toBeVisible()
  if (hasTouch) await reef.tap()
  else await reef.press('Enter')
  await expect(current).toHaveText('Sunlit reef')
  await expect(meter).toHaveText('−12 m')
  await expect(meter).toBeFocused()
  await expect(
    nearby.getByRole('button', { name: 'Jump to Shelf break' }),
  ).toBeVisible()

  await all.click()
  await expect(
    dialog.getByText('Stops follow the route. Spacing is illustrative.'),
  ).toHaveCount(0)
  await expect(
    dialog.getByRole('button', { name: 'Jump to Sunlit reef' }),
  ).toHaveAttribute('aria-current', 'location')
  await page.keyboard.press('Escape')
  await expect(all).toBeFocused()

  for (const [place, distance] of [
    ['Challenger Deep', '−10935 m'],
    ['International Space Station', '420 km'],
    ['Cosmic frontier', '46 Gly'],
    ['Open water', '+1.5 m'],
  ] as const) {
    await all.click()
    await dialog.getByRole('button', { name: 'Jump to ' + place }).click()
    await expect(dialog).toHaveCount(0)
    await expect(current).toHaveText(place)
    await expect(meter).toHaveText(distance)
    await expect(nearby.getByRole('button', { name: /^Jump to / })).toHaveCount(
      4,
    )
  }

  await page.getByRole('button', { name: 'Hide interface' }).click()
  await expect(nearby).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(nearby).toBeVisible()
})

test('area jumps travel continuously and scroll can interrupt them', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const nearby = page.getByRole('navigation', { name: 'Nearby journey areas' })
  const meter = nearby.getByRole('button', { name: /Toggle .* instrument/ })
  const world = page.locator('.water-world')
  await nearby.getByRole('button', { name: 'Jump to Sunlit reef' }).click()
  await expect
    .poll(async () => {
      const reading = await meter.textContent()
      return reading !== '+1.5 m' && reading !== '−12 m'
    })
    .toBe(true)
  await expect(meter).toHaveText('−12 m')

  await nearby.getByRole('button', { name: 'Jump to Shelf break' }).click()
  const depth = async () =>
    Number.parseFloat((await meter.textContent())!.replace('−', '-'))
  await expect.poll(depth).toBeLessThan(-15)
  await world.dispatchEvent('wheel', { deltaY: -1050 })
  const interrupted = await depth()
  await expect.poll(depth).toBeGreaterThan(interrupted)
  // Let the original flight's full duration elapse before checking its target.
  await page.waitForTimeout(2000)
  await expect(meter).not.toHaveText('−120 m')
})
