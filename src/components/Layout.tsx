import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import { lessMotion } from '../motion'
import { metaFor, SITE_URL, THEME } from '../site'
import Footer from './Footer'
import Nav from './Nav'

export default function Layout() {
  const { pathname, hash, key } = useLocation()
  const way = useNavigationType()
  const main = useRef<HTMLElement>(null)
  const arrived = useRef(false)

  // How far down each visited page the visitor was, so that going back returns there.
  const depths = useRef(new Map<string, number>())
  useLayoutEffect(() => {
    const keep = () => { depths.current.set(key, window.scrollY) }
    window.addEventListener('scroll', keep, { passive: true })
    return () => window.removeEventListener('scroll', keep)
  }, [key])

  // A jump within the page glides. A section reached from elsewhere is there at once, however far down it lies.
  const was = useRef('')
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    const depth = way === 'POP' ? depths.current.get(key) : undefined
    const glides = was.current === pathname && !lessMotion()
    if (depth !== undefined) window.scrollTo(0, depth)
    else if (target) target.scrollIntoView({ block: 'start', behavior: glides ? 'smooth' : 'instant' })
    else if (arrived.current) window.scrollTo(0, 0)
    was.current = pathname
  }, [pathname, hash, key, way])

  // The built page already carries its own title. This keeps it true as the visitor moves between pages.
  useEffect(() => {
    if (!arrived.current) { arrived.current = true; return }
    const meta = metaFor(pathname)
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME[meta.surface])
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE_URL + pathname)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="skip button solid bench">Skip to content</a>
      <Nav />
      <main id="content" ref={main} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<div className="night min-h-screen" />}><Outlet /></Suspense>
      </main>
      <Footer />
    </div>
  )
}
