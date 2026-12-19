import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, SectionHead, CellGrid, Cell, Split, Button } from '../components/ui'

const options = [
  { t: 'Customers & Pilot Projects', d: 'Evaluate IkirereSim against a representative spacecraft mission, with agreed scope and review criteria.', e: 'research@ikirere.com' },
  { t: 'Research Collaboration', d: 'Orbital mechanics, spacecraft systems, simulation, autonomous systems, reinforcement learning or related technical research.', e: 'research@ikirere.com' },
  { t: 'Technical & Industry Partnerships', d: 'Spacecraft systems, mission software, ground infrastructure, autonomy, aerospace engineering or flight integration.', e: 'research@ikirere.com' },
  { t: 'Government & Strategic', d: 'Sovereign space capability, mission systems, orbital intelligence, security applications and long-term infrastructure programmes.', e: 'research@ikirere.com' },
  { t: 'Investment', d: 'For investors interested in mission validation software and our longer-term autonomous spacecraft research.', e: 'jason@ikirere.com' },
  { t: 'Live Platform', d: 'See orbital intelligence running against live data.', e: 'orbit.ikirere.com', href: 'https://orbit.ikirere.com' },
]

export default function Contact() {
  usePageSEO({ title: 'Contact', description: 'Request an IkirereSim evaluation, discuss research collaboration or contact the founding team.', path: '/contact' })

  return (
    <>
      <Hero image="/media/night-limb.webp" title="Request an IkirereSim pilot" subtitle="Bring your mission objectives, constraints or spacecraft configuration for a scoped technical evaluation." />

      <SectionHead eyebrow="Contact options" title="How We Can Help" />
      <CellGrid cols={3}>
        {options.map(o => (
          <Cell key={o.t} title={o.t}
            footer={<a href={o.href ?? `mailto:${o.e}`} {...(o.href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="text-[15.5px] underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{o.e}{o.href ? ' ↗' : ''}</a>}>
            {o.d}
          </Cell>
        ))}
      </CellGrid>

      <Statement title="Every Serious Inquiry Is Read.">
        <p>Tell us the mission, assumptions, constraints and decision you want to investigate. Technical, commercial, government and investment inquiries are reviewed directly by the founding team.</p>
      </Statement>

      <Split eyebrow="Partnerships" title="Working Across Industries" image="/media/hero-earth-night.webp"
        cta={<Button href="https://www.linkedin.com/company/ikirere-orbital-labs">LinkedIn</Button>}>
        <p>Ikirere works with U.S. technology partners including Kingdom Built Technologies, on IkirereOrbit and orbital-intelligence capability, and Tirion Industries, integrating satellite and space-domain capability into defense and security intelligence.</p>
      </Split>
    </>
  )
}
