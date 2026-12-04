import { expect, test } from '@playwright/test'
test('travel reverses, the instrument follows the camera and settings preserve position', async ({
  page,
}) => {
  const shaderErrors: string[] = []
  page.on('console', (message) => {
    if (
      /Shader Error|shader is not compiled|error linking program/i.test(
        message.text(),
      )
    ) {
      shaderErrors.push(message.text())
    }
  })
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible()
  await page.keyboard.down('ArrowDown')
  await expect(page.locator('.water-zone')).toHaveText('Sunlit reef')
  await page.keyboard.up('ArrowDown')
  await page.getByRole('button', { name: 'Toggle depth instrument' }).click()
  await expect(
    page.getByText('Elevation relative to mean sea level'),
  ).toBeVisible()
  await page.keyboard.down('ArrowUp')
  await expect(page.locator('.water-zone')).toHaveText('Lower atmosphere', {
    timeout: 12000,
  })
  await page.keyboard.up('ArrowUp')
  expect(shaderErrors).toEqual([])
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page.getByLabel('Still imagery')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Retry live graphics' }),
  ).toHaveCount(0)
  await page.getByLabel('Reduced motion').check()
  await page.keyboard.press('Escape')
  await expect(page.locator('canvas')).toBeVisible()
  await page.getByRole('button', { name: 'Hide interface' }).click()
  await expect(page.locator('.water-world')).toBeFocused()
  await page.keyboard.press('Home')
  await page.keyboard.press('Escape')
  await expect(page.locator('.meter')).toContainText('+1.5 m')
})
test('viewing mode clears the screen and reveals the restore control on demand', async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const hide = page.getByRole('button', { name: 'Hide interface' })
  const restore = page.getByRole('button', { name: 'Restore interface' })
  const world = page.locator('.water-world')
  await hide.click()
  await expect(restore).toHaveCSS('opacity', '0')
  await expect(restore).toHaveCSS('pointer-events', 'none')
  await expect(world).toHaveCSS('cursor', 'none')
  await world.dispatchEvent('wheel', { deltaY: 40 })
  await expect(restore).toHaveCSS('opacity', '0')
  await expect(world).toHaveCSS('cursor', 'none')

  if (hasTouch) await world.tap({ position: { x: 100, y: 100 } })
  else await world.hover({ position: { x: 100, y: 100 } })
  await expect(restore).not.toHaveCSS('opacity', '0')
  await expect(world).toHaveCSS('cursor', 'grab')
  await restore.click()
  await expect(hide).toBeFocused()

  await hide.press('Enter')
  await expect(restore).toHaveCSS('opacity', '0')
  await page.keyboard.press('Tab')
  await expect(restore).toBeFocused()
  await expect(restore).not.toHaveCSS('opacity', '0')
  await page.keyboard.press('Escape')
  await expect(hide).toBeFocused()
})
test('a lost graphics context leaves travel operable and can be restarted', async ({
  page,
}) => {
  await page.goto('/')
  await page.waitForFunction(
    () => !!document.querySelector('canvas')?.getContext('webgl2'),
  )
  await page
    .locator('canvas')
    .evaluate((c) =>
      (c as HTMLCanvasElement)
        .getContext('webgl2')!
        .getExtension('WEBGL_lose_context')!
        .loseContext(),
    )
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByRole('button', { name: 'Descend' }).click()
  await expect(page.locator('.meter')).not.toContainText('+1.5 m')
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Retry live graphics' }).click()
  await expect(page.locator('canvas')).toBeVisible()
})
