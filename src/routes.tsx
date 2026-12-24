/**
 * The site's pages. Each is its own file in the build, so a visitor to one page does not download the others, and the 3D
 * library is only fetched by the page that needs it. A page is loaded before it is first rendered, both when the site is
 * built and when the browser takes it over, so what the server wrote and what React expects are the same.
 */
import { use, type ComponentType } from 'react'

function page(load: () => Promise<{ default: ComponentType }>) {
  let Ready: ComponentType | null = null
  let pending: Promise<void> | null = null
  const preload = () => (pending ??= load().then(module => { Ready = module.default }))
  const Page = () => {
    if (!Ready) use(preload())
    return Ready ? <Ready /> : null
  }
  return { preload, Page }
}

export const routes = [
  { path: '/', ...page(() => import('./pages/Home')) },
  { path: '/systems', ...page(() => import('./pages/Systems')) },
  { path: '/evidence', ...page(() => import('./pages/Evidence')) },
  { path: '/about', ...page(() => import('./pages/About')) },
  { path: '/research', ...page(() => import('./pages/Research')) },
  { path: '/careers', ...page(() => import('./pages/Careers')) },
  { path: '/updates', ...page(() => import('./pages/Updates')) },
  { path: '/contact', ...page(() => import('./pages/Contact')) },
  { path: '/credits', ...page(() => import('./pages/Credits')) },
  { path: '/hardware', ...page(() => import('./pages/Hardware')) },
]
export const notFound = page(() => import('./pages/NotFound'))

export const preload = (href: string) => {
  const path = href.split(/[?#]/)[0]
  return (routes.find(r => r.path === (path.length > 1 ? path.replace(/\/+$/, '') : path)) ?? notFound).preload()
}
