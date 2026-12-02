import { expect, test } from '@playwright/test'

test('an interrupted graphics download preserves the journal and can be retried from sea level', async ({
  page,
}) => {
  let blocked = 0
  const chunk = '**/assets/Scene-*.js'
  await page.route(chunk, (request) => {
    blocked++
    return request.abort('internetdisconnected')
  })
  await page.goto('/')
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  await expect.poll(() => blocked).toBeGreaterThan(0)
  await button('Field journal').click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'Reading history' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await button('Adaptive quality').click()
  const reload = button('Reload at sea level to download live graphics')
  await expect(reload).toBeVisible()
  await page.unroute(chunk)
  await Promise.all([page.waitForEvent('load'), reload.click()])
  await expect(page.locator('main')).toHaveAttribute(
    'data-environment',
    'surface',
  )
  await expect(button('Trace the swell')).toBeVisible()
  await expect(page.locator('.webgl canvas')).toBeVisible({ timeout: 20_000 })
  await expect
    .poll(() =>
      page.locator('.webgl canvas').evaluate((el) => {
        const gl = (el as HTMLCanvasElement).getContext('webgl2')
        return !!gl && gl.drawingBufferWidth > 0 && !gl.isContextLost()
      }),
    )
    .toBe(true)
})
