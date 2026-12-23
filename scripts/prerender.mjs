/**
 * Writes every page out as HTML, so that a visitor, a search engine or a link preview gets the whole page before any script runs.
 * A page that cannot be rendered stops the build: a site with a hole in it should not go live.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const { ADDRESSES, documents, headFor, PAGES, render } = await import(pathToFileURL(resolve(dist, 'server/entry-server.js')).href)
const template = readFileSync(resolve(dist, 'index.html'), 'utf-8')
const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf-8'))

// The text face is asked for at once, not after the style sheet has been read.
const face = readdirSync(resolve(dist, 'assets')).find(f => /^inter-tight-latin-wght-normal.*\.woff2$/.test(f))
const base = /(?:src|href)="([^"]*)assets\//.exec(template)[1]

/** Each page's own script, fetched alongside the main one instead of after it. */
function scriptsFor(path) {
  const name = path === '/' ? 'Home' : path === '/404' ? 'NotFound' : path[1].toUpperCase() + path.slice(2)
  const files = new Set(), visit = key => { const chunk = manifest[key]; if (!chunk || chunk.isEntry || files.has(chunk.file)) return; files.add(chunk.file); chunk.imports?.forEach(visit) }
  visit(`src/pages/${name}.tsx`)
  if (!files.size) throw new Error(`No script was built for ${path}`)
  return [...files].map(f => `<link rel="modulepreload" crossorigin href="${base}${f}" />`)
}

const missing = [...ADDRESSES.filter(a => !(a in PAGES)).map(a => `${a} is missing from src/site.ts`), ...Object.keys(PAGES).filter(a => !ADDRESSES.includes(a)).map(a => `${a} is missing from src/routes.tsx`)]
if (missing.length) throw new Error(missing.join('\n'))

for (const path of [...Object.keys(PAGES), '/404']) {
  const html = await render(path)
  const extra = [`<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${face}" />`, ...scriptsFor(path)]
  const page = template
    .replace('<!--head-->', () => [headFor(path), ...extra].join('\n    '))
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
  const file = path === '/404' ? '404.html' : `${path.slice(1)}/index.html`.replace(/^\//, '')
  mkdirSync(dirname(resolve(dist, file)), { recursive: true })
  writeFileSync(resolve(dist, file), page)
}
for (const [file, text] of Object.entries(documents)) writeFileSync(resolve(dist, file), text)
console.log(`[prerender] ${Object.keys(PAGES).length} pages, 404.html and ${Object.keys(documents).join(', ')}`)
