import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

const externalOrigin = process.env.BZ_ACCEPTANCE_ORIGIN

export default defineConfig({
  testDir:
    process.env.BZ_RELEASE_V1 === '1'
      ? './tests/acceptance'
      : './tests/passage',
  outputDir: join(tmpdir(), 'beyond-zero-acceptance-results'),
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL: externalOrigin ?? 'http://127.0.0.1:4187',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium-desktop',
      testIgnore: '**/live.spec.ts',
      use: {
        browserName: 'chromium',
        viewport: { width: 1440, height: 900 },
        launchOptions: {
          args:
            process.platform === 'darwin'
              ? ['--enable-gpu', '--use-angle=metal']
              : [],
        },
      },
    },
    {
      name: 'firefox-tablet',
      use: {
        browserName: 'firefox',
        viewport: { width: 820, height: 1180 },
        hasTouch: true,
      },
    },
    {
      name: 'webkit-phone',
      use: {
        browserName: 'webkit',
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
  webServer: externalOrigin
    ? undefined
    : {
        // Two read-only preview servers may verify the same dist on different ports.
        command:
          'npm run preview -- --host 127.0.0.1 --port 4187 --strictPort --bypass-lock',
        url: 'http://127.0.0.1:4187',
        reuseExistingServer: false,
      },
})
