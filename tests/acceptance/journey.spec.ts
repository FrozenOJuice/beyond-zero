import { expect, test, type Page } from '@playwright/test'
import axe from 'axe-core'

const stops = [
  ['Sea level', 'Trace the swell'],
  ['Sunlit reef', 'Follow the light'],
  ['Twilight zone', 'Track the migration'],
  ['Midnight zone', 'Observe living light'],
  ['The abyss', 'Revisit the whale fall'],
  ['Challenger Deep', 'Sound the trench'],
  ['Cloud sea', 'Sample the clouds'],
  ['Upper atmosphere', 'Trace the aurora'],
  ['Earth orbit', 'Set an orbit'],
  ['Earthrise', 'Turn the Moon'],
  ['Giant worlds', 'Explore the worlds'],
  ['Between stars', 'Follow a star'],
  ['Cosmic frontier', 'Read the light'],
] as const

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true })

async function visit(page: Page, place: string) {
  await button(page, 'Open journey map').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Travel to ' + place, exact: true })
    .click()
}

async function scan(page: Page, label: string) {
  const issues = await page.evaluate(async () => {
    const engine = (window as unknown as { axe: typeof axe }).axe
    const report = await engine.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
    })
    return report.violations.map((v) => ({
      rule: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        issue: n.failureSummary,
      })),
    }))
  })
  expect.soft(issues, label).toEqual([])
}

test('all thirteen destinations expose operable studies and source notes in reduced motion', async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  // Run the full color/DOM scans in Blink and WebKit. Firefox separately scans
  // the dialogs and runs every instrument without the scanner in the scene.
  const auditScene = browserName !== 'firefox'
  if (auditScene) await page.evaluate(axe.source)
  await page.evaluate(() => document.fonts.ready)
  for (const [place, point] of stops) {
    await test.step(place, async () => {
      if (place !== 'Sea level') await visit(page, place)
      const marker = button(page, point)
      await expect(marker).toBeVisible()
      if (auditScene) await scan(page, place)
      await marker.press('Enter')
      const panel = page.locator('.study')
      await expect(panel.getByRole('heading')).toBeVisible()
      if (place === 'Giant worlds') {
        await panel.getByRole('combobox').selectOption('6')
        await button(page, 'Period').click()
        await expect(button(page, 'Period')).toHaveAttribute(
          'aria-pressed',
          'true',
        )
      } else if (place === 'Midnight zone' || place === 'The abyss') {
        const choice = button(
          page,
          place === 'Midnight zone' ? 'Defence' : 'First months',
        )
        await choice.press('Enter')
        await expect(choice).toHaveAttribute('aria-pressed', 'true')
      } else {
        const slider = panel.getByRole('slider')
        await slider.press('Home')
        const first = await slider.inputValue()
        await slider.press('ArrowRight')
        await expect(slider).not.toHaveValue(first)
      }
      if (auditScene) await scan(page, place + ' study')
      await button(page, 'Journal & source').click()
      const note = page.getByRole('dialog')
      await expect(note.getByRole('link').first()).toHaveAttribute(
        'href',
        /^https:\/\//,
      )
      if (auditScene && place === 'Sea level') await scan(page, 'Evidence note')
      await page.keyboard.press('Escape')
      await expect(note).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(marker).toBeFocused()
    })
  }
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('keyboard dialogs, rotated viewports and unobstructed mode retain usable focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(axe.source)
  await button(page, 'Field journal').focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName('Field journal')
  await scan(page, 'Journal')
  await page.keyboard.press('Tab')
  // The browser may place keyboard focus in its own chrome. Modal content
  // remains the only interactive document subtree until the dialog closes.
  expect(
    await page.evaluate(() => {
      const focused = document.activeElement
      return focused === document.body || !!focused?.closest('dialog')
    }),
  ).toBe(true)
  await page.keyboard.press('Escape')
  await expect(button(page, 'Field journal')).toBeFocused()
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 844, height: 390 },
    { width: 820, height: 1180 },
  ]) {
    await page.setViewportSize(viewport)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    await button(page, 'Open journey map').click()
    await expect(dialog.getByRole('button', { name: /Travel to/ })).toHaveCount(
      13,
    )
    if (viewport.width === 320) {
      await scan(page, 'Narrow map')
      await dialog
        .getByRole('button', { name: 'Travel to Challenger Deep', exact: true })
        .click()
      const point = await button(page, 'Sound the trench').boundingBox()
      const heading = await page
        .getByRole('heading', { name: 'Challenger Deep.' })
        .boundingBox()
      expect(point).toBeTruthy()
      expect(heading).toBeTruthy()
      expect(point!.y + point!.height).toBeLessThanOrEqual(heading!.y)
      await button(page, 'Open journey map').click()
    }
    await dialog
      .getByRole('button', { name: 'Travel to Sunlit reef', exact: true })
      .click()
    await button(page, 'Follow the light').click()
    await page.locator('.study').getByRole('slider').press('End')
    await button(page, 'Journal & source').click()
    await expect(dialog.getByRole('link').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await button(page, 'Hide interface').press('Enter')
    await expect(button(page, 'Restore interface')).toBeFocused()
    await page.keyboard.press('Home')
    await page.keyboard.press('Escape')
    await expect(button(page, 'Hide interface')).toBeFocused()
    await expect(page.getByLabel('Elevation', { exact: true })).toHaveText('0')
  }
  await button(page, 'Reduced motion').click()
  await scan(page, 'Settings')
})

