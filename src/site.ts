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
  /** Company history: still at its address, but no page links to it and search engines are asked to leave it out. */
  archived?: true
}

export const PAGES: Record<string, PageMeta> = {
  '/': {
    title: 'Validate satellite missions in hours, not weeks | Ikirere',
    description: 'IkirereSim is an engineering platform for designing, simulating and validating satellite missions before committing capital to manufacturing.',
    surface: 'night', image: 'home',
  },
  '/systems': {
    title: 'IkirereSim: validate your mission before you engineer | Ikirere',
    description: 'Configure a spacecraft, simulate its complete mission and evaluate the design against your requirements before manufacturing.',
    surface: 'night', image: 'systems',
  },
  '/evidence': {
    title: 'Verification & validation | IkirereSim',
    description: 'The model register of IkirereSim: what each engineering model computes, how it was verified and the scope of that verification.',
    surface: 'bench', image: 'evidence',
  },
  '/about': {
    title: 'Company | Ikirere Orbital Labs',
    description: 'Ikirere Orbital Labs develops engineering software that helps satellite builders make informed design decisions, validate mission requirements and reduce risk before manufacturing.',
    surface: 'bench', image: 'about',
  },
  '/research': {
    title: 'Research | Ikirere',
    description: 'Research in orbital dynamics, spacecraft systems modelling and autonomy, and how to collaborate with Ikirere on independent model validation.',
    surface: 'bench', image: 'research',
  },
  '/careers': {
    title: 'Careers | Ikirere',
    description: 'Build the engineering software satellite teams rely on. Work across simulation, orbital mechanics, spacecraft modelling and product engineering at Ikirere.',
    surface: 'bench', image: 'careers',
  },
  '/updates': {
    title: 'Updates | Ikirere',
    description: 'IkirereSim releases and engineering milestones from Ikirere Orbital Labs.',
    surface: 'bench', image: 'updates',
  },
  '/contact': {
    title: 'Let’s discuss your mission | Ikirere',
    description: 'Request an IkirereSim product demo or technical evaluation, or talk to us about enterprise licensing and partnership.',
    surface: 'bench', image: 'contact',
  },
  '/credits': {
    title: 'Credits | Ikirere',
    description: 'The music, imagery and data used on the Ikirere website and in its films.',
    surface: 'bench', image: 'credits',
  },
  '/hardware': {
    title: 'Horizon-1 spacecraft concept | Ikirere',
    description: 'Horizon-1 is a flat satellite concept, 400 × 400 × 100 mm. Turn it, open it up and inspect its subsystems in 3D.',
    surface: 'bench', image: 'hardware', archived: true,
  },
}

export const NOT_FOUND: PageMeta = {
  title: 'Page not found | Ikirere', description: 'There is no page at this address.', surface: 'night', image: 'home',
}

export const metaFor = (pathname: string) => PAGES[pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname] ?? NOT_FOUND
