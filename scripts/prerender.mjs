import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const distPath = resolve(__dirname, '../dist')
const serverPath = resolve(distPath, 'server/entry-server.js')
const templatePath = resolve(distPath, 'index.html')

const pageMeta = {
  '/':         { title: 'Ikirere — Autonomous Infrastructure for Space Operations', desc: 'Ikirere builds mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.' },
  '/systems':  { title: 'Systems — Ikirere', desc: 'IkirereSim, IkirereOrbit and IkirereMesh: one operating architecture for engineering, understanding and operating spacecraft.' },
  '/about':    { title: 'About — Ikirere', desc: 'Ikirere is a research and engineering company building mission software, orbital intelligence, autonomous systems and future spacecraft infrastructure.' },
  '/research': { title: 'Research — Ikirere', desc: 'Ikirere investigates the engineering problems that determine how spacecraft are designed, operated and trusted with increasing autonomy.' },
  '/careers':  { title: 'Careers — Ikirere', desc: 'Ikirere works across spacecraft engineering, software, orbital mechanics, autonomy, simulation and mission operations.' },
  '/updates':  { title: 'Updates — Ikirere', desc: 'Engineering milestones, research progress, partnerships and company developments from Ikirere.' },
  '/contact':  { title: 'Contact — Ikirere', desc: 'Ikirere works with spacecraft companies, operators, universities, government organisations, technology partners and investors.' },
}

async function prerender() {
  console.log('[prerender] Loading server bundle…')
  const { render } = await import(pathToFileURL(serverPath).href)

  const template = readFileSync(templatePath, 'utf-8')

  for (const [path, meta] of Object.entries(pageMeta)) {
    console.log(`[prerender] Rendering ${path}`)

    let html
    try {
      html = render(path)
    } catch (err) {
      console.warn(`[prerender] Failed to render ${path}, skipping:`, err.message)
      continue
    }

    let page = template
      .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
      .replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)
      .replace(/content="Ikirere — Autonomous Infrastructure for Space Operations"/g, `content="${meta.title}"`)

    // Update meta description
    page = page.replace(
      /(<meta name="description" content=")[^"]*(")/,
      `$1${meta.desc}$2`
    )
    // Update OG description
    page = page.replace(
      /(<meta property="og:description" content=")[^"]*(")/,
      `$1${meta.desc}$2`
    )
    // Update Twitter description
    page = page.replace(
      /(<meta name="twitter:description" content=")[^"]*(")/,
      `$1${meta.desc}$2`
    )
    // Update canonical URL
    page = page.replace(
      /(<link rel="canonical" href=")[^"]*(")/,
      `$1https://ikirere.com${path === '/' ? '/' : path}$2`
    )
    // Update og:url
    page = page.replace(
      /(<meta property="og:url" content=")[^"]*(")/,
      `$1https://ikirere.com${path === '/' ? '/' : path}$2`
    )

    const outDir = path === '/'
      ? distPath
      : resolve(distPath, path.slice(1))

    if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true })
    writeFileSync(resolve(outDir, 'index.html'), page)
    console.log(`[prerender] Wrote ${path === '/' ? '/index.html' : `/${path.slice(1)}/index.html`}`)
  }

  console.log('[prerender] Done — all routes pre-rendered.')
}

prerender().catch(err => {
  console.error('[prerender] Fatal error:', err)
  process.exit(1)
})
