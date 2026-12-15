import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, SectionHead, CellGrid, Cell, Split, Button } from '../components/ui'

const options = [
  { t: 'Product Demos & Evaluations', d: 'Explore IkirereSim for a specific mission concept, or discuss an engineering evaluation with our team.', e: 'research@ikirere.com' },
  { t: 'Research Collaboration', d: 'Collaborate on spacecraft modelling, reference benchmarks, orbital mechanics or autonomy research.', e: 'research@ikirere.com' },
  { t: 'Technical & Industry Partnerships', d: 'Discuss mission development, software integration, hardware testing and joint aerospace projects.', e: 'research@ikirere.com' },
  { t: 'Government & Space Agencies', d: 'Discuss mission planning, Earth observation and long-term space capability development.', e: 'research@ikirere.com' },
  { t: 'Investment', d: 'Speak with the founders about our software products, autonomy development and path to multipurpose spacecraft.', e: 'jason@ikirere.com' },
  { t: 'Explore IkirereOrbit', d: 'Explore the orbital environment using live orbital datasets.', e: 'orbit.ikirere.com', href: 'https://orbit.ikirere.com' },
]

export default function Contact() {
  usePageSEO({ title: 'Contact', description: 'Contact Ikirere for product demonstrations, technical evaluations, research, partnerships or investment enquiries.', path: '/contact' })

  return (
    <>
      <Hero image="/media/night-limb.webp" title="Let’s Work Together" subtitle="Product demonstrations, engineering evaluations, research and partnerships." />

      <SectionHead eyebrow="Get in touch" title="Choose a Conversation" />
      <CellGrid cols={3}>
        {options.map(o => (
          <Cell key={o.t} title={o.t}
            footer={<a href={o.href ?? `mailto:${o.e}`} {...(o.href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="text-[15.5px] underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{o.e}{o.href ? ' ↗' : ''}</a>}>
            {o.d}
          </Cell>
        ))}
      </CellGrid>

      <Statement title="Tell Us What You Need">
        <p>Share your organisation, mission objective and the engineering or commercial challenge you want to discuss. Our founding team reviews enquiries directly.</p>
      </Statement>

      <Split eyebrow="Partnerships" title="Our Industry Relationships" image="/media/hero-earth-night.webp"
        cta={<Button href="https://www.linkedin.com/company/ikirere-orbital-labs">LinkedIn</Button>}>
        <p>We collaborate with Kingdom Built Technologies on IkirereOrbit and with Tirion Industries on broader applications of space-derived information.</p>
      </Split>
    </>
  )
}
