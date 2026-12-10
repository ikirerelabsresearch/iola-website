import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router'
import Logo from './Logo'

const systems = [
  { label: 'IkirereSim', to: '/systems#sim' },
  { label: 'IkirereOrbit', to: '/systems#orbit' },
  { label: 'IkirereMesh', to: '/systems#mesh' },
  { label: 'Horizon-1', to: '/hardware' },
]
const company = [
  { label: 'Research', to: '/research' },
  { label: 'About', to: '/about' },
  { label: 'Updates', to: '/updates' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const item = 'px-3 py-1.5 text-[15px] text-ink/85 hover:text-ink transition-colors'
  const active = ({ isActive }: { isActive: boolean }) => `${item} ${isActive ? '!text-ink font-medium' : ''}`

  return (
    <>
      <header className="fixed top-3 md:top-5 inset-x-3 md:inset-x-6 z-50">
        <div
          className={`mx-auto max-w-[1392px] h-[60px] md:h-[68px] rounded-full flex items-center justify-between pl-5 pr-3 md:pl-7 md:pr-4 transition-all duration-300 ${
            scrolled || open ? 'bg-white/80 shadow-[0_1px_0_rgba(0,0,0,.06),0_8px_30px_rgba(0,0,0,.06)]' : 'bg-white/55'
          }`}
          style={{ backdropFilter: 'blur(18px) saturate(1.4)', WebkitBackdropFilter: 'blur(18px) saturate(1.4)' }}
        >
          <Link to="/" aria-label="Ikirere home"><Logo /></Link>

          <nav className="hidden lg:flex items-center">
            <span className="mono text-[11px] text-ink/55 mr-2">Systems</span>
            {systems.map(s => <NavLink key={s.label} to={s.to} className={item}>{s.label}</NavLink>)}
          </nav>

          <nav className="hidden lg:flex items-center">
            {company.map(s => <NavLink key={s.label} to={s.to} className={active}>{s.label}</NavLink>)}
            <NavLink to="/careers" className={active}>Join us</NavLink>
            <Link to="/contact" className="ml-2 h-10 px-5 inline-flex items-center rounded-full bg-ink text-white text-[14.5px] hover:bg-[#2b3040] transition-colors">
              Contact
            </Link>
          </nav>

          <button
            className="lg:hidden w-11 h-11 flex flex-col items-center justify-center gap-[6px]"
            onClick={() => setOpen(o => !o)} aria-label="Toggle menu" aria-expanded={open}
          >
            <span className={`block h-[1.5px] w-5 bg-ink transition-transform ${open ? 'translate-y-[3.75px] rotate-45' : ''}`} />
            <span className={`block h-[1.5px] w-5 bg-ink transition-transform ${open ? '-translate-y-[3.75px] -rotate-45' : ''}`} />
          </button>
        </div>
      </header>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-white pt-28 px-6 overflow-y-auto">
          <p className="mono text-ink-3 mb-3">Systems</p>
          {systems.map(s => <Link key={s.label} to={s.to} className="block py-2.5 text-2xl tracking-tight">{s.label}</Link>)}
          <div className="hair-t my-6" />
          <p className="mono text-ink-3 mb-3">Company</p>
          {[...company, { label: 'Careers', to: '/careers' }, { label: 'Contact', to: '/contact' }].map(s =>
            <Link key={s.label} to={s.to} className="block py-2.5 text-2xl tracking-tight">{s.label}</Link>)}
          <a href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer" className="mt-8 btn btn-outline">Open IkirereOrbit ↗</a>
        </div>
      )}
    </>
  )
}
