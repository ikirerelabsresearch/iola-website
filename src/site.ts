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
    description: 'IkirereSim is software for designing a satellite and flying its mission on a computer before you build it. For satellite makers and operators, space agencies and universities.',
    surface: 'night', image: 'home',
  },
  '/systems': {
    title: 'IkirereSim: validate your mission before you engineer | Ikirere',
    description: 'Design a satellite, fly its mission on your own computer, and see which requirements it meets, by how much and why, before anything is built.',
    surface: 'night', image: 'systems',
  },
  '/evidence': {
    title: 'How IkirereSim was checked | Ikirere',
    description: 'Every model in IkirereSim: what it computes, how it was checked and what it leaves out.',
    surface: 'bench', image: 'evidence',
  },
  '/about': {
    title: 'Company | Ikirere Orbital Labs',
    description: 'Ikirere Orbital Labs makes IkirereSim, software for designing a satellite and flying its mission before it is built. The founders, the advisors and what the company is working towards.',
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
    description: 'Tell us what your satellite has to do. We fly the mission in IkirereSim, and go through the result with you: which requirements it meets, by how much, and why.',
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
