import { useEffect, useRef } from 'react'
import { usePageSEO } from '../hooks/usePageSEO'

function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add('visible'); obs.disconnect() } },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '10px' }}>
      {children}
    </p>
  )
}

const h2 = { fontVariationSettings: "'wght' 580", letterSpacing: '-0.025em', color: '#111827' }

const team = [
  {
    initials: 'JQ',
    photo: '/jason-ggle.jpg',
    name: 'Jason Quist',
    role: 'Founder & CEO',
    bio: 'Software engineer and applied AI/autonomous-systems builder with experience across software engineering, reinforcement learning, multi-agent systems, simulation and orbital intelligence. Jason leads Ikirere’s software architecture, autonomous systems and product engineering.',
  },
  {
    initials: 'MM',
    photo: '/mayank.jpeg',
    name: 'Mayank Jain Banda Mutha',
    role: 'Co-Founder & CTO',
    bio: 'Aerospace engineer with industry experience at Dhruva Space and Cosmoserve Space across spacecraft engineering, mission systems and hardware development. Mayank leads spacecraft architecture, flight systems and hardware engineering.',
  },
]

const principles = [
  {
    heading: 'Physics First',
    body: 'Systems must remain grounded in the physical environment in which spacecraft operate.',
  },
  {
    heading: 'Operationally Useful',
    body: 'A technically impressive feature that does not improve a real mission is not enough.',
  },
  {
    heading: 'Autonomy With Control',
    body: 'Autonomous systems must operate within clear safety and mission constraints.',
  },
  {
    heading: 'Long-Term Architecture',
    body: 'Every layer should strengthen the infrastructure required for larger spacecraft fleets and more complex missions.',
  },
]

const buildingItems = [
  { name: 'IkirereSim', desc: 'Mission engineering, digital twin and spacecraft simulation.' },
  { name: 'IkirereOrbit', desc: 'Space domain awareness, orbital intelligence and conjunction analysis.' },
  { name: 'IkirereMesh', desc: 'Autonomous decision-making, coordination and fleet operations.' },
  { name: 'Spacecraft Systems', desc: 'The physical infrastructure these systems are designed to support and ultimately operate.' },
]

const capabilities = [
  {
    title: 'Telecommunications',
    desc: 'Voice communications. Data and broadband connectivity. Coverage for areas where terrestrial infrastructure is limited or uneconomic.',
  },
  {
    title: 'Earth Observation',
    desc: 'Agricultural and crop intelligence. Environmental and climate monitoring. Infrastructure and road mapping. Logistics and geographic intelligence.',
  },
  {
    title: 'Security & Defense',
    desc: 'Persistent monitoring. Situational awareness. Strategic and sovereign space capability.',
  },
]

