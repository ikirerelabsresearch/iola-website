import { useEffect, useRef, Suspense, lazy } from 'react'
import { Link } from 'react-router'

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
      <ellipse
        cx="820" cy="560"
        rx="380" ry="200"
        fill="url(#horizonGlow)"
      />
      <defs>
        <radialGradient id="horizonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#C8860A" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#C8860A" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

// ── Partner logos — real assets from /public ─────────────────────────────────
const logoStyle: React.CSSProperties = {
  height: '28px',
  width: 'auto',
  maxWidth: '120px',
  objectFit: 'contain',
  objectPosition: 'left center',
  filter: 'none',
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
const products = [
  {
    name: 'IkirereSim',
    heading: 'Engineer the mission before committing to hardware.',
    body: 'Configure spacecraft, model missions, run physics-based orbital simulations, execute manoeuvres, monitor telemetry and compare configurations in one engineering environment.',
    highlight: 'Change a component or mission assumption and immediately see the mission consequence.',
  },
  {
    name: 'IkirereOrbit',
    heading: 'Know what is happening in orbit.',
    body: 'Live Space Domain Awareness and Space Traffic Control for tracking orbital objects, screening conjunction risk and understanding the operational environment around a mission.',
    highlight: null as string | null,
  },
]

const progression = [
  { label: 'SIM', desc: 'Design, simulate, analyse.' },
  { label: 'MESH', desc: 'Reason, coordinate, decide.' },
  { label: 'FLIGHT', desc: 'Validate the stack on real spacecraft.' },
  { label: 'FLEET', desc: 'Operate multipurpose spacecraft as shared infrastructure.' },
]

const stages = [
  {
    n: 'TODAY', title: 'Mission Engineering & Orbital Awareness', active: true,
    desc: 'IkirereSim and IkirereOrbit provide tools spacecraft teams can use today for mission engineering, validation and orbital awareness.',
  },
  {
    n: 'NEXT', title: 'Autonomy & Flight Validation', active: false,
    desc: 'IkirereMesh is being developed and validated inside the simulation environment before progressing toward flight hardware.',
  },
  {
    n: 'LONG TERM', title: 'Owned Orbital Infrastructure', active: false,
    desc: 'A coordinated fleet of IOLA spacecraft providing communications, observation, mapping and security-related capability as services.',
  },
]

const traction = [
  { icon: <img src="/deep-learning-indaba.png" alt="Deep Learning Indaba" style={logoStyle} />, desc: 'Deep Learning Indaba' },
  { icon: <img src="/google-1-1.svg"           alt="Google"              style={logoStyle} />, desc: 'Google' },
  { icon: <img src="/nvidia.svg"               alt="NVIDIA"              style={logoStyle} />, desc: 'NVIDIA' },
  { icon: <img src="/station-f.jpg"            alt="Station F"           style={logoStyle} />, desc: 'Station F' },
]

const engagements = [
  { title: 'Customer & Pilot Projects', desc: 'Real spacecraft or mission problems.' },
  { title: 'Research Collaborations', desc: 'Scoped technical work with concrete outputs.' },
  { title: 'Industry & Government Partnerships', desc: 'Mission software, orbital intelligence and autonomous systems.' },
  { title: 'Strategic Capital', desc: 'Long-term partners aligned with the progression from software to flight infrastructure.' },
]

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const productsRef  = useReveal()
  const progressRef  = useReveal()
  const stageRef     = useReveal()
  const tractRef     = useReveal()
  const engageRef    = useReveal()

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
                Ikirere Orbital Labs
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
              Building Autonomous Multipurpose<br />
              <span style={{ color: '#0A2463' }}>Orbital Infrastructure</span>
            </h1>

            <p className="mb-10" style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.65' }}>
              Ikirere Orbital Labs is building the software and spacecraft infrastructure required to design, validate and eventually operate autonomous multipurpose satellite fleets.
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
                Explore Our Products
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
                Work With Us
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

      {/* ── Products ─────────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={productsRef} className="reveal">
          <Label>Products</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>
            Useful Space Infrastructure Starts Before Flight
          </h2>
          <p style={{ color: '#64748b', maxWidth: '620px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            Spacecraft become expensive long before they reach orbit. Mission assumptions, hardware choices, orbital conditions and operational decisions interact across an entire system. We build the tools required to understand those interactions before flight, operate safely once missions are live, and progressively move toward autonomous fleet operations.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {products.map((p, i) => (
              <div key={p.name}
                style={{
                  padding: '36px 40px',
                  background: i === 0 ? '#f0f4f9' : '#fff',
                  borderLeft: i === 0 ? '3px solid #0A2463' : '3px solid transparent',
                  borderRight: i === 0 ? '1px solid #e2e8f0' : 'none',
                }}>
                <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#1E5FA8', marginBottom: '16px' }}>
                  {p.name}
                </p>
                <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', letterSpacing: '-0.01em', lineHeight: 1.4, marginBottom: '12px' }}>
                  {p.heading}
                </p>
                <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: '1.65' }}>
                  {p.body}
                </p>
                {p.highlight && (
                  <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#0A2463', lineHeight: '1.65', marginTop: '14px' }}>
                    {p.highlight}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Progression ──────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={progressRef} className="reveal">
          <Label>Architecture</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>
            From Engineering Software to Autonomous Flight
          </h2>
          <p style={{ color: '#64748b', maxWidth: '580px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            The software is not the destination. It is the operating foundation required to make the spacecraft and fleet possible.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {progression.map((p, i) => (
              <div key={p.label}
                style={{
                  padding: '32px 24px',
                  background: i === 0 ? '#f0f4f9' : '#fff',
                  borderLeft: i === 0 ? '3px solid #0A2463' : 'none',
                  borderRight: i < 3 ? '1px solid #e2e8f0' : 'none',
                }}>
                <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: i === 0 ? '#0A2463' : '#94a3b8', marginBottom: '10px' }}>
                  {p.label}
                </p>
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.65' }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Building In Sequence ──────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={stageRef} className="reveal">
          <Label>Our Approach</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>Building In Sequence</h2>
          <p style={{ color: '#64748b', maxWidth: '580px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            Each stage builds on validated work from the one before it. The objective is steady, evidence-based progression from engineering software to operational spacecraft.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {stages.map((s, i) => (
              <div key={s.n}
                style={{
                  padding: '36px 32px',
                  background: s.active ? '#f0f4f9' : '#fff',
                  borderLeft: s.active ? '3px solid #0A2463' : '3px solid transparent',
                  borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                  transition: 'background 0.2s',
                }}>
                <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: s.active ? '#0A2463' : '#94a3b8', marginBottom: '16px' }}>
                  {s.n}
                </p>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: s.active ? '#0A2463' : '#111827', marginBottom: '10px', letterSpacing: '-0.01em' }}>
                  {s.title}
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7' }}>{s.desc}</p>
                {s.active && (
                  <div className="flex items-center gap-2 mt-5"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '7px',
                      fontSize: '10px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase',
                      color: '#0A2463', background: 'rgba(10,36,99,0.07)',
                      padding: '4px 12px', borderRadius: '100px',
                    }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulse 2s ease infinite' }} />
                    Available now
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Evidence ──────────────────────────────────── */}
      <section className="py-24 px-8" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div className="max-w-[1100px] mx-auto">
          <Label>Philosophy</Label>
          <h2 className="text-3xl mb-3" style={h2Style}>Build. Validate. Strengthen. Launch.</h2>
          <p style={{ fontSize: '0.95rem', color: '#64748b', maxWidth: '580px', marginBottom: '32px', lineHeight: '1.7' }}>
            We develop against physics, engineering constraints and real operational problems. Software is tested before it reaches flight systems. Autonomy is evaluated before it is trusted with spacecraft decisions. Hardware assumptions are validated before capital is committed. The objective is not to demonstrate isolated technology. It is to steadily remove the risks between an engineering idea and an operational system.
          </p>

          <div style={{
            position: 'relative', borderRadius: '10px', overflow: 'hidden',
            border: '1px solid #d1d9e6',
            height: '480px',
            background: '#0a0e1a',
            boxShadow: '0 4px 24px rgba(10,36,99,0.12), 0 1px 4px rgba(0,0,0,0.08)',
          }}>
            <iframe
              src="https://orbit.ikirere.com"
              title="IkirereOrbit — live orbital awareness"
              loading="lazy"
              style={{ width: '100%', height: '100%', border: 'none', display: 'block', pointerEvents: 'none' }}
              sandbox="allow-scripts allow-same-origin"
            />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,14,26,0.6) 0%, transparent 45%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 24px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', pointerEvents: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulse 2s ease infinite' }} />
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>IkirereOrbit — live</span>
              </div>
              <a href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer"
                style={{ fontSize: '13px', color: '#fff', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '5px', pointerEvents: 'all', transition: 'gap 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.gap = '9px')}
                onMouseLeave={e => (e.currentTarget.style.gap = '5px')}>
                Explore IkirereOrbit
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Ecosystem ────────────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={tractRef} className="reveal">
          <Label>Partners & Recognition</Label>
          <h2 className="text-3xl mb-4" style={h2Style}>Built With The Space Ecosystem, Not Apart From It</h2>
          <p style={{ color: '#64748b', maxWidth: '520px', fontSize: '0.95rem', marginBottom: '40px', lineHeight: '1.7' }}>
            These organizations represent communities, ecosystems, and networks that have supported various stages of our development journey.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 overflow-hidden"
            style={{ border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(10,36,99,0.04)' }}>
            {traction.map((t, i) => (
              <div key={i}
                style={{
                  padding: '28px 24px',
                  background: '#fff',
                  borderRight: i < 3 ? '1px solid #e2e8f0' : 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                <div style={{ height: '28px', display: 'flex', alignItems: 'center', color: '#334155', marginBottom: '14px' }}>
                  {t.icon}
                </div>
                <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.6' }}>{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Work With IOLA ───────────────────────────── */}
      <section className="py-24 max-w-[1100px] mx-auto px-8">
        <div ref={engageRef} className="reveal">
          <Label>Work With Us</Label>
          <h2 className="text-3xl mb-4" style={h2Style}>Work With IOLA</h2>
          <p style={{ fontSize: '0.95rem', color: '#64748b', lineHeight: '1.7', maxWidth: '620px', marginBottom: '40px' }}>
            We are working with spacecraft teams, operators, universities, aerospace organisations and government partners on mission engineering, simulation, orbital awareness and future autonomous systems.
          </p>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)', marginBottom: '40px' }}>
            {engagements.map((eng, i) => (
              <div key={eng.title}
                style={{
                  padding: '24px 28px',
                  background: '#fff',
                  borderBottom: i < engagements.length - 1 ? '1px solid #e2e8f0' : 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '6px', letterSpacing: '-0.01em' }}>
                  {eng.title}
                </p>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.65' }}>
                  {eng.desc}
                </p>
              </div>
            ))}
          </div>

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
        </div>
      </section>
    </>
  )
}
