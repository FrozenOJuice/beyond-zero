import { expect, test, type Page } from '@playwright/test'
import axe from 'axe-core'

interface AuditWindow extends Window {
  reefBuffers: Set<WebGLBuffer>
}

function jumpTo(page: Page, place: string) {
  return page
    .getByRole('dialog', { name: 'Journey areas' })
    .getByRole('button', { name: 'Jump to ' + place + ' ' })
    .click()
}

test('shallow studies respond to their probes and keep settings during a source detour', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const instrument = page.getByRole('button', { name: /Toggle .* instrument/ })
  await instrument.click()
  for (const [place, title, low, high, figure] of [
    ['Open water', 'Wind and swell', '0', '12', '.wave-figure'],
    ['Sunlit reef', 'Underwater spectrum', '0', '12', '.spectrum'],
    ['Lower atmosphere', 'Atmospheric sounding', '0', '3000', '.sounding'],
  ]) {
    if (place !== 'Open water') {
      await page.getByRole('button', { name: 'All areas' }).click()
      await jumpTo(page, place!)
    }
    const trigger = page.getByRole('button', { name: title })
    await trigger.click()
    const study = page.getByRole('region', { name: title })
    const probe = study.getByRole('slider')
    await expect(probe).toBeFocused()
    await probe.press('Home')
    await expect(probe).toHaveValue(low!)
    const before = await study.locator(figure!).innerHTML()
    await probe.press('End')
    await expect(probe).toHaveValue(high!)
    expect(await study.locator(figure!).innerHTML()).not.toBe(before)
    await study.getByRole('button', { name: 'Journal & source' }).click()
    const source = page.getByRole('dialog', { name: title })
    await expect(source.getByRole('link').first()).toHaveAttribute(
      'href',
      /^https:\/\//,
    )
    await page.keyboard.press('Escape')
    await expect(probe).toHaveValue(high!)
    await study.getByRole('button', { name: 'Close study' }).click()
    await expect(trigger).toBeFocused()
  }
})

test('the journal opens every place, retains sources, and replays a study', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const opener = page.getByRole('button', { name: 'Field journal' })
  const dialog = page.getByRole('dialog', { name: 'Field journal' })
  await opener.click()
  const environment = dialog.getByLabel('Environment')
  await expect(environment.locator('option')).toHaveCount(13)
  await environment.selectOption('moon')
  await dialog.getByRole('button', { name: 'A month of light' }).click()
  await expect(dialog).toContainText('Scientific model')
  await expect(dialog).toContainText('Artistic reconstruction')
  await expect(dialog.getByRole('link').first()).toBeVisible()
  await expect(dialog).toContainText('In your reading history')
  await dialog.getByRole('button', { name: 'Turn the Moon' }).click()
  await expect(page.locator('.water-zone')).toHaveText('Lunar passage')
  await expect(
    page.getByRole('region', { name: 'A month of light' }),
  ).toBeVisible()
  await page.reload()
  await expect(page.locator('.water-zone')).toHaveText('Open water')
  await opener.click()
  await dialog.getByRole('button', { name: 'Reading history' }).click()
  await expect(
    dialog.getByRole('button', { name: 'A month of light' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
})

test('field notes and settings remain usable when graphics and storage are unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const denied = () => {
      throw new DOMException('Unavailable in this test', 'SecurityError')
    }
    for (const key of ['indexedDB', 'sessionStorage', 'localStorage']) {
      Object.defineProperty(window, key, { get: denied })
    }
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        ...options: unknown[]
      ) {
        return type.includes('webgl')
          ? null
          : Reflect.apply(getContext, this, [type, ...options])
      },
    })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(
    page.getByRole('button', { name: 'Retry live graphics' }),
  ).toBeVisible()
  await expect(
    page.getByRole('checkbox', { name: 'Ocean audio' }),
  ).not.toBeChecked()
  await page.keyboard.press('Escape')
  const opener = page.getByRole('button', { name: 'Field journal' })
  const dialog = page.getByRole('dialog', { name: 'Field journal' })
  await opener.click()
  await dialog.getByRole('button', { name: 'Wind and swell' }).click()
  await expect(dialog).toContainText('In this session’s reading history')
  await page.keyboard.press('Escape')
  await opener.click()
  await dialog.getByRole('button', { name: 'Reading history' }).click()
  await expect(
    dialog.getByRole('button', { name: 'Wind and swell' }),
  ).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('graphics retry recovers an interrupted module download at the current position', async ({
  page,
}) => {
  const chunk = '**/assets/World-*.js'
  await page.route(chunk, (route) => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Jump to Sunlit reef' }).click()
  await expect(page.locator('.water-world')).toHaveCSS(
    'background-image',
    /reef.webp/,
  )
  await page.getByRole('button', { name: 'Settings' }).click()
  const retry = page.getByRole('button', { name: 'Retry live graphics' })
  await expect(retry).toBeVisible()
  await page.unroute(chunk)
  await retry.click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('.meter')).toHaveText('−12 m')
  await expect(page).not.toHaveURL(/graphics-retry/)
})

