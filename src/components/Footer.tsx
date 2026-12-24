import { Link } from 'react-router'
import { COMPANY } from '../site'
import Logo from './Logo'

const COLUMNS = [
  { heading: 'IkirereSim', links: [
    { label: 'Product', to: '/systems' },
    { label: 'Who it is for', to: '/#who' },
    { label: 'Verification & validation', to: '/evidence' },
    { label: 'Request a demo', to: '/contact' },
  ] },
  { heading: 'Research', links: [
    { label: 'Research areas', to: '/research' },
    { label: 'IkirereOrbit', to: '/research#orbit' },
    { label: 'IkirereMesh', to: '/research#mesh' },
  ] },
  { heading: 'Company', links: [
    { label: 'About', to: '/about' },
    { label: 'Careers', to: '/careers' },
    { label: 'Updates', to: '/updates' },
  ] },
]

const LINK = 'small text-ink-2 transition-colors hover:text-ink'

export default function Footer() {
  return (
    <footer className="night border-t border-line">
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-12 py-16 sm:grid-cols-4 lg:grid-cols-[1.9fr_1fr_1fr_1fr_1.1fr]">
        <div className="col-span-2 sm:col-span-4 lg:col-span-1">
          <Logo />
          <p className="small mt-6 max-w-[26em] text-ink-2">Ikirere Orbital Labs develops IkirereSim, the engineering platform for designing, simulating and validating satellite missions before manufacturing.</p>
          <p className="motto mt-5">That all humanity succeeds.</p>
        </div>
        {COLUMNS.map(({ heading, links }) => (
          <nav key={heading} aria-label={heading}>
            <h2 className="small text-ink-3">{heading}</h2>
            <ul className="mt-3 space-y-2">
              {links.map(({ label, to }) => <li key={to}><Link to={to} className={LINK}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="small text-ink-3">Reach us</h2>
          <ul className="mt-3 space-y-2">
            <li><a className={LINK} href="mailto:contact@ikirere.com">contact@ikirere.com</a></li>
            <li><a className={LINK} href="https://www.linkedin.com/company/ikirere-orbital-labs" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap note flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-6">
        <p>© {__BUILD_YEAR__} {COMPANY}</p>
        <p><Link to="/credits" className="transition-colors hover:text-ink">Credits</Link></p>
      </div>
    </footer>
  )
}
