import { expect, test } from '@playwright/test'

test('the loaded documentary keeps its educational controls when subsequent scripts cannot download', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  await expect(button('Trace the swell')).toBeVisible()
  await page.route('**/assets/*.js', (route) =>
    route.abort('internetdisconnected'),
  )
  for (const [place, point] of [
    ['Challenger Deep', 'Sound the trench'],
    ['Earthrise', 'Turn the Moon'],
  ] as const) {
    await button('Open journey map').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Travel to ' + place, exact: true })
      .click()
    await button(point).click()
    await page.locator('.study').getByRole('slider').press('End')
    await button('Journal & source').click()
    await expect(
      page.getByRole('dialog').getByRole('link').first(),
    ).toHaveAttribute('href', /^https:\/\//)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
  }
  await button('Field journal').click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'Reading history' }),
  ).toHaveAttribute('aria-pressed', 'true')
})
