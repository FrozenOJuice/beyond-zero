import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { URL } from 'node:url'
import console from 'node:console'

const root = new URL('../dist/', import.meta.url)
const config = JSON.parse(
  await readFile(new URL('../vercel.json', import.meta.url)),
)
assert.equal(config.outputDirectory, 'dist')

const entries = await readdir(root, { recursive: true, withFileTypes: true })
const files = entries.filter((entry) => entry.isFile())
const html = await readFile(new URL('index.html', root), 'utf8')
for (const name of [
  'og:title',
  'og:description',
  'og:image',
  'og:image:alt',
  'twitter:card',
])
  assert.ok(html.includes('="' + name + '"'), 'Missing metadata ' + name)
for (const path of ['mark.svg', 'social-preview.jpg', 'media/surface.webp'])
  assert.ok((await stat(new URL(path, root))).size > 0, path)
assert.ok(
  !html.includes('/src/') && !html.includes('@vite/client'),
  'Development entry in production HTML',
)
assert.ok(
  !html.match(/<link[^>]*rel="modulepreload"[^>]*three-(core|webgl)/),
  'GPU runtime preloaded on a still visit',
)

let jsBytes = 0
for (const entry of files) {
  const path = join(entry.parentPath, entry.name)
  assert.ok(
    /\.(html|js|css|woff2?|webp|png|svg|jpg|txt)$/.test(entry.name) &&
      !entry.name.startsWith('.'),
    'Unexpected public artifact: ' + entry.name,
  )
  if (!/\.(js|html|css)$/.test(entry.name)) continue
  const contents = await readFile(path)
  assert.ok(
    !/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[A-Z0-9]{16}|ghp_[a-zA-Z0-9]{36}/.test(
      contents.toString(),
    ),
    'Unexpected credential signature in ' + entry.name,
  )
  if (entry.name.endsWith('.js')) {
    jsBytes += contents.length
    assert.ok(contents.length < 500000, 'Review the size of ' + entry.name)
    console.log(
      entry.name,
      contents.length,
      'bytes,',
      gzipSync(contents).length,
      'gzip',
    )
  }
}
console.log(
  files.length,
  'public files;',
  jsBytes,
  'total JavaScript bytes across all routes and studies',
)
