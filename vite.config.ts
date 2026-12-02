import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'social-image-origin',
      apply: 'build',
      transformIndexHtml(html) {
        const site =
          process.env.SITE_ORIGIN ??
          (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
            'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL)
        if (!site) return html
        const url = new URL(site)
        if (url.protocol !== 'https:')
          throw new Error('SITE_ORIGIN must be an HTTPS origin')
        return html
          .replaceAll(
            'content="/social-preview.jpg"',
            'content="' + url.origin + '/social-preview.jpg"',
          )
          .replace(
            '</head>',
            '<link rel="canonical" href="' +
              url.origin +
              '/"><meta property="og:url" content="' +
              url.origin +
              '/"></head>',
          )
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /\/three\/build\/three\.core\.js$/ },
            { name: 'three-webgl', test: /\/three\/build\/three\.module\.js$/ },
          ],
        },
      },
    },
  },
  test: { include: ['src/**/*.test.ts'] },
})
