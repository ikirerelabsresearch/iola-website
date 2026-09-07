import { useState, useRef, useEffect } from 'react'
import { NavLink } from 'react-router'

const links = [
  { label: 'About',    to: '/about' },
  { label: 'Research', to: '/research' },
  { label: 'Hardware', to: '/hardware' },
  { label: 'Careers',  to: '/careers' },
  { label: 'Updates',  to: '/updates' },
]

const systemsLinks = [
  { label: 'IkirereSim',    to: '/about' },
  { label: 'IkirereOrbit',  href: 'https://orbit.ikirere.com' },
  { label: 'IkirereMesh',   to: '/research' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [systemsOpen, setSystemsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSystemsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/97 backdrop-blur-md border-b border-border"
        style={{ boxShadow: '0 1px 0 rgba(10,36,99,0.06)' }}>
        <div className="max-w-[1100px] mx-auto px-8 h-16 flex items-center justify-between">

          <NavLink to="/" onClick={() => setOpen(false)} className="flex items-center gap-3 group">
            <img src="/iola-logo-light.png" alt="Ikirere" className="h-10 w-10 object-contain" />
            <div className="hidden sm:block">
              <p className="text-[13px] font-semibold tracking-wide text-text leading-none" style={{ letterSpacing: '0.04em' }}>IKIRERE</p>
            </div>
          </NavLink>

          <nav className="hidden md:flex items-center gap-1">
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setSystemsOpen(o => !o)}
                className={`text-sm px-3 py-1.5 rounded-md transition-all flex items-center gap-1 ${
                  systemsOpen ? 'text-navy font-medium bg-tint' : 'text-muted hover:text-text hover:bg-surface'
                }`}
              >
                Systems
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ transform: systemsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}>
                  <path d="M2 3.5L5 6.5L8 3.5"/>
                </svg>
              </button>
              {systemsOpen && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-border rounded-lg shadow-lg py-1 min-w-[180px] z-50"
                  style={{ boxShadow: '0 4px 16px rgba(10,36,99,0.10)' }}>
                  {systemsLinks.map(s => (
                    'href' in s && s.href ? (
                      <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                        className="block px-4 py-2 text-sm text-muted hover:text-navy hover:bg-surface transition-colors"
                        onClick={() => setSystemsOpen(false)}>
                        {s.label} <span className="text-xs opacity-50">↗</span>
                      </a>
                    ) : (
                      <NavLink key={s.label} to={'to' in s ? s.to! : '/'}
                        className="block px-4 py-2 text-sm text-muted hover:text-navy hover:bg-surface transition-colors"
                        onClick={() => setSystemsOpen(false)}>
                        {s.label}
                      </NavLink>
                    )
                  ))}
                </div>
              )}
            </div>
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `text-sm px-3 py-1.5 rounded-md transition-all ${
                    isActive
                      ? 'text-navy font-medium bg-tint'
                      : 'text-muted hover:text-text hover:bg-surface'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <NavLink
              to="/contact"
              className="text-sm font-medium ml-2 px-4 py-1.5 border border-[#0A2463] text-navy rounded-md hover:bg-navy hover:text-white transition-all"
            >
              Contact
            </NavLink>
          </nav>

          <button
            className="md:hidden flex flex-col gap-[5px] w-6 cursor-pointer p-1"
            onClick={() => setOpen(o => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <span className={`block h-[1.5px] bg-[#111827] transition-all origin-center ${open ? 'rotate-45 translate-y-[6.5px]' : ''}`} />
            <span className={`block h-[1.5px] bg-[#111827] transition-all ${open ? 'opacity-0 scale-x-0' : ''}`} />
            <span className={`block h-[1.5px] bg-[#111827] transition-all origin-center ${open ? '-rotate-45 -translate-y-[6.5px]' : ''}`} />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 top-16 z-40 bg-white flex flex-col gap-1 p-6 border-t border-border"
          style={{ boxShadow: '0 8px 24px rgba(10,36,99,0.08)' }}>
          <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#94a3b8] px-3 pt-2 pb-1">Systems</p>
          {systemsLinks.map(s => (
            'href' in s && s.href ? (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                className="text-base font-medium text-navy px-3 py-2 pl-6 rounded-lg hover:bg-tint"
                onClick={() => setOpen(false)}>
                {s.label} ↗
              </a>
            ) : (
              <NavLink key={s.label} to={'to' in s ? s.to! : '/'}
                className="text-base font-medium text-text px-3 py-2 pl-6 rounded-lg hover:bg-surface"
                onClick={() => setOpen(false)}>
                {s.label}
              </NavLink>
            )
          ))}
          <div className="h-px bg-border my-1" />
          {links.map(l => (
            <NavLink key={l.to} to={l.to}
              className="text-base font-medium text-text px-3 py-3 rounded-lg hover:bg-surface"
              onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/contact"
            className="text-base font-medium text-text px-3 py-3 rounded-lg hover:bg-surface"
            onClick={() => setOpen(false)}>
            Contact
          </NavLink>
        </div>
      )}
    </>
  )
}
