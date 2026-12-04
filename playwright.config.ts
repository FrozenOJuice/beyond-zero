import { defineConfig, devices } from '@playwright/test'
const externalOrigin = process.env.BZ_ACCEPTANCE_ORIGIN

export default defineConfig({
  testDir:
    process.env.BZ_RELEASE_V1 === '1' ? './tests/e2e' : './tests/passage',
  fullyParallel: true,
  // Each animated scene owns a WebGL context. Isolate GPU timing across projects.
  workers: 1,
  use: {
    baseURL: externalOrigin ?? 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    // Exercise the same Mac graphics path as the captures. CI on other platforms
    // keeps Chromium's platform default, including software WebGL.
    launchOptions: {
      args:
        process.platform === 'darwin'
          ? ['--enable-gpu', '--use-angle=metal']
          : [],
    },
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'touch',
      use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' },
    },
  ],
  webServer: externalOrigin
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: false,
      },
})