test('a failed required texture switches to the fallback and can be retried', async ({
  page,
}) => {
  const texture = '**/assets/marine-bank-*.png'
  await page.route(texture, (route) => route.abort())
  await page.goto('/')
  await page.getByRole('button', { name: 'Settings' }).click()
  const retry = page.getByRole('button', { name: 'Retry live graphics' })
  await expect(retry).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.unroute(texture)
  await retry.click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('.meter')).toHaveText('+1.5 m')
})

test('controls fit the viewport after resize and the journal keeps modal focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const journal = page.getByRole('button', { name: 'Field journal' })
  const dialog = page.getByRole('dialog', { name: 'Field journal' })
  const map = page.getByRole('navigation', { name: 'Nearby journey areas' })
  await page.addScriptTag({ content: axe.source })
  async function checkAccessibility() {
    const violations = await page.evaluate(async () => {
      const reporter = (window as unknown as { axe: typeof axe }).axe
      const result = await reporter.run({
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      })
      return result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((node) => node.target),
      }))
    })
    expect(violations).toEqual([])
  }
  for (const [width, height] of [
    [1440, 900],
    [820, 1180],
    [320, 568],
    [568, 320],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(journal).toBeInViewport({ ratio: 1 })
    await expect(map).toBeInViewport({ ratio: 1 })
    await journal.focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeInViewport({ ratio: 1 })
    await expect(
      dialog.getByRole('heading', { name: 'Field journal' }),
    ).toBeFocused()
    await page.keyboard.press('Tab')
    // WebKit's default keyboard settings can focus the select before buttons.
    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBe(true)
    if (width === 320) await checkAccessibility()
    await page.keyboard.press('Escape')
    await expect(journal).toBeFocused()
  }
  await checkAccessibility()
})

test('returning from deep water releases the old reef particle buffer', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const buffers = new Set<WebGLBuffer>()
    ;(window as unknown as AuditWindow).reefBuffers = buffers
    const prototype = WebGL2RenderingContext.prototype
    const { bufferData, deleteBuffer } = prototype
    Object.defineProperty(prototype, 'bufferData', {
      value: function (
        this: WebGL2RenderingContext,
        target: number,
        data: unknown,
        ...args: unknown[]
      ) {
        // The reef particle positions are 1,100 xyz float32 triples.
        if (
          target === this.ARRAY_BUFFER &&
          data instanceof Float32Array &&
          data.length === 3300
        ) {
          const buffer = this.getParameter(
            this.ARRAY_BUFFER_BINDING,
          ) as WebGLBuffer | null
          if (buffer) buffers.add(buffer)
        }
        return Reflect.apply(bufferData, this, [target, data, ...args])
      },
    })
    Object.defineProperty(prototype, 'deleteBuffer', {
      value: function (this: WebGL2RenderingContext, buffer: WebGLBuffer) {
        buffers.delete(buffer)
        return Reflect.apply(deleteBuffer, this, [buffer])
      },
    })
  })
  await page.goto('/')
  const count = () =>
    page.evaluate(() => (window as unknown as AuditWindow).reefBuffers.size)
  await expect.poll(count).toBe(1)
  const areas = page.getByRole('button', { name: 'All areas' })
  for (let pass = 0; pass < 3; pass++) {
    await areas.click()
    await jumpTo(page, 'Challenger Deep')
    await expect.poll(count).toBe(0)
    await areas.click()
    await jumpTo(page, 'Open water')
    await expect.poll(count).toBe(1)
  }
})
