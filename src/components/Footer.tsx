import { Link } from 'react-router'
import { COMPANY } from '../site'
import Logo from './Logo'

const COLUMNS = [
  { heading: 'Products', links: [
    { label: 'IkirereSim', to: '/systems' },
    { label: 'Model evidence', to: '/evidence' },
    { label: 'IkirereOrbit', to: '/systems#orbit' },
    { label: 'IkirereMesh', to: '/systems#mesh' },
    { label: 'Horizon-1 concept', to: '/hardware' },
  ] },
  { heading: 'Company', links: [
    { label: 'About', to: '/about' },
    { label: 'Research', to: '/research' },
    { label: 'Careers', to: '/careers' },
    { label: 'Updates', to: '/updates' },
    { label: 'Contact', to: '/contact' },
  ] },
]

const LINK = 'small text-ink-2 transition-colors hover:text-ink'

export default function Footer() {
  return (
    <footer className="night border-t border-line">
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="motto mt-6">That all humanity succeeds.</p>
        </div>
        {COLUMNS.map(({ heading, links }) => (
          <nav key={heading} aria-label={heading}>
            <h2 className="small text-ink-3">{heading}</h2>
            <ul className="mt-3 space-y-2">
              {links.map(({ label, to }) => <li key={to}><Link to={to} className={LINK}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}
        <div className="col-span-2 md:col-span-1">
          <h2 className="small text-ink-3">Reach us</h2>
          <ul className="mt-3 space-y-2">
            <li><a className={LINK} href="mailto:contact@ikirere.com">contact@ikirere.com</a></li>
            <li><a className={LINK} href="https://www.linkedin.com/company/ikirere-orbital-labs" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a className={LINK} href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer">orbit.ikirere.com</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap note flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-6">
        <p>© {__BUILD_YEAR__} {COMPANY}</p>
        <p>IkirereSim is engineering software. It supports, and does not replace, verification for flight.</p>
      </div>
    </footer>
  )
}
