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

const h2Style = { fontVariationSettings: "'wght' 580", letterSpacing: '-0.025em', color: '#111827' }

const areas = [
  {
    title: 'Orbital Dynamics & Mission Simulation',
    status: 'Active Research',
    body: 'Propagation, manoeuvres, orbital environments and mission behaviour.',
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
    body: 'Planning, coordination, learning and safe decision-making.',
    bullets: null as string[] | null,
  },
  {
    title: 'Space Domain Awareness',
    status: 'Active Research',
    body: 'Orbital traffic, conjunction risk and operational context.',
    bullets: null as string[] | null,
  },
  {
    title: 'Simulation-to-Flight Systems',
    status: 'Research & Development',
    body: 'Keeping ground, simulation and future flight software coherent.',
    bullets: null as string[] | null,
  },
]

const collaborators = [
  'Researchers',
  'Universities',
  'Aerospace engineers',
  'Technical collaborators',
]

export default function Research() {
  const areasRef    = useReveal()
  const collabRef   = useReveal()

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
            We investigate the engineering problems that must be solved before autonomous spacecraft can be trusted in operation.
          </p>
        </div>
      </section>

      {/* ── Research Areas ────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={areasRef} className="reveal">
          <Label>Research Areas</Label>
          <h2 className="text-2xl mb-4" style={h2Style}>Core Research Areas</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '32px' }}>
            The following research domains contribute directly to our long-term objective of developing autonomous multipurpose nanosatellites.
          </p>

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

      {/* ── Open Collaboration ────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={collabRef} className="reveal">
          <Label>Open Collaboration</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Work With Us</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '16px' }}>
            We welcome conversations with researchers, universities, aerospace engineers, and technical collaborators whose work aligns with ours.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '28px' }}>
            {collaborators.map(c => (
              <div key={c} style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0A2463', flexShrink: 0, display: 'inline-block', opacity: 0.5 }} />
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.7' }}>{c}</p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '28px' }}>
            If your work aligns with our mission, we would like to hear from you.
          </p>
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
            Get In Touch
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
          </a>
        </div>
      </section>
    </>
  )
}
