import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const distPath = resolve(__dirname, '../dist')
const serverPath = resolve(distPath, 'server/entry-server.js')
const templatePath = resolve(distPath, 'index.html')

const pageMeta = {
  '/':         { title: 'Ikirere — Autonomous Multipurpose Satellites', desc: 'Ikirere develops spacecraft design and simulation software, onboard autonomy and future multipurpose satellites.' },
  '/systems':  { title: 'Systems — Ikirere', desc: 'Explore IkirereSim for mission design, IkirereOrbit for orbital awareness and IkirereMesh for onboard autonomy.' },
  '/about':    { title: 'About — Ikirere', desc: 'Ikirere Orbital Labs is building autonomous multipurpose satellites, starting with mission-engineering software and onboard autonomy.' },
  '/research': { title: 'Research — Ikirere', desc: 'Research in spacecraft simulation, orbital mechanics and distributed autonomy.' },
  '/careers':  { title: 'Careers — Ikirere', desc: 'Explore opportunities to build spacecraft, mission software and autonomous systems with Ikirere.' },
  '/updates':  { title: 'Updates — Ikirere', desc: 'Product development, engineering milestones and company news from Ikirere Orbital Labs.' },
  '/contact':  { title: 'Contact — Ikirere', desc: 'Contact Ikirere for product demonstrations, technical evaluations, research, partnerships or investment enquiries.' },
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
      .replace(/content="Ikirere — Autonomous Multipurpose Satellites"/g, `content="${meta.title}"`)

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
