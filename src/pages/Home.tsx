import { useEffect, useRef, Suspense, lazy } from 'react'
import { Link } from 'react-router'
import { usePageSEO } from '../hooks/usePageSEO'

const SatelliteViewer = lazy(() => import('../components/SatelliteViewer'))


// ── Scroll reveal hook ────────────────────────────────────────────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); obs.disconnect() } },
      { threshold: 0.12 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

// ── Orbital arc SVG — extracted from logo geometry ───────────────────────────
function OrbitalArc() {
  const ref = useRef<SVGPathElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const LENGTH = 600
    const SEG    = 220
    const GAP    = LENGTH - SEG

    el.style.strokeDasharray  = `${SEG} ${GAP + SEG}`
    el.style.strokeDashoffset = `${SEG + GAP}`
    el.style.transition = 'none'
    el.style.opacity    = '1'

    let offset = SEG + GAP
    let rafId: number

    const step = () => {
      offset -= 1.6
      if (offset < -SEG) offset = SEG + GAP
      el.style.strokeDashoffset = String(offset)
      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [])
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 1100 640"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <path
        ref={ref}
        className="orbital-line"
        d="M -100 480 Q 300 -80 700 120 Q 960 260 1200 100"
        stroke="#1E5FA8"
        strokeWidth="1"
        strokeOpacity="0.18"
      />
      <path
        d="M -60 520 Q 280 40 660 200 Q 900 320 1200 180"
        stroke="#0A2463"
        strokeWidth="0.5"
        strokeOpacity="0.08"
      />
      <ellipse cx="820" cy="560" rx="380" ry="200" fill="url(#horizonGlow)" />
      <defs>
        <radialGradient id="horizonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C8860A" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#C8860A" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

// ── Section label ─────────────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '10px' }}>
      {children}
    </p>
  )
}

// ── Heading style ─────────────────────────────────────────────────────────────
const h2Style = { fontVariationSettings: "'wght' 580", letterSpacing: '-0.025em', color: '#111827' }

// ── Data ──────────────────────────────────────────────────────────────────────
const systems = [
  {
    name: 'IkirereSim',
    title: 'Mission Engineering & Digital Twin',
    body: 'A physics-first spacecraft engineering environment for mission design, simulation, system analysis and validation.',
    lines: ['Configure the spacecraft.', 'Run the mission.', 'Change an assumption.', 'See the consequence.'],
    cta: 'Explore IkirereSim',
    to: '/about',
  },
  {
    name: 'IkirereOrbit',
    title: 'Space Domain Awareness & Orbital Intelligence',
    body: 'Operational intelligence for an increasingly crowded orbital environment. Track objects, analyse conjunction risk, understand mission context and maintain awareness around spacecraft operations.',
    lines: null as string[] | null,
    cta: 'Explore IkirereOrbit',
    href: 'https://orbit.ikirere.com',
  },
  {
    name: 'IkirereMesh',
    title: 'Autonomous Spacecraft Operations',
    body: 'The autonomy layer for spacecraft decision-making, coordination and fleet operations. IkirereMesh brings mission context, spacecraft state and operational intelligence together to support increasingly autonomous space systems.',
    lines: null as string[] | null,
    cta: 'Explore the Architecture',
    to: '/research',
  },
]

const architecture = [
  { label: 'ENGINEER', desc: 'Mission design, spacecraft modelling, simulation and system validation.' },
  { label: 'UNDERSTAND', desc: 'Orbital awareness, conjunction analysis and operational context.' },
  { label: 'OPERATE', desc: 'Autonomous decision-making, mission operations and fleet coordination.' },
]

const customers = [
  { title: 'Spacecraft Companies', desc: 'Mission design, digital twins, system modelling and engineering workflows.' },
  { title: 'Satellite Operators', desc: 'Orbital intelligence, conjunction analysis and operational awareness.' },
  { title: 'Research & Universities', desc: 'Orbital mechanics, spacecraft simulation and autonomous-system research.' },
  { title: 'Government & Industry', desc: 'Mission systems, orbital intelligence, sovereign space capability and autonomous operations.' },
]

const partners = [
  {
    name: 'Kingdom Built Technologies',
    body: 'Ikirere and Kingdom Built Technologies are jointly advancing IkirereOrbit, combining orbital intelligence with broader mission and operational capabilities.',
  },
  {
    name: 'Tirion Industries',
    body: "Ikirere works with U.S. defense technology company Tirion Industries to extend satellite and space-domain capabilities into multi-domain defense and security intelligence. Tirion’s Archangel platform brings together air, maritime, ground, space and sensor intelligence into a unified operational picture.",
  },
]

