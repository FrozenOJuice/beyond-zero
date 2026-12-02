import { expect, test } from '@playwright/test'

interface ListeningWindow extends Window {
  output?: AnalyserNode
}

test('listening starts by choice, vacuum is silent, and the score preference survives a visit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    Object.defineProperty(AudioNode.prototype, 'connect', {
      value: function (this: AudioNode, ...args: unknown[]) {
        if (args[0] === this.context.destination) {
          const output = this.context.createAnalyser()
          ;(window as ListeningWindow).output = output
          Reflect.apply(connect, this, [output])
        }
        return Reflect.apply(connect, this, args)
      },
    })
  })
  const level = () =>
    page.evaluate(() => {
      const probe = (window as ListeningWindow).output
      if (!probe) return -1
      const data = new Float32Array(probe.fftSize)
      probe.getFloatTimeDomainData(data)
      return data.reduce((peak, x) => Math.max(peak, Math.abs(x)), 0)
    })
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await expect(button('Turn sound on')).toHaveAttribute('aria-pressed', 'false')
  expect(await level()).toBe(-1)
  await button('Turn sound on').click()
  await expect.poll(level).toBeGreaterThan(0.0001)
  await button('Ascend').click()
  await button('Ascend').click()
  await expect(button('Trace the aurora')).toBeVisible()
  await expect.poll(level).toBe(0)
  await button('Reduced motion').click()
  await page.getByRole('checkbox', { name: /Original space score/ }).check()
  await expect.poll(level).toBeGreaterThan(0.0001)
  await button('Close panel').click()
  await page.reload()
  await expect(button('Turn sound off')).toHaveAttribute(
    'aria-description',
    'Sound ready',
  )
  expect(await level()).toBe(-1)
  await page.keyboard.press('Tab')
  await expect.poll(level).toBeGreaterThan(0.0001)
  await button('Reduced motion').click()
  await expect(
    page.getByRole('checkbox', { name: /Original space score/ }),
  ).toBeChecked()
  await button('Close panel').click()
  await button('Turn sound off').click()
  await page.reload()
  await expect(button('Turn sound on')).toHaveAttribute('aria-pressed', 'false')
  expect(await level()).toBe(-1)
})

test('a browser without Web Audio keeps the journey usable and the sound switch muted', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined })
  })
  await page.goto('/')
  const sound = page.getByRole('button', { name: 'Turn sound on' })
  await sound.click()
  await expect(
    page.getByText('Audio is unavailable in this browser.'),
  ).toBeVisible()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Descend', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Follow the light' }),
  ).toBeVisible()
})
