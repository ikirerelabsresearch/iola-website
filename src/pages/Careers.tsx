import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal } from '../components/ui'

const areas = [
  'Spacecraft engineering', 'Orbital mechanics', 'Simulation and numerical methods', 'Software engineering',
  'Autonomous systems', 'Machine learning', 'Reinforcement learning', 'Embedded and flight software',
  'Communications systems', 'Spacecraft power and thermal', 'Attitude determination and control', 'Ground systems',
  'Mission operations', 'Aerospace systems engineering',
]

export default function Careers() {
  usePageSEO({ title: 'Careers', description: 'Ikirere works across spacecraft engineering, software, orbital mechanics, autonomy, simulation and mission operations.', path: '/careers' })

  return (
    <>
      <Hero image="/media/rwasat-1-tall.webp" title="Build Systems That Operate in Space" subtitle="Spacecraft engineering, software, orbital mechanics, autonomy, simulation and mission operations." credit="ISS061-E-52148 · RWASAT-1 deployment · NASA">
        <Button href="mailto:research@ikirere.com?subject=Ikirere%20%E2%80%94%20" variant="light">Apply directly</Button>
      </Hero>

      <Statement title="Small Team. Large Technical Surface.">
        <p>We are building across the full stack required for autonomous space systems. Engineers at Ikirere work close to the actual problem, not several layers removed from it.</p>
      </Statement>

      <SectionHead eyebrow="Areas we care about" title="Where We Need People" />
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line">
          {areas.map((a, i) => (
            <Reveal key={a} className="bg-white px-6 md:px-10 py-7 flex items-baseline gap-4">
              <span className="mono text-[11px] text-ink-3">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[1.1rem] tracking-[-0.01em]">{a}</span>
            </Reveal>
          ))}
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="bg-white hidden lg:block" />)}
        </div>
      </section>

      <SectionHead eyebrow="Culture" title="What Matters Here" />
      <CellGrid cols={3}>
        <Cell title="Technical depth.">And the ability to learn quickly when the problem moves past what you already know.</Cell>
        <Cell title="Engineering judgment.">Comfort working across disciplines, and willingness to test assumptions against reality.</Cell>
        <Cell title="Ownership.">Taking difficult problems from first principles all the way through implementation.</Cell>
      </CellGrid>

      <Split eyebrow="Long term" title="We Are Building for Flight" image="/media/cubesat-release.webp">
        <p>Software should reach operators. Autonomous systems should reach spacecraft. Spacecraft should reach orbit. We want people who want to build through that entire journey.</p>
      </Split>

      <Split tint flip eyebrow="Apply" title="Work on Something That Has to Survive Reality" image="/media/horizon.webp"
        cta={<Button href="mailto:research@ikirere.com?subject=Ikirere%20%E2%80%94%20" variant="solid">Send a note</Button>}>
        <p>Send a concise note to <a className="underline underline-offset-4" href="mailto:research@ikirere.com">research@ikirere.com</a> explaining what you have built and what you want to work on. Include links to code, research or projects.</p>
      </Split>
    </>
  )
}
