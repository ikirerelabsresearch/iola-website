import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { usePageSEO } from '../hooks/usePageSEO'

function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add('visible'); obs.disconnect() } },
      { threshold: 0.08 }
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

const updateTypes = [
  'System releases',
  'Engineering milestones',
  'Research results',
  'Spacecraft development',
  'Customer and pilot work',
  'Partnerships',
  'Flight milestones',
  'Company developments',
]

export default function Updates() {
  usePageSEO({ title: 'Updates', description: 'Engineering milestones, research progress, partnerships and company developments from Ikirere.', path: '/updates' })
  const progressRef  = useReveal()
  const philosophyRef = useReveal()
  const followRef    = useReveal()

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
            <Label>Updates</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.08', color: '#111827', marginBottom: '16px' }}>
            What We Build. What We Learn. What Changes.
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '480px' }}>
            Engineering milestones, research progress, partnerships and company developments from Ikirere.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-[720px] mx-auto px-8">

        {/* ── Progress Over Time ────────────────────────── */}
        <div ref={progressRef} className="reveal" style={{ marginBottom: '56px' }}>
          <Label>Progress</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Progress Over Time</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>We publish meaningful updates when the underlying work materially changes.</p>
            <p>Updates may include:</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '14px' }}>
            {updateTypes.map(item => (
              <div key={item} style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0A2463', flexShrink: 0, display: 'inline-block', opacity: 0.4 }} />
                <span style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.6' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Progress Should Be Visible ────────────────── */}
        <div ref={philosophyRef} className="reveal" style={{ marginBottom: '56px', paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
          <Label>Philosophy</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Progress Should Be Visible</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Deep-tech companies are built through accumulated technical and operational evidence.</p>
            <p>This page records that evidence as Ikirere develops.</p>
          </div>
        </div>

        {/* ── Follow the Work ──────────────────────────── */}
        <div ref={followRef} className="reveal" style={{ paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
          <Label>Follow</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Follow the Work</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '28px' }}>
            For major engineering, research and company updates, follow Ikirere or contact the team directly.
          </p>
          <Link
            to="/contact"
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
            Get in Touch
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
          </Link>
        </div>

      </section>
    </>
  )
}
