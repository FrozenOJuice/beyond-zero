import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
})

test('a first visit can browse every place, inspect evidence and resume the same sample', async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  await button('Field journal').click()
  const places = page.getByLabel('Environment', { exact: true })
  await expect(places.locator('option')).toHaveCount(13)
  await places.selectOption('air')
  await button('A sky in motion').click()
  const note = page.getByRole('dialog')
  await expect(note.getByText('Scientific model')).toBeVisible()
  await expect(
    note.getByRole('link', { name: /Standard Atmosphere/ }),
  ).toHaveAttribute('target', '_blank')
  await button('Journal index').click()
  await expect(places).toHaveValue('air')
  await button('Visit Cloud sea').click()
  await button('Sample the clouds').click()
  const sceneProbe = page.getByRole('slider', {
    name: 'Sample the cloud column',
  })
  await sceneProbe.press('End')
  const probe = page.getByRole('slider', { name: /Probe altitude/ })
  await expect(probe).toHaveValue('3000')
  await expect(page.getByText('0.91 kg/m³')).toBeVisible()
  await button('Journal & source').click()
  await button('Sample the clouds').click()
  await expect(probe).toHaveValue('3000')
  await expect(page.getByLabel('Elevation', { exact: true })).toHaveText(
    '+3,000',
  )
  await button('Close study').click()
  await button('Field journal').click()
  await expect(button('Reading history')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await button('A sky in motion').click()
  await button('Journal index').click()
  await expect(button('Reading history')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('direct lunar geometry agrees with the phase presets and the two arrivals link across sea level', async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  async function visit(place: string) {
    await button('Open journey map').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Travel to ' + place, exact: true })
      .click()
  }
  await visit('Earthrise')
  await button('Turn the Moon').click()
  const diagram = page.locator('.moon-orbit-input')
  const box = (await diagram.boundingBox())!
  const position = { x: box.width * 0.13, y: box.height * 0.49 }
  if (test.info().project.use.hasTouch) await diagram.tap({ position })
  else await diagram.click({ position })
  await expect(page.getByText('100% lit')).toBeVisible()
  await button('First quarter').click()
  await expect(page.getByText('50% lit')).toBeVisible()
  await button('Close study').click()
  await visit('Challenger Deep')
  const conditions = page.getByText('Water conditions', { exact: true })
  await conditions.click()
  await expect(page.getByText(/Pressure 113.0 MPa/)).toBeVisible()
  await conditions.click()
  await button('Explore the clouds').click()
  await expect(button('Sample the clouds')).toBeVisible()
  await visit('Cosmic frontier')
  await button('Explore the reef').click()
  await expect(button('Follow the light')).toBeVisible()
  await visit('Cosmic frontier')
  await button('Return to sea level').click()
  await expect(button('Trace the swell')).toBeVisible()
})
