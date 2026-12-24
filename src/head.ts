/** The head of each built page: what search engines, link previews and screen readers are told before anything is drawn. */
import { COMPANY, metaFor, NOT_FOUND, PAGES, SITE_URL, THEME } from './site'

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const organization = { '@id': `${SITE_URL}/#organization` }

const ORGANIZATION = {
  '@type': 'Organization', ...organization, name: 'Ikirere', legalName: COMPANY, url: SITE_URL, email: 'contact@ikirere.com',
  logo: `${SITE_URL}/icon-512.png`, description: PAGES['/about'].description, sameAs: ['https://www.linkedin.com/company/ikirere-orbital-labs'],
  founder: [{ '@type': 'Person', name: 'Jason Quist', jobTitle: 'Founder and CEO' }, { '@type': 'Person', name: 'Mayank Jain Banda Mutha', jobTitle: 'Co-Founder and CTO' }],
}
const SOFTWARE = {
  '@type': 'SoftwareApplication', '@id': `${SITE_URL}/systems#software`, name: 'IkirereSim', url: `${SITE_URL}/systems`, description: PAGES['/systems'].description,
  applicationCategory: 'DesignApplication', applicationSubCategory: 'Spacecraft mission engineering', operatingSystem: 'Windows 11', softwareVersion: '1.6.1',
  screenshot: `${SITE_URL}/sim/requirements-1440.webp`, publisher: organization,
}
const FILM = {
  '@type': 'VideoObject', name: 'IkirereSim: one mission from a sentence to a verdict', description: 'A spacecraft mission over Kigali, defined, designed, simulated and evaluated in IkirereSim.',
  thumbnailUrl: `${SITE_URL}/media/ikirere-sim-poster.jpg`, contentUrl: `${SITE_URL}/media/ikirere-sim.mp4`, uploadDate: '2026-12-10T00:00:00Z', duration: 'PT1M34S', publisher: organization,
}
const LAUNCH = {
  '@type': 'VideoObject', name: 'Ikirere: simulate before you manufacture', description: 'A satellite that has not been built yet flies its mission in IkirereSim, and a battery problem is found and corrected while it is still a design.',
  thumbnailUrl: `${SITE_URL}/media/ikirere-launch-poster.jpg`, contentUrl: `${SITE_URL}/media/ikirere-launch.mp4`, uploadDate: '2026-12-24T00:00:00Z', duration: 'PT37S', publisher: organization,
}

function structured(path: string): object[] {
  if (path === '/') return [ORGANIZATION, { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Ikirere', url: SITE_URL, publisher: organization }, SOFTWARE, LAUNCH]
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [['Ikirere', SITE_URL], [PAGES[path].title.split(/ [|:] ?|: /)[0], SITE_URL + path]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }
  return path === '/systems' ? [SOFTWARE, FILM, crumbs] : path === '/about' ? [ORGANIZATION, crumbs] : [crumbs]
}

export function headFor(path: string) {
  const meta = metaFor(path), known = meta !== NOT_FOUND
  const title = escape(meta.title), description = escape(meta.description), url = SITE_URL + path, image = `${SITE_URL}/og/${meta.image}.jpg`
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...(meta.archived ? ['<meta name="robots" content="noindex" />'] : []),
    `<meta name="theme-color" content="${THEME[meta.surface]}" />`,
    ...(known ? [
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="Ikirere" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${image}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': structured(path) }).replace(/</g, '\\u003c')}</script>`,
    ] : ['<meta name="robots" content="noindex" />']),
  ].map(line => `    ${line}`).join('\n').trimStart()
}