test('blocked persistence, unavailable audio and interrupted imagery leave studies usable', async ({
  page,
}) => {
  let aborted = 0
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    for (const api of ['localStorage', 'sessionStorage', 'indexedDB']) {
      Object.defineProperty(window, api, {
        get() {
          throw new DOMException('Disabled by visitor', 'SecurityError')
        },
      })
    }
    Object.defineProperty(window, 'AudioContext', { value: undefined })
  })
  await page.route('**/media/reef.webp', async (route) => {
    if (aborted++ === 0) await route.abort('failed')
    else await route.continue()
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await button(page, 'Turn sound on').click()
  await expect(button(page, 'Turn sound on')).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await button(page, 'Descend').click()
  await button(page, 'Follow the light').click()
  await button(page, 'Journal & source').click()
  await expect(page.getByRole('dialog').getByRole('link').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect
    .poll(() =>
      page
        .locator('img[src="/media/reef.webp"]')
        .evaluateAll((images) =>
          images.some((img) => (img as HTMLImageElement).naturalWidth > 0),
        ),
    )
    .toBe(true)
  expect(aborted).toBeGreaterThan(1)
  expect(errors).toEqual([])
})

test('crosses both sides of the horizon and recovers after a lost graphics context', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  await button(page, 'Ascend').click()
  await expect(button(page, 'Sample the clouds')).toBeVisible({
    timeout: 15000,
  })
  await page.keyboard.press('Home')
  await expect(button(page, 'Trace the swell')).toBeVisible({ timeout: 15000 })
  await button(page, 'Descend').click()
  await expect(button(page, 'Follow the light')).toBeVisible({ timeout: 15000 })
  const hadContext = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('.webgl canvas')
    return !!canvas?.getContext('webgl2')
  })
  if (hadContext) {
    const lost = await page.locator('.webgl canvas').evaluate((canvas) => {
      const extension = (canvas as HTMLCanvasElement)
        .getContext('webgl2')
        ?.getExtension('WEBGL_lose_context')
      extension?.loseContext()
      return !!extension
    })
    expect(lost).toBe(true)
    await expect(page.locator('.webgl canvas')).toHaveCount(0)
  }
  testInfo.annotations.push({
    type: 'render path',
    description: hadContext
      ? 'WebGL context lost during reef visit'
      : 'Browser selected still imagery',
  })
  await button(page, 'Follow the light').click()
  await page.locator('.study').getByRole('slider').press('End')
  await expect(button(page, 'Journal & source')).toBeVisible()
  await page.keyboard.press('Escape')
  if (hadContext) {
    await button(page, 'Adaptive quality').click()
    await button(page, 'Retry live rendering').click()
    await button(page, 'Close panel').click()
    await expect(page.locator('.webgl canvas')).toBeVisible()
  }
})
