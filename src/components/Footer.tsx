import { Link } from 'react-router'

export default function Footer() {
  return (
    <footer className="border-t border-border mt-auto" style={{ background: '#f8fafc' }}>
      <div className="max-w-[1100px] mx-auto px-8 py-12">
        <div className="flex flex-wrap gap-10 items-start justify-between mb-10">
          <div className="flex flex-col gap-3 max-w-70">
            <img src="/iola-logo-light.png" alt="Ikirere" className="h-14 w-14 object-contain" />
            <p className="text-xs text-[#94a3b8] leading-relaxed">
              Mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.
            </p>
            <p className="text-[10px] text-[#cbd5e1]">Ikirere Orbital Labs, Inc.</p>
          </div>

          <div className="flex gap-12 flex-wrap">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#94a3b8] mb-3">Company</p>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'About',   to: '/about' },
                  { label: 'Careers', to: '/careers' },
                  { label: 'Updates', to: '/updates' },
                  { label: 'Contact', to: '/contact' },
                ].map(l => (
                  <Link key={l.to} to={l.to}
                    className="text-sm text-muted hover:text-navy transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#94a3b8] mb-3">Systems</p>
              <div className="flex flex-col gap-2">
                <Link to="/about" className="text-sm text-muted hover:text-navy transition-colors">IkirereSim</Link>
                <a href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer"
                  className="text-sm text-muted hover:text-navy transition-colors">
                  IkirereOrbit ↗
                </a>
                <Link to="/research" className="text-sm text-muted hover:text-navy transition-colors">IkirereMesh</Link>
                <Link to="/hardware" className="text-sm text-muted hover:text-navy transition-colors">Spacecraft Systems</Link>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#94a3b8] mb-3">Work</p>
              <div className="flex flex-col gap-2">
                <Link to="/research" className="text-sm text-muted hover:text-navy transition-colors">Research</Link>
                <Link to="/contact" className="text-sm text-muted hover:text-navy transition-colors">Partnerships</Link>
                <Link to="/hardware" className="text-sm text-muted hover:text-navy transition-colors">Hardware</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <p className="text-xs text-[#94a3b8]">&copy; 2026 Ikirere Orbital Labs, Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
