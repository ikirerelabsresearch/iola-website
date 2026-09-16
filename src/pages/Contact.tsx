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

export default function Contact() {
  usePageSEO({ title: 'Contact', description: 'Ikirere works with spacecraft companies, operators, universities, government organisations, technology partners and investors.', path: '/contact' })
  const optionsRef      = useReveal()
  const partnershipsRef = useReveal()
  const connectRef      = useReveal()
  const philoRef        = useReveal()
  const closingRef      = useReveal()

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
            <Label>Contact</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.1', color: '#111827', marginBottom: '16px' }}>
            {"Bring Us a Spacecraft"}<br />
            <span style={{ color: '#0A2463' }}>or Mission Problem</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '480px' }}>
            Ikirere works with spacecraft companies, operators, universities, government organisations, technology partners and investors.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-[720px] mx-auto px-8">

        {/* ── Contact Options ───────────────────────────── */}
        <div ref={optionsRef} className="reveal" style={{ marginBottom: '56px' }}>
          <Label>Contact Options</Label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>

            <div style={{ padding: '28px 28px 28px 24px', borderBottom: '1px solid #e2e8f0', borderLeft: '3px solid #0A2463', background: '#f8fafc' }}>
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Customers & Pilot Projects</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                For spacecraft simulation, mission engineering, orbital intelligence, conjunction analysis or autonomous-operations requirements.
              </p>
              <a href="mailto:research@ikirere.com" style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'underline', textDecorationColor: 'rgba(10,36,99,0.3)' }}>
                research@ikirere.com
              </a>
            </div>

            <div style={{ padding: '28px 28px 28px 24px', borderBottom: '1px solid #e2e8f0', borderLeft: '3px solid transparent', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
            >
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Research Collaboration</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                For work involving orbital mechanics, spacecraft systems, simulation, autonomous systems, reinforcement learning or related technical research.
              </p>
              <a href="mailto:research@ikirere.com" style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'underline', textDecorationColor: 'rgba(10,36,99,0.3)' }}>
                research@ikirere.com
              </a>
            </div>

            <div style={{ padding: '28px 28px 28px 24px', borderBottom: '1px solid #e2e8f0', borderLeft: '3px solid transparent', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
            >
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Technical & Industry Partnerships</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                For spacecraft systems, mission software, ground infrastructure, autonomy, aerospace engineering or flight-integration partnerships.
              </p>
              <a href="mailto:research@ikirere.com" style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'underline', textDecorationColor: 'rgba(10,36,99,0.3)' }}>
                research@ikirere.com
              </a>
            </div>

            <div style={{ padding: '28px 28px 28px 24px', borderBottom: '1px solid #e2e8f0', borderLeft: '3px solid transparent', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
            >
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Government & Strategic Partnerships</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                For sovereign space capability, mission systems, orbital intelligence, security applications and long-term infrastructure programmes.
              </p>
              <a href="mailto:research@ikirere.com" style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'underline', textDecorationColor: 'rgba(10,36,99,0.3)' }}>
                research@ikirere.com
              </a>
            </div>

            <div style={{ padding: '28px 28px 28px 24px', borderLeft: '3px solid transparent', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
            >
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Investment</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                For investors interested in autonomous space systems, orbital infrastructure, aerospace software and spacecraft platforms.
              </p>
              <a href="mailto:jason@ikirere.com" style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'underline', textDecorationColor: 'rgba(10,36,99,0.3)' }}>
                jason@ikirere.com
              </a>
            </div>

          </div>
        </div>

        {/* ── Partnerships ─────────────────────────────── */}
        <div ref={partnershipsRef} className="reveal" style={{ marginBottom: '56px' }}>
          <Label>Partnerships</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Working Across Industries</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '24px' }}>
            Ikirere works with U.S. technology partners including Kingdom Built Technologies and Tirion Industries across orbital intelligence, space systems and defense applications.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>

            <div style={{ padding: '28px 28px 28px 24px', borderBottom: '1px solid #e2e8f0', borderLeft: '3px solid transparent', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
            >
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Kingdom Built Technologies</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7' }}>
                Joint work on IkirereOrbit and orbital-intelligence capabilities.
              </p>
            </div>

            <div style={{ padding: '28px 28px 28px 24px', borderLeft: '3px solid transparent', background: '#fff', transition: 'border-left-color 0.2s, background 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = '#0A2463'; (e.currentTarget as HTMLElement).style.background = '#f8fafc' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = '#fff' }}
            >
              <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '8px', letterSpacing: '-0.01em' }}>Tirion Industries</p>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7' }}>
                Integration of satellite and space-domain capability into defense and security intelligence applications.
              </p>
            </div>

          </div>
        </div>

        {/* ── Connect ───────────────────────────────────── */}
        <div ref={connectRef} className="reveal" style={{ marginBottom: '56px' }}>
          <Label>Connect</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Additional Resources</h2>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {[
              {
                label: 'LinkedIn',
                content: (
                  <a href="https://www.linkedin.com/company/ikirere-orbital-labs-africa" target="_blank" rel="noopener noreferrer"
                    style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', transition: 'opacity 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
                    Ikirere Orbital Labs
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 10L10 2M10 2H5M10 2v5"/></svg>
                  </a>
                ),
              },
              {
                label: 'Research',
                content: (
                  <Link to="/research"
                    style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'none', transition: 'opacity 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
                    Research Page
                  </Link>
                ),
              },
              {
                label: 'Updates',
                content: (
                  <Link to="/updates"
                    style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'none', transition: 'opacity 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
                    Company Updates
                  </Link>
                ),
              },
              {
                label: 'Platform',
                content: (
                  <a href="https://orbit.ikirere.com" target="_blank" rel="noopener noreferrer"
                    style={{ color: '#0A2463', fontSize: '14px', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', transition: 'opacity 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
                    orbit.ikirere.com
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 10L10 2M10 2H5M10 2v5"/></svg>
                  </a>
                ),
              },
            ].map((row, i, arr) => (
              <div key={row.label} style={{ display: 'flex', gap: '24px', alignItems: 'center', padding: '18px 24px', borderBottom: i < arr.length - 1 ? '1px solid #f1f5f9' : 'none', background: '#fff' }}>
                <span style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#94a3b8', minWidth: '64px' }}>{row.label}</span>
                <div>{row.content}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Response Philosophy ───────────────────────── */}
        <div ref={philoRef} className="reveal" style={{ marginBottom: '56px', paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
          <Label>Response Philosophy</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Every Serious Inquiry Is Read</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Tell us:</p>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li>who you are</li>
              <li>what mission or problem you are working on</li>
              <li>what capability you need</li>
              <li>where you believe Ikirere can contribute</li>
            </ul>
            <p>Serious technical, commercial, government and investment inquiries are reviewed directly by the founding team.</p>
          </div>
        </div>

        {/* ── Closing ───────────────────────────────────── */}
        <div ref={closingRef} className="reveal" style={{ paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
          <Label>Get In Touch</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Start the Conversation</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '28px' }}>
            If you have a real spacecraft problem, a mission question, or a partnership opportunity, we would like to hear from you.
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
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
          </a>
        </div>

      </section>
    </>
  )
}
