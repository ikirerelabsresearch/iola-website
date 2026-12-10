import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, SectionHead, CellGrid, Cell, Split, Button } from '../components/ui'

const options = [
  { t: 'Customers & Pilot Projects', d: 'Spacecraft simulation, mission engineering, orbital intelligence, conjunction analysis or autonomous-operations requirements.', e: 'research@ikirere.com' },
  { t: 'Research Collaboration', d: 'Orbital mechanics, spacecraft systems, simulation, autonomous systems, reinforcement learning or related technical research.', e: 'research@ikirere.com' },
  { t: 'Technical & Industry Partnerships', d: 'Spacecraft systems, mission software, ground infrastructure, autonomy, aerospace engineering or flight integration.', e: 'research@ikirere.com' },
  { t: 'Government & Strategic', d: 'Sovereign space capability, mission systems, orbital intelligence, security applications and long-term infrastructure programmes.', e: 'research@ikirere.com' },
  { t: 'Investment', d: 'For investors interested in autonomous space systems, orbital infrastructure, aerospace software and spacecraft platforms.', e: 'jason@ikirere.com' },
  { t: 'Live Platform', d: 'See orbital intelligence running against live data.', e: 'orbit.ikirere.com', href: 'https://orbit.ikirere.com' },
]

export default function Contact() {
  usePageSEO({ title: 'Contact', description: 'Ikirere works with spacecraft companies, operators, universities, government organisations, technology partners and investors.', path: '/contact' })

  return (
    <>
      <Hero image="/media/night-limb.webp" title="Bring Us a Spacecraft or Mission Problem" subtitle="Spacecraft companies, operators, universities, governments, technology partners and investors." credit="ISS072-E-340644 · NASA" />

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
        <p>Tell us who you are, what mission or problem you are working on, what capability you need and where you believe Ikirere can contribute. Technical, commercial, government and investment inquiries are reviewed directly by the founding team.</p>
      </Statement>

      <Split eyebrow="Partnerships" title="Working Across Industries" image="/media/hero-earth-night.webp"
        cta={<Button href="https://www.linkedin.com/company/ikirere-orbital-labs">LinkedIn</Button>}>
        <p>Ikirere works with U.S. technology partners including Kingdom Built Technologies, on IkirereOrbit and orbital-intelligence capability, and Tirion Industries, integrating satellite and space-domain capability into defense and security intelligence.</p>
      </Split>
    </>
  )
}
