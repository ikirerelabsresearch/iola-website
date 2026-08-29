import { useEffect, useRef } from 'react'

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
    role: 'Founder & CEO · Kigali, Rwanda',
    bio: 'Founder, systems architect, and researcher focused on autonomous systems, space technology, spacecraft autonomy, and long-term aerospace innovation. Leads company strategy, research direction, product development, and technical vision.',
  },
  {
    initials: 'MM',
    photo: '/mayank.jpeg',
    name: 'Mayank Jain Banda Mutha',
    role: 'Co-Founder & Head of Spacecraft Systems · India',
    bio: 'Aerospace engineer focused on spacecraft systems, mission design, and nanosatellite development. Contributes across systems engineering, spacecraft architecture, hardware development, and long-term technical execution of the IOLA roadmap.',
  },
  {
    initials: 'AD',
    photo: '/alph.jpg',
    name: 'Alph Doamekpor',
    role: 'Strategy & Aerospace Advisor · Germany',
    bio: 'Aerospace advisor with experience across major international space organizations including ESA, NASA, and EUMETSAT. Provides guidance across mission architecture, systems engineering, and long-term aerospace strategy.',
  },
]

const beliefs = [
  {
    heading: 'First Principles Thinking',
    body: 'We begin with the underlying physics, constraints, and realities of the problem rather than assumptions about how things have always been done.',
  },
  {
    heading: 'Long-Term Thinking',
    body: 'Space systems require patience. Meaningful advances are measured in years, not weeks.',
  },
  {
    heading: 'Validation Before Claims',
    body: 'Capabilities are validated through research, testing, and evidence before they become part of the company narrative.',
  },
  {
    heading: 'Progress Through Iteration',
    body: 'Complex systems are built step by step. Every stage should reduce uncertainty and increase confidence.',
  },
]

const buildingItems = [
  { name: 'IkirereSim', desc: 'Mission engineering and simulation.' },
  { name: 'IkirereOrbit', desc: 'Orbital awareness and traffic risk.' },
  { name: 'IkirereMesh', desc: 'Autonomy and fleet coordination under development.' },
  { name: 'Future IOLA Spacecraft', desc: 'The physical infrastructure these systems are ultimately being built to operate.' },
]

export default function About() {
  const missionRef  = useReveal()
  const buildingRef = useReveal()
  const purposeRef  = useReveal()
  const teamRef     = useReveal()
  const beliefRef   = useReveal()

  return (
    <>
      {/* ── Page hero ─────────────────────────────────── */}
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
            <Label>About IOLA</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.1', color: '#111827', marginBottom: '16px' }}>
            Building The Operating Infrastructure For<br />
            <span style={{ color: '#0A2463' }}>Autonomous Space Systems</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '540px' }}>
            Ikirere Orbital Labs is a research and engineering company building autonomous multipurpose orbital infrastructure. Our work begins with software, progresses through autonomy and flight validation, and ultimately leads to IOLA-owned spacecraft operating as a coordinated fleet.
          </p>
        </div>
      </section>

      {/* ── Why We Exist ─────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={missionRef} className="reveal">
          <Label>Mission</Label>
          <h2 className="text-2xl mb-6" style={h2}>Why We Exist</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Space systems are becoming more numerous, more capable and more operationally complex.</p>
            <p>Designing a spacecraft remains fragmented across specialised tools. Understanding the live orbital environment requires another operational layer. Coordinating fleets introduces still more decisions that cannot scale indefinitely through human operators alone.</p>
            <p>We believe these problems converge.</p>
            <p>A reusable spacecraft fleet requires a reusable operating architecture beneath it.</p>
            <p>That is what IOLA is building.</p>
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── What We Are Building ─────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={buildingRef} className="reveal">
          <Label>What We Are Building</Label>
          <h2 className="text-2xl mb-6" style={h2}>The IOLA System</h2>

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
            These are not four separate ambitions. They are stages of one system.
          </p>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Long-Term Purpose ────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={purposeRef} className="reveal">
          <Label>Vision</Label>
          <h2 className="text-2xl mb-6" style={h2}>One Spacecraft Family. Multiple Missions. One Coordinated Fleet.</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>IOLA intends to operate autonomous multipurpose spacecraft supporting applications across telecommunications, climate and environmental monitoring, agriculture, mapping, and security and defence.</p>
            <p>Customers ultimately access capability rather than having to build and operate an entire satellite system themselves.</p>
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Team ──────────────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={teamRef} className="reveal">
          <Label>Team</Label>
          <h2 className="text-2xl mb-10" style={h2}>The People Building IOLA</h2>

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

      {/* ── Philosophy ───────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={beliefRef} className="reveal">
          <Label>Philosophy</Label>
          <h2 className="text-2xl mb-10" style={h2}>Principles That Guide Our Work</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {beliefs.map((b, i) => (
              <div key={b.heading}
                style={{ padding: '28px 28px 28px 24px', borderBottom: i < beliefs.length - 1 ? '1px solid #e2e8f0' : 'none', borderLeft: '3px solid #e2e8f0', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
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
    </>
  )
}
