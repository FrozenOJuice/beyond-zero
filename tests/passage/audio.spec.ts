import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

interface ListeningWindow extends Window {
  output?: AnalyserNode
}

async function peakLevel(page: Page) {
  return page.evaluate(() => {
    const probe = (window as ListeningWindow).output
    if (!probe) return -1
    const samples = new Float32Array(probe.fftSize)
    probe.getFloatTimeDomainData(samples)
    return samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0)
  })
}

test('the live mix goes silent in the upper atmosphere in both directions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    Object.defineProperty(AudioNode.prototype, 'connect', {
      value: function (this: AudioNode, ...args: unknown[]) {
        if (args[0] === this.context.destination) {
          const probe = this.context.createAnalyser()
          ;(window as ListeningWindow).output = probe
          Reflect.apply(connect, this, [probe])
        }
        return Reflect.apply(connect, this, args)
      },
    })
  })

  await page.goto('/')
  const world = page.locator('.water-world')
  const region = page.locator('.water-zone')
  const settings = page.getByRole('button', { name: 'Settings' })
  const ocean = page.getByRole('checkbox', { name: 'Ocean audio' })
  const score = page.getByRole('checkbox', { name: 'Space audio' })
  const volume = page.getByRole('slider', { name: 'Volume' })
  const level = () => peakLevel(page)
  let position = 0
  async function travel(next: number, expected: string) {
    await world.dispatchEvent('wheel', { deltaY: (position - next) / 0.00209 })
    position = next
    await expect(region).toHaveText(expected)
  }

  await settings.click()
  await expect(ocean).not.toBeChecked()
  await expect(volume).toHaveValue('100')
  expect(await level()).toBe(-1)
  await ocean.check()
  await expect(score).not.toBeChecked()
  await page.keyboard.press('Escape')
  await expect.poll(level).toBeGreaterThan(0.0001)

  await travel(16, 'Upper atmosphere')
  await expect.poll(level).toBe(0)
  await travel(30, 'Earth orbit')
  await expect.poll(level).toBe(0)

  await settings.click()
  await score.check()
  await ocean.uncheck()
  await expect.poll(level).toBeGreaterThan(0.0001)
  await volume.press('Home')
  await expect(volume).toHaveValue('0')
  await expect.poll(level).toBe(0)
  await volume.fill('35')
  await page.keyboard.press('Escape')
  await expect.poll(level).toBeGreaterThan(0.0001)
  await travel(112, 'Cosmic frontier')
  await expect.poll(level).toBeGreaterThan(0.0001)
  await travel(22, 'Upper atmosphere')
  await expect.poll(level).toBe(0)
  await travel(8, 'Lower atmosphere')
  await expect.poll(level).toBe(0)
  await settings.click()
  await ocean.check()
  await page.keyboard.press('Escape')
  await expect.poll(level).toBeGreaterThan(0.0001)
  await travel(-92, 'Challenger Deep')
  await expect.poll(level).toBeGreaterThan(0.0001)

  await page.reload()
  expect(await level()).toBe(-1)
  await settings.click()
  await expect(ocean).toBeChecked()
  await expect(score).toBeChecked()
  await expect(volume).toHaveValue('35')
  await expect.poll(level).toBeGreaterThan(0.0001)
})
