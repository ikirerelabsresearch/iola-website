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

const h2Style = { fontVariationSettings: "'wght' 580", letterSpacing: '-0.025em', color: '#111827' }

const areas = [
  'Spacecraft engineering',
  'Orbital mechanics',
  'Simulation and numerical methods',
  'Software engineering',
  'Autonomous systems',
  'Machine learning',
  'Reinforcement learning',
  'Embedded and flight software',
  'Communications systems',
  'Spacecraft power and thermal systems',
  'Attitude determination and control',
  'Ground systems',
  'Mission operations',
  'Aerospace systems engineering',
]

const valueLines = [
  'Technical depth.',
  'Ability to learn quickly.',
  'Comfort working across disciplines.',
  'Strong engineering judgment.',
  'Willingness to test assumptions against reality.',
  'Ability to own difficult problems from first principles through implementation.',
]

export default function Careers() {
  usePageSEO({ title: 'Careers', description: 'Ikirere works across spacecraft engineering, software, orbital mechanics, autonomy, simulation and mission operations.', path: '/careers' })
  const contextRef  = useReveal()
  const rolesRef    = useReveal()
  const valuesRef   = useReveal()
  const philoRef    = useReveal()
  const applyRef    = useReveal()

  return (
    <>
      {/* ── Page hero ─────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ padding: '80px 0 64px', borderBottom: '1px solid #e2e8f0' }}
      >
        <div className="absolute pointer-events-none" style={{ top: '-60px', right: '-40px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(200,134,10,0.05) 0%, transparent 65%)', borderRadius: '50%' }} aria-hidden />
        <div className="max-w-[720px] mx-auto px-8 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-px" style={{ background: 'linear-gradient(to right, transparent, #1E5FA8)' }} />
            <Label>Careers</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.08', color: '#111827', marginBottom: '16px' }}>
            Build Systems That Operate<br />
            <span style={{ color: '#0A2463' }}>in Space</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '500px' }}>
            Ikirere works across spacecraft engineering, software, orbital mechanics, autonomy, simulation and mission operations.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-[720px] mx-auto px-8">

        {/* ── Why Ikirere ────────────────────────────── */}
        <div ref={contextRef} className="reveal" style={{ marginBottom: '56px' }}>
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            <div style={{ padding: '12px 20px', background: '#f0f4f9', borderBottom: '1px solid #e2e8f0', borderLeft: '3px solid #0A2463' }}>
              <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#1E5FA8' }}>Why Ikirere</p>
            </div>
            <div style={{ padding: '24px 28px', background: '#fff', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h2 className="text-2xl" style={h2Style}>Small Team. Large Technical Surface.</h2>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.8' }}>
                We are building across the full stack required for autonomous space systems.
              </p>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.8' }}>
                That means engineers at Ikirere work close to the actual problem, not several layers removed from it.
              </p>
            </div>
          </div>
        </div>

        {/* ── Where We Need People ─────────────────────── */}
        <div ref={rolesRef} className="reveal" style={{ marginBottom: '56px' }}>
          <Label>Areas We Care About</Label>
          <h2 className="text-2xl mb-8" style={h2Style}>Where We Need People</h2>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {areas.map((area, i) => (
              <div key={area}
                style={{
                  display: 'flex', gap: '16px', alignItems: 'center',
                  padding: '14px 24px',
                  borderBottom: i < areas.length - 1 ? '1px solid #f1f5f9' : 'none',
                  background: '#fff',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
              >
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#0A2463', flexShrink: 0 }} />
                <p style={{ fontWeight: 500, fontSize: '14px', color: '#111827' }}>{area}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── What Matters Here ──────────────────────────── */}
        <div ref={valuesRef} className="reveal" style={{ marginBottom: '56px' }}>
          <Label>Culture</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>What Matters Here</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {valueLines.map(line => (
              <p key={line} style={{ fontSize: '15px', fontVariationSettings: "'wght' 560", color: '#1e293b', lineHeight: '1.6' }}>
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* ── Long-Term Thinking ────────────────────────── */}
        <div ref={philoRef} className="reveal" style={{ marginBottom: '56px', paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
          <Label>Long Term</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>We Are Building for Flight</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>The work at Ikirere is intended to move beyond prototypes.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p>Software should reach operators.</p>
              <p>Autonomous systems should reach spacecraft.</p>
              <p>Spacecraft should reach orbit.</p>
            </div>
            <p>We want people who want to build through that entire journey.</p>
          </div>
        </div>

        {/* ── Apply ─────────────────────────────────────── */}
        <div ref={applyRef} className="reveal" style={{ paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
          <Label>Apply</Label>
          <h2 className="text-2xl mb-5" style={h2Style}>Work on Something That Has to Survive Reality</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '28px' }}>
            If your background aligns with the problems we are working on, send us a concise note explaining what you have built and what you want to work on.
          </p>
          <a
            href="mailto:research@ikirere.com"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: '#0A2463', color: '#fff',
              fontSize: '13px', fontWeight: 500,
              padding: '10px 22px', borderRadius: '7px',
              boxShadow: '0 1px 3px rgba(10,36,99,0.3)',
              transition: 'background 0.2s',
              textDecoration: 'none',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#0d2d7a')}
            onMouseLeave={e => (e.currentTarget.style.background = '#0A2463')}
          >
            Contact Ikirere
          </a>
        </div>

      </section>
    </>
  )
}
