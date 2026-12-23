import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { preload } from '../routes'
import { metaFor } from '../site'
import Logo from './Logo'

const LINKS = [
  { label: 'IkirereSim', to: '/systems' },
  { label: 'Who it is for', to: '/#who' },
  { label: 'Evidence', to: '/evidence' },
  { label: 'Research', to: '/research' },
  { label: 'Company', to: '/about' },
  { label: 'Updates', to: '/updates' },
]

const ITEM = 'rounded-lg px-3 py-2 text-[0.9688rem] transition-colors hover:text-ink'

/** The surface of the section behind the bar: the outermost one, so a film's own dark frame does not count. */
function surfaceBehind(bar: HTMLElement) {
  let surface = ''
  const below = document.elementsFromPoint(window.innerWidth / 2, bar.offsetHeight / 2).find(e => !bar.contains(e))
  for (let e = below; e; e = e.parentElement ?? undefined) if (e.matches('.night, .bench')) surface = ['night', 'bench', 'sheet'].filter(s => e!.classList.contains(s)).join(' ')
  return surface
}
const early = (to: string) => ({ onPointerEnter: () => void preload(to), onFocus: () => void preload(to) })

export default function Nav() {
  const { pathname } = useLocation()
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [behind, setBehind] = useState('')
  const bar = useRef<HTMLElement>(null)
  // The menu belongs to the page it was opened on, so arriving anywhere else finds it closed.
  const open = openedAt === pathname
  const close = () => setOpenedAt(null)

  useEffect(() => {
    const look = () => {
      const away = window.scrollY > 12
      setScrolled(away)
      if (away) setBehind(surfaceBehind(bar.current!))
    }
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenedAt(null) }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open])

  // Lying at the top it belongs to the page. Further down it takes on the section passing behind it.
  const surface = (scrolled && behind) || metaFor(pathname).surface
  const raised = scrolled || open
  return (
    <header ref={bar} className={`${surface} sticky top-0 z-50 border-b transition-colors duration-200 ${raised ? 'border-line' : 'border-transparent'}`}
      style={{ background: raised && !open ? 'color-mix(in oklab, var(--bg) 86%, transparent)' : undefined, backdropFilter: raised && !open ? 'blur(16px)' : undefined }}>
      <div className="wrap flex h-[67px] items-center justify-between gap-6">
        <Link to="/" aria-label="Ikirere, home" className="-m-2 p-2" onClick={close}><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map(({ label, to }) => to.includes('#')
            // A section of the home page is never the page the visitor is on.
            ? <Link key={to} to={to} className={`${ITEM} text-ink-2`}>{label}</Link>
            : <NavLink key={to} to={to} {...early(to)} className={({ isActive }) => `${ITEM} ${isActive ? 'text-ink' : 'text-ink-2'}`}>{label}</NavLink>)}
          <Link to="/contact" {...early('/contact')} className="button solid compact ml-3">Request a pilot</Link>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/contact" onClick={close} className="button compact max-[22rem]:hidden">Request a pilot</Link>
          <button type="button" className="-mr-3 flex h-12 items-center rounded-lg px-3 text-[0.9688rem] font-medium" aria-expanded={open} aria-controls="menu" onClick={() => setOpenedAt(open ? null : pathname)}>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className={`${surface} fixed inset-x-0 top-[68px] bottom-0 overflow-y-auto border-t border-line lg:hidden`}>
          <div className="wrap flex min-h-full flex-col pt-4 pb-10">
            {[...LINKS, { label: 'Careers', to: '/careers' }, { label: 'Horizon-1', to: '/hardware' }].map(({ label, to }) => (
              <Link key={to} to={to} onClick={close} className="border-b border-line py-4 text-2xl font-medium tracking-tight">{label}</Link>
            ))}
            <Link to="/contact" onClick={close} className="button solid mt-8">Request a pilot</Link>
            <a href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer" className="button mt-3">Open IkirereOrbit</a>
          </div>
        </nav>
      )}
    </header>
  )
}