export default function About() {
  usePageSEO({ title: 'About', description: 'Ikirere is a research and engineering company building mission software, orbital intelligence, autonomous systems and future spacecraft infrastructure.', path: '/about' })
  const missionRef   = useReveal()
  const buildingRef  = useReveal()
  const directionRef = useReveal()
  const howRef       = useReveal()
  const teamRef      = useReveal()
  const longTermRef  = useReveal()

  return (
    <>
      {/* -- Page hero ---------------------------------------- */}
      <section
        className="relative overflow-hidden"
        style={{ padding: '80px 0 64px', borderBottom: '1px solid #e2e8f0' }}
      >
        <div
          className="absolute pointer-events-none"
          style={{ top: '-60px', right: '-40px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(200,134,10,0.05) 0%, transparent 65%)', borderRadius: '50%' }}
          aria-hidden
        />
        <div className="max-w-[720px] mx-auto px-8 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-px" style={{ background: 'linear-gradient(to right, transparent, #1E5FA8)' }} />
            <Label>About Ikirere</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.1', color: '#111827', marginBottom: '16px' }}>
            Building the Infrastructure for<br />
            <span style={{ color: '#0A2463' }}>Autonomous Space Systems</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '540px' }}>
            Ikirere is a research and engineering company building mission software, orbital intelligence, autonomous systems and future spacecraft infrastructure.
          </p>
        </div>
      </section>

      {/* -- Why We Exist ------------------------------------- */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={missionRef} className="reveal">
          <Label>Mission</Label>
          <h2 className="text-2xl mb-6" style={h2}>Space Operations Are Becoming a Systems Problem</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Spacecraft are becoming more capable, fleets are becoming larger and the orbital environment is becoming more complex.</p>
            <p>Engineering, orbital awareness and mission operations are still often handled across disconnected systems.</p>
            <p>Ikirere is building a common architecture across those layers.</p>
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* -- What We Are Building ------------------------------ */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={buildingRef} className="reveal">
          <Label>What We Are Building</Label>
          <h2 className="text-2xl mb-6" style={h2}>One Technical Foundation</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)', marginBottom: '24px' }}>
            {buildingItems.map((item, i) => (
              <div key={item.name} style={{
                padding: '24px 28px',
                borderBottom: i < buildingItems.length - 1 ? '1px solid #e2e8f0' : 'none',
                background: '#fff',
              }}>
                <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '6px', letterSpacing: '-0.01em' }}>{item.name}</p>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7' }}>{item.desc}</p>
              </div>
            ))}
          </div>

          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            These are not separate ambitions. They are parts of one operating architecture for space systems.
          </p>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* -- Company Direction --------------------------------- */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={directionRef} className="reveal">
          <Label>Vision</Label>
          <h2 className="text-2xl mb-6" style={h2}>Autonomous Multipurpose Orbital Infrastructure</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '24px' }}>
            Ikirere is building toward a coordinated fleet of multipurpose spacecraft that can provide capability across telecommunications, Earth observation and security. Customers access the capability they need without taking on the full burden of designing, launching and operating dedicated spacecraft.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {capabilities.map((c, i) => (
              <div key={c.title}
                style={{
                  padding: '28px 24px',
                  background: '#fff',
                  borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '6px', letterSpacing: '-0.01em' }}>{c.title}</p>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.65' }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* -- How We Work --------------------------------------- */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={howRef} className="reveal">
          <Label>Philosophy</Label>
          <h2 className="text-2xl mb-6" style={h2}>Build. Validate. Operate.</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '24px' }}>
            Ikirere works from physics, engineering constraints and real operational requirements. We build systems that can be tested, measured and progressively trusted with more responsibility.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {principles.map((b, i) => (
              <div key={b.heading}
                style={{ padding: '28px 28px 28px 24px', borderBottom: i < principles.length - 1 ? '1px solid #e2e8f0' : 'none', borderLeft: '3px solid #e2e8f0', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
              >
                <p style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827', marginBottom: '8px' }}>{b.heading}</p>
                <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: '1.75' }}>{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* -- Team ---------------------------------------------- */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={teamRef} className="reveal">
          <Label>Team</Label>
          <h2 className="text-2xl mb-10" style={h2}>The Founding Team</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {team.map((m, i) => (
              <div key={m.name} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', padding: '28px 28px', background: '#fff', borderBottom: i < team.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                {m.photo ? (
                  <>
                    <img
                      src={m.photo}
                      alt={m.name}
                      onError={(e) => {
                        const t = e.currentTarget
                        t.style.display = 'none'
                        const fb = t.nextSibling as HTMLElement
                        if (fb) fb.style.display = 'flex'
                      }}
                      style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top', flexShrink: 0, display: 'block', border: '2px solid #e2e8f0' }}
                    />
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #0A2463, #1E5FA8)', display: 'none', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: '14px', flexShrink: 0, letterSpacing: '0.04em' }}>
                      {m.initials}
                    </div>
                  </>
                ) : (
                  <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #0A2463, #1E5FA8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: '14px', flexShrink: 0, letterSpacing: '0.04em' }}>
                    {m.initials}
                  </div>
                )}
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>{m.name}</p>
                  <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px', marginBottom: '10px', letterSpacing: '0.02em' }}>{m.role}</p>
                  <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: '1.7' }}>{m.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* -- Built for the Long Term --------------------------- */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={longTermRef} className="reveal">
          <Label>Long Term</Label>
          <h2 className="text-2xl mb-6" style={h2}>Built for the Long Term</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Ikirere is building the systems required to engineer, understand and operate increasingly autonomous spacecraft.</p>
            <p>The ambition is not a single software product or a single satellite.</p>
            <p>It is infrastructure.</p>
          </div>
        </div>
      </section>
    </>
  )
}
