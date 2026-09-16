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
  {
    title: 'Orbital Dynamics & Mission Simulation',
    status: 'Active Research',
    body: 'Propagation, manoeuvres, orbital environments, mission geometry and spacecraft behaviour.',
    bullets: null as string[] | null,
  },
  {
    title: 'Spacecraft Systems Modelling',
    status: 'Active Research',
    body: 'Power, thermal, communications, attitude, payload and subsystem interactions.',
    bullets: null as string[] | null,
  },
  {
    title: 'Autonomous Mission Systems',
    status: 'Research & Development',
    body: 'Planning, coordination, decision-making, learning and safe autonomous operations.',
    bullets: null as string[] | null,
  },
  {
    title: 'Space Domain Awareness',
    status: 'Active Research',
    body: 'Orbital traffic, conjunction risk, object behaviour and operational context.',
    bullets: null as string[] | null,
  },
  {
    title: 'Simulation-to-Flight Systems',
    status: 'Research & Development',
    body: 'Keeping simulation, ground software and future flight systems technically coherent.',
    bullets: null as string[] | null,
  },
]

const currentWorkItems = [
  'Spacecraft digital twins',
  'Orbital propagation and manoeuvre modelling',
  'Autonomous spacecraft decision systems',
  'Multi-agent coordination',
  'Conjunction and orbital-risk analysis',
  'Spacecraft subsystem modelling',
  'Simulation-to-flight interfaces',
  'Mission-control systems',
]

const collaborationOutcomes = [
  'Validated models',
  'Real mission studies',
  'Experimental results',
  'Publishable technical work',
  'Systems that can move toward operational use',
]

export default function Research() {
  usePageSEO({ title: 'Research', description: 'Ikirere investigates the engineering problems that determine how spacecraft are designed, operated and trusted with increasing autonomy.', path: '/research' })
  const philosophyRef = useReveal()
  const areasRef      = useReveal()
  const currentRef    = useReveal()
  const collabRef     = useReveal()

  return (
    <>
      {/* ── Page hero ─────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ padding: '80px 0 64px', borderBottom: '1px solid #e2e8f0' }}
      >
        <div className="absolute pointer-events-none" style={{ top: '-60px', right: '-40px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(30,95,168,0.05) 0%, transparent 65%)', borderRadius: '50%' }} aria-hidden />
        <div className="max-w-[720px] mx-auto px-8 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-px" style={{ background: 'linear-gradient(to right, transparent, #1E5FA8)' }} />
            <Label>Research</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.08', color: '#111827', marginBottom: '16px' }}>
            Research Before Flight
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '520px' }}>
            Ikirere investigates the engineering problems that determine how spacecraft are designed, operated and trusted with increasing autonomy.
          </p>
        </div>
      </section>

      {/* ── Research Philosophy ────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={philosophyRef} className="reveal">
          <Label>Approach</Label>
          <h2 className="text-2xl mb-4" style={h2Style}>Research Must Change What We Can Build</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '16px' }}>
            Our research is tied directly to the systems we engineer.
          </p>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            We focus on problems where better models, algorithms or system architectures can materially improve spacecraft design, mission operations or autonomous decision-making.
          </p>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Research Areas ────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={areasRef} className="reveal">
          <Label>Research Areas</Label>
          <h2 className="text-2xl mb-4" style={h2Style}>Core Research Areas</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {areas.map((a, i) => (
              <div key={a.title} style={{
                padding: '28px 28px 28px 24px',
                borderBottom: i < areas.length - 1 ? '1px solid #e2e8f0' : 'none',
                borderLeft: '3px solid #e2e8f0',
                background: '#fff',
                transition: 'border-left-color 0.2s, background 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', gap: '12px' }}>
                  <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', letterSpacing: '-0.01em' }}>{a.title}</p>
                  <span style={{
                    fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase',
                    color: a.status === 'Active Research' ? '#0A2463' : '#64748b',
                    background: a.status === 'Active Research' ? 'rgba(10,36,99,0.07)' : '#f1f5f9',
                    padding: '3px 9px', borderRadius: '100px', whiteSpace: 'nowrap', flexShrink: 0,
                  }}>
                    {a.status}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7', marginBottom: a.bullets ? '10px' : 0 }}>{a.body}</p>
                {a.bullets && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {a.bullets.map(b => (
                      <div key={b} style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0A2463', flexShrink: 0, display: 'inline-block', opacity: 0.4 }} />
                        <span style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.6' }}>{b}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Current Work ──────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={currentRef} className="reveal">
          <Label>Current Work</Label>
          <h2 className="text-2xl mb-4" style={h2Style}>What We Are Working On</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '16px' }}>
            Current research supports IkirereSim, IkirereOrbit, IkirereMesh and the spacecraft systems that connect them.
          </p>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '16px' }}>
            Selected work includes:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {currentWorkItems.map(c => (
              <div key={c} style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0A2463', flexShrink: 0, display: 'inline-block', opacity: 0.5 }} />
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.7' }}>{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Collaboration ─────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={collabRef} className="reveal">
          <Label>Collaboration</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Research With Us</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '16px' }}>
            We collaborate with universities, laboratories, aerospace teams and independent researchers working on problems relevant to spacecraft engineering and autonomous space systems.
          </p>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '16px' }}>
            We are particularly interested in collaborations that produce:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '28px' }}>
            {collaborationOutcomes.map(c => (
              <div key={c} style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0A2463', flexShrink: 0, display: 'inline-block', opacity: 0.5 }} />
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.7' }}>{c}</p>
              </div>
            ))}
          </div>
          <a
            href="/contact"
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
            Discuss a Research Collaboration
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
          </a>
        </div>
      </section>
    </>
  )
}
