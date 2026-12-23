/** What the whole site shares: its address, its pages with their titles and descriptions, and how a file is addressed. */

export const SITE_URL = 'https://www.ikirere.com'
export const COMPANY = 'Ikirere Orbital Labs, Inc.'

/** A file from /public. The base differs only when the site is built to be previewed from a folder. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')

export type Surface = 'night' | 'bench'
/** The colour of each surface, for the browser's own bars. */
export const THEME: Record<Surface, string> = { night: '#0f0f10', bench: '#f1f1f2' }

export interface PageMeta {
  title: string
  description: string
  /** The surface at the top of the page, which the header takes on. */
  surface: Surface
  /** Share picture in /public/og. */
  image: string
}

export const PAGES: Record<string, PageMeta> = {
  '/': {
    title: 'The mission validation sandbox for satellite builders | Ikirere',
    description: 'IkirereSim is mission engineering software for Windows. It flies one spacecraft through one mission, second by second, and judges the flight against your requirements.',
    surface: 'night', image: 'home',
  },
  '/systems': {
    title: 'IkirereSim: validate your mission before you engineer | Ikirere',
    description: 'IkirereSim is desktop software for spacecraft mission engineering: state the mission, assemble the spacecraft, fly it second by second, and read a verdict against every requirement.',
    surface: 'night', image: 'systems',
  },
  '/evidence': {
    title: 'Model evidence register | IkirereSim',
    description: 'Every model in IkirereSim, what it computes, what it leaves out, and how it has been checked: 7 reference-validated, 22 analytical, 5 unverified.',
    surface: 'bench', image: 'evidence',
  },
  '/about': {
    title: 'Company | Ikirere Orbital Labs',
    description: 'Ikirere Orbital Labs makes IkirereSim, mission validation software for satellite builders. The founders, the advisors and what the company is working towards.',
    surface: 'bench', image: 'about',
  },
  '/research': {
    title: 'Research | Ikirere',
    description: 'Orbital dynamics, spacecraft systems modelling, space domain awareness and bounded autonomy: the engineering questions Ikirere works on, and how to work on them with us.',
    surface: 'bench', image: 'research',
  },
  '/careers': {
    title: 'Careers | Ikirere',
    description: 'Ikirere is a small team working on spacecraft engineering, simulation, orbital mechanics and autonomy. Tell us what you have built and what you want to work on.',
    surface: 'bench', image: 'careers',
  },
  '/updates': {
    title: 'Updates | Ikirere',
    description: 'Releases, engineering milestones and partnerships from Ikirere Orbital Labs.',
    surface: 'bench', image: 'updates',
  },
  '/contact': {
    title: 'Request an IkirereSim pilot | Ikirere',
    description: 'Send a mission. We agree with you what would count as an answer, fly it in IkirereSim, and go through the verdict and the report with you.',
    surface: 'bench', image: 'contact',
  },
  '/hardware': {
    title: 'Horizon-1 spacecraft concept | Ikirere',
    description: 'Horizon-1 is a flat satellite concept, 400 × 400 × 100 mm. Turn it, open it up and inspect its subsystems in 3D.',
    surface: 'bench', image: 'hardware',
  },
}

export const NOT_FOUND: PageMeta = {
  title: 'Page not found | Ikirere', description: 'There is no page at this address.', surface: 'night', image: 'home',
}

export const metaFor = (pathname: string) => PAGES[pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname] ?? NOT_FOUND
