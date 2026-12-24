/**
 * Draws the pictures that links to the site show in messages and on social media, into public/og.
 * Run it by hand after a headline changes: node scripts/share-images.mjs
 * It draws with Playwright's own Chromium, or with the browser named in CHROMIUM.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { LEVELS, MODELS } from '../src/data/models.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = resolve(root, 'public/og')
const TYPES = { '.webp': 'image/webp', '.woff2': 'font/woff2' }

/** A picture behind the words, one moved to their right, or a window of the product running off the edge. */
const fill = file => `<img class="fill" src="/public/${file}"><div class="shade"></div>`
const right = (file, style) => `<img class="right" src="/public/${file}" style="${style}">`
const globe = `<img class="globe" src="/public/earth/poster-1400.webp">`
const screen = name => `<img class="screen" src="/public/sim/${name}-phone.webp">`
const ladder = `<div class="ladder">${LEVELS.map(l => l.id).filter(id => MODELS.some(m => m.level === id)).reverse().map(id => `<p>${MODELS.filter(m => m.level === id).map(() => `<i class="${id}"></i>`).join('')}</p>`).join('')}</div>`

const CARDS = {
  home: ['Validate satellite missions in&nbsp;hours, not&nbsp;weeks.', globe],
  systems: ['Validate your mission before you engineer.', screen('requirements'), 'narrow'],
  evidence: ['Verification &amp; validation', ladder],
  about: ['Building the software infrastructure behind better satellite missions.', right('media/africa-night-1920.webp', 'height: 820px; left: 210px; top: -70px')],
  research: ['Research must change what we can build.', fill('media/night-limb-1920.webp')],
  careers: ['Work on something that has to survive reality.', right('media/cubesat-release-1920.webp', 'height: 700px; left: 360px; top: -10px'), 'narrow'],
  updates: ['Updates from Ikirere.', screen('pictures'), 'narrow'],
  credits: ['Credits', globe],
  contact: ['Let’s discuss your mission.', fill('media/lake-albert-1920.webp')],
  hardware: ['Horizon-1, a spacecraft concept.', right('media/horizon-1.webp', 'height: 720px; left: 0; top: -60px'), 'light'],
}

const STYLE = `
  @font-face { font-family: Inter Tight; font-weight: 100 900; src: url(/node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2) }
  * { margin: 0; box-sizing: border-box } body { width: 1200px; height: 630px; overflow: hidden; background: #0f0f10; color: #ededed; font-family: Inter Tight; position: relative; -webkit-font-smoothing: antialiased }
  header { position: absolute; left: 64px; top: 56px; display: flex; align-items: center; gap: 17px; font-size: 29px; font-weight: 600; letter-spacing: .2em } header b { color: #f2b51d; font-weight: 600 }
  h1 { position: absolute; left: 64px; bottom: 56px; width: 650px; font-size: 74px; font-weight: 500; line-height: 1.02; letter-spacing: -.026em; text-wrap: balance }
  .fill { position: absolute; width: 100%; height: 100%; object-fit: cover } .shade { position: absolute; inset: 0; background: linear-gradient(72deg, #0f0f10e8 12%, #0f0f1099 48%, #0f0f1000 78%) }
  .globe { position: absolute; width: 780px; right: -245px; top: 6px } .right { position: absolute; mix-blend-mode: screen }
  .narrow h1 { width: 560px } .light { background: #f1f1f2; color: #171717 } .light .right { mix-blend-mode: multiply } .light header b { color: #c98a00 }
  .screen { position: absolute; left: 640px; top: 96px; height: 560px; border-radius: 14px 0 0; box-shadow: 0 0 0 1px #ededed2e, 0 30px 80px #000 }
  .ladder { position: absolute; right: 64px; top: 64px; width: 420px; display: grid; gap: 34px } .ladder p { display: flex; flex-wrap: wrap; gap: 8px } .ladder i { width: 30px; height: 30px; border-radius: 4px; background: #4cc38a } .ladder .analytical { background: #6aa6f0 } .ladder .unverified { background: none; border: 2px solid #96969c }`
const LOGO = `<svg width="60" height="44" viewBox="0 0 60 44" fill="none" stroke-linecap="round"><path d="M10 34C8 16 22 4 36 6c8 1 13 5 15 9" stroke="#2f7af0" stroke-width="3.4"/><path d="M33 33c10-3 17-9 20-17" stroke="#f2b51d" stroke-width="3.4"/><path d="M4 40c14-10 38-10 52 0" stroke="currentColor" stroke-width="3.6"/><rect x="51" y="5" width="6" height="6" rx="1" transform="rotate(35 54 8)" fill="currentColor"/></svg>`

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
await Promise.all(Object.entries(CARDS).map(async ([name, [headline, picture, look = '']]) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.route('http://card/**', route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><style>${STYLE}</style><body class="${look}">${picture}<header>${LOGO}<span>IKIRER<b>E</b></span></header><h1>${headline}</h1>` })
    return route.fulfill({ contentType: TYPES[extname(path)], body: readFileSync(resolve(root, path.slice(1))) })
  })
  await page.goto('http://card/', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: resolve(out, `${name}.jpg`), type: 'jpeg', quality: 86 })
}))
await browser.close()
console.log(`Drew ${Object.keys(CARDS).length} share pictures.`)