const capabilities = [
  { title: 'Telecommunications', desc: 'Voice and data connectivity.' },
  { title: 'Earth Observation', desc: 'Agriculture, environmental monitoring, mapping and infrastructure intelligence.' },
  { title: 'Security & Defense', desc: 'Persistent monitoring, situational awareness and sovereign space capability.' },
]

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Home() {
  usePageSEO({ title: '', description: 'Ikirere builds mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.', path: '/' })
  const systemsRef    = useReveal()
  const archRef       = useReveal()
  const customersRef  = useReveal()
  const partnersRef   = useReveal()
  const directionRef  = useReveal()
  const ctaRef        = useReveal()

  return (
    <>
      {/* ── Hero ─────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{
          paddingTop: 'clamp(40px, 8vw, 60px)',
          paddingBottom: 'clamp(40px, 8vw, 96px)',
          borderBottom: '1px solid #e2e8f0',
          backgroundImage: 'radial-gradient(circle, rgba(10,36,99,0.030) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <OrbitalArc />
        <div
          className="absolute pointer-events-none"
          style={{
            top: '-80px', right: '-80px',
            width: '600px', height: '600px',
            background: 'radial-gradient(circle, rgba(200,134,10,0.06) 0%, rgba(30,95,168,0.04) 45%, transparent 70%)',
            borderRadius: '50%',
          }}
          aria-hidden
        />

        <div className="max-w-[1100px] mx-auto px-8 relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div style={{ flex: '0 0 auto', width: '100%', maxWidth: '460px' }}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-6 h-px" style={{ background: 'linear-gradient(to right, transparent, #1E5FA8)' }} />
              <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#1E5FA8' }}>
                Ikirere
              </p>
            </div>

            <h1
              className="mb-6"
              style={{
                fontSize: 'clamp(1.6rem, 3.2vw, 2.6rem)',
                fontVariationSettings: "'wght' 600",
                letterSpacing: '-0.035em',
                lineHeight: '1.05',
                color: '#111827',
              }}
            >
              Autonomous Infrastructure<br />
              <span style={{ color: '#0A2463' }}>for Space Operations</span>
            </h1>

            <p className="mb-10" style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.65' }}>
              Ikirere builds mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.
            </p>

            <div className="flex gap-3 flex-wrap">
              <Link
                to="/about"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: '#0A2463', color: '#fff',
                  fontSize: '13px', fontWeight: 500, letterSpacing: '0.01em',
                  padding: '10px 22px', borderRadius: '7px',
                  boxShadow: '0 1px 3px rgba(10,36,99,0.3)',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#0d2d7a')}
                onMouseLeave={e => (e.currentTarget.style.background = '#0A2463')}
              >
                Explore Our Systems
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
              </Link>
              <Link
                to="/contact"
                style={{
                  display: 'inline-flex', alignItems: 'center',
                  background: 'transparent', color: '#0A2463',
                  fontSize: '13px', fontWeight: 500,
                  padding: '10px 22px', borderRadius: '7px',
                  border: '1px solid rgba(10,36,99,0.25)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f0f4f9' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(10,36,99,0.25)'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                Work With Ikirere
              </Link>
            </div>
          </div>

          <div style={{ flex: '1 1 0', minWidth: 0, width: '100%', height: 'clamp(280px, 45vw, 480px)', position: 'relative' }}>
            <Suspense fallback={null}>
              <SatelliteViewer transparent />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── What We Build ────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={systemsRef} className="reveal">
          <Label>Systems</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>
            Built for Spacecraft From Design to Operations
          </h2>
          <p style={{ color: '#64748b', maxWidth: '620px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            Modern spacecraft require more than isolated engineering tools. Ikirere brings mission simulation, orbital intelligence and autonomous operations into a common technical foundation built for spacecraft teams, operators and future fleets.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {systems.map((s, i) => (
              <div key={s.name}
                style={{
                  padding: '32px 28px',
                  background: i === 0 ? '#f0f4f9' : '#fff',
                  borderLeft: i === 0 ? '3px solid #0A2463' : '3px solid transparent',
                  borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                  display: 'flex', flexDirection: 'column',
                }}>
                <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#1E5FA8', marginBottom: '14px' }}>
                  {s.name}
                </p>
                <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', letterSpacing: '-0.01em', lineHeight: 1.4, marginBottom: '12px' }}>
                  {s.title}
                </p>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.65', marginBottom: s.lines ? '12px' : 'auto' }}>
                  {s.body}
                </p>
                {s.lines && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: 'auto' }}>
                    {s.lines.map(l => (
                      <p key={l} style={{ fontSize: '13px', color: '#475569', fontWeight: 500, lineHeight: '1.6' }}>{l}</p>
                    ))}
                  </div>
                )}
                <div style={{ marginTop: '20px' }}>
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noopener noreferrer"
                      style={{ fontSize: '12px', fontWeight: 600, color: '#0A2463', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      {s.cta} <span style={{ fontSize: '10px' }}>↗</span>
                    </a>
                  ) : (
                    <Link to={s.to!}
                      style={{ fontSize: '12px', fontWeight: 600, color: '#0A2463', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      {s.cta}
                      <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Architecture ──────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={archRef} className="reveal">
          <Label>Architecture</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>One Operating Architecture</h2>
          <p style={{ color: '#64748b', maxWidth: '580px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            Design. Simulate. Understand. Operate. Ikirere is building a unified technical foundation across spacecraft engineering, orbital intelligence and autonomous operations.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {architecture.map((a, i) => (
              <div key={a.label}
                style={{
                  padding: '32px 28px',
                  background: i === 0 ? '#f0f4f9' : '#fff',
                  borderLeft: i === 0 ? '3px solid #0A2463' : 'none',
                  borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                }}>
                <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: i === 0 ? '#0A2463' : '#94a3b8', marginBottom: '10px' }}>
                  {a.label}
                </p>
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.65' }}>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Who We Work With ──────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={customersRef} className="reveal">
          <Label>Customers</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>Built for Teams Operating in Space</h2>
          <p style={{ color: '#64748b', maxWidth: '620px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            Ikirere works with organisations designing spacecraft, operating missions, conducting space research and building national or commercial space capability.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {customers.map((c, i) => (
              <div key={c.title}
                style={{
                  padding: '28px 32px',
                  background: '#fff',
                  borderRight: i % 2 === 0 ? '1px solid #e2e8f0' : 'none',
                  borderBottom: i < 2 ? '1px solid #e2e8f0' : 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '6px', letterSpacing: '-0.01em' }}>{c.title}</p>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.65' }}>{c.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '32px' }}>
            <Link
              to="/contact"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                fontSize: '13px', fontWeight: 600, color: '#0A2463',
                textDecoration: 'none',
              }}
            >
              Bring Us a Mission
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
            </Link>
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Partnerships ──────────────────────────────── */}
      <section className="py-24 px-8" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div className="max-w-[1100px] mx-auto">
          <div ref={partnersRef} className="reveal">
            <Label>Partnerships</Label>
            <h2 className="text-3xl mb-3" style={h2Style}>Built Across the Space and Deep-Tech Ecosystem</h2>
            <p style={{ color: '#64748b', maxWidth: '620px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
              Ikirere works with technology and industry partners to extend space capability into real operational systems.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 overflow-hidden"
              style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
              {partners.map((p, i) => (
                <div key={p.name}
                  style={{
                    padding: '32px 28px',
                    background: '#fff',
                    borderRight: i === 0 ? '1px solid #e2e8f0' : 'none',
                  }}>
                  <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '10px', letterSpacing: '-0.01em' }}>{p.name}</p>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7' }}>{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Direction ─────────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={directionRef} className="reveal">
          <Label>Orbital Infrastructure</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>The End State Is Physical</h2>
          <p style={{ color: '#64748b', maxWidth: '620px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            Ikirere is building toward autonomous multipurpose spacecraft operating as shared orbital infrastructure. The objective is a coordinated fleet capable of delivering communications, Earth observation and security capabilities without requiring every customer to build and operate an entire satellite system.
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

      {/* ── Research teaser ───────────────────────────── */}
      <section className="py-24 px-8" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div className="max-w-[1100px] mx-auto">
          <Label>Research</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>Research That Moves Systems Forward</h2>
          <p style={{ color: '#64748b', maxWidth: '580px', fontSize: '0.95rem', marginBottom: '32px', lineHeight: '1.7' }}>
            Our research focuses on problems directly connected to spacecraft engineering, orbital operations and autonomy. Every research direction must strengthen a system we intend to build, validate or operate.
          </p>
          <Link
            to="/research"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              fontSize: '13px', fontWeight: 600, color: '#0A2463',
              textDecoration: 'none',
            }}
          >
            Explore Research
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
          </Link>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={ctaRef} className="reveal">
          <Label>Work With Us</Label>
          <h2 className="text-3xl mb-4" style={h2Style}>Bring Us a Spacecraft, Mission or Operational Problem</h2>
          <p style={{ fontSize: '0.95rem', color: '#64748b', lineHeight: '1.7', maxWidth: '620px', marginBottom: '32px' }}>
            We work with spacecraft companies, operators, universities, governments and technology partners. If the problem involves spacecraft simulation, orbital intelligence, autonomous operations or future orbital infrastructure, we should talk.
          </p>

          <div className="flex gap-3 flex-wrap">
            <Link
              to="/contact"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                background: '#0A2463', color: '#fff',
                fontSize: '13px', fontWeight: 500,
                padding: '10px 22px', borderRadius: '7px',
                boxShadow: '0 1px 3px rgba(10,36,99,0.3)',
                transition: 'background 0.2s', whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#0d2d7a')}
              onMouseLeave={e => (e.currentTarget.style.background = '#0A2463')}
            >
              Start a Conversation
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
            </Link>
            <Link
              to="/about"
              style={{
                display: 'inline-flex', alignItems: 'center',
                background: 'transparent', color: '#0A2463',
                fontSize: '13px', fontWeight: 500,
                padding: '10px 22px', borderRadius: '7px',
                border: '1px solid rgba(10,36,99,0.25)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f0f4f9' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(10,36,99,0.25)'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              Explore IkirereSim
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
