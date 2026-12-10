import { Link } from 'react-router'
import Logo from './Logo'

const cols = [
  { h: 'Systems', links: [
    { l: 'IkirereSim', to: '/systems#sim' },
    { l: 'IkirereOrbit', to: '/systems#orbit' },
    { l: 'IkirereMesh', to: '/systems#mesh' },
    { l: 'Horizon-1 Spacecraft', to: '/hardware' },
  ]},
  { h: 'Capabilities', links: [
    { l: 'Mission Engineering', to: '/systems#sim' },
    { l: 'Space Domain Awareness', to: '/systems#orbit' },
    { l: 'Autonomous Operations', to: '/systems#mesh' },
    { l: 'Orbital Infrastructure', to: '/about#vision' },
  ]},
  { h: 'Company', links: [
    { l: 'About', to: '/about' },
    { l: 'Research', to: '/research' },
    { l: 'Careers', to: '/careers' },
    { l: 'Updates', to: '/updates' },
    { l: 'Contact', to: '/contact' },
  ]},
]

export default function Footer() {
  return (
    <footer className="bg-space text-white">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2">
        <div className="px-6 md:px-12 py-8 md:border-r border-white/15 border-b">
          <Logo light />
        </div>
        <div className="px-6 md:px-12 py-8 border-b border-white/15 flex items-center gap-6">
          <span className="text-[15px] text-white/85">Follow the work</span>
          <a href="https://www.linkedin.com/company/ikirere-orbital-labs" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="opacity-80 hover:opacity-100">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>
          </a>
          <a href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer" className="mono text-[11px] text-white/70 hover:text-white flex items-center gap-2">
            <span className="live-dot" /> orbit.ikirere.com
          </a>
        </div>
        <div className="px-6 md:px-12 py-10 md:border-r border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-8">
          {cols.map(c => (
            <div key={c.h}>
              <p className="text-[15px] mb-3">{c.h}</p>
              <ul className="space-y-1.5">
                {c.links.map(x => <li key={x.l}><Link to={x.to} className="text-[15px] text-white/55 hover:text-white transition-colors">{x.l}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="px-6 md:px-12 py-10 flex flex-col gap-5">
          <p className="text-[15px] text-white/90 max-w-[46ch]">Mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.</p>
          <p className="text-[15px] text-white/90">
            <a href="mailto:research@ikirere.com" className="underline decoration-white/30 underline-offset-4 hover:decoration-white">research@ikirere.com</a>
          </p>
          <p className="text-[14px] text-white/50 mt-auto">© 2026 Ikirere Orbital Labs, Inc. All rights reserved.</p>
          <p className="mono text-[10px] text-white/35 normal-case">Earth imagery courtesy of NASA. Use does not imply endorsement.</p>
        </div>
      </div>
    </footer>
  )
}
