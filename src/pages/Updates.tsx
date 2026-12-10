import { useEffect, useRef, useState } from 'react'
import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Reveal, Chip, Button, Img, Eyebrow } from '../components/ui'
import { Horizon } from '../components/Lazy3D'
import { updates } from '../data/updates'

const phases = [
  { n: 'Phase 1', t: 'Live orbital state', s: 'Complete', slug: 'live-orbital-state-phase-1' },
  { n: 'Phase 2', t: 'Orbital intelligence', s: 'Complete', slug: 'orbital-intelligence-phase-2' },
  { n: 'Phase 3', t: 'IkirereMesh coordination', s: 'In progress', slug: 'ikireremesh-phase-3' },
]

const filters = ['All', 'Engineering', 'Partnership', 'Spacecraft']

export default function Updates() {
  usePageSEO({ title: 'Updates', description: 'Engineering milestones, research progress, partnerships and company developments from Ikirere.', path: '/updates' })
  const [f, setF] = useState('All')
  const rail = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const on = () => {
      const el = rail.current
      if (!el) return
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      setProgress(Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height)))
    }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])

  const list = updates.filter(u => f === 'All' || u.source === f)

  return (
    <>
      <Hero image="/media/horizon.webp" title="News & Updates" subtitle="Engineering milestones, research progress, partnerships and company developments." />

      {/* Roadmap strip */}
      <section className="hair-b bg-ink text-white">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10">
          {phases.map((p, i) => (
            <a key={p.n} href={`#${p.slug}`} className="group bg-ink px-6 md:px-10 py-8 relative overflow-hidden hover:bg-[#151922] transition-colors">
              <div className="flex items-center justify-between mono text-[11px] text-white/60 mb-4">
                <span>{p.n}</span>
                <span className="flex items-center gap-2">{p.s === 'In progress' ? <span className="live-dot" /> : <span className="inline-block w-[7px] h-[7px] bg-solar" />}{p.s}</span>
              </div>
              <p className="text-[1.35rem] tracking-[-0.015em]">{p.t}</p>
              <div className="absolute left-0 bottom-0 h-[2px] bg-white/10 w-full">
                <div className={`h-full ${p.s === 'Complete' ? 'bg-solar w-full' : 'bg-live w-1/3 animate-pulse'}`} style={{ transitionDelay: `${i * 150}ms` }} />
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-6 flex flex-wrap items-center gap-2">
          <span className="mono text-[11px] text-ink-3 mr-3">Filter</span>
          {filters.map(x => (
            <button key={x} onClick={() => setF(x)}
              className={`mono text-[11px] px-3 py-2 rounded-[3px] transition-colors ${f === x ? 'bg-ink text-white' : 'bg-chip text-ink-2 hover:bg-line'}`}>{x}</button>
          ))}
          <span className="ml-auto mono text-[11px] text-ink-3">{list.length} entries</span>
        </div>
      </section>

      <div ref={rail} className="relative">
        {/* timeline rail */}
        <div className="hidden md:block absolute top-0 bottom-0 left-[max(calc((100vw-1440px)/2+24px),24px)] w-px bg-line">
          <div className="w-px bg-ink origin-top" style={{ height: `${progress * 100}%` }} />
        </div>

        {list.map(u => (
          <section key={u.slug} id={u.slug} className="hair-b scroll-mt-24 group">
            <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-4 lg:col-span-4 p-6 md:p-12 md:pl-16 md:hair-r relative">
                <span className="hidden md:block absolute left-[19px] top-[54px] w-[11px] h-[11px] rounded-full border-2 border-ink bg-white group-hover:bg-ink transition-colors" />
                <div className="md:sticky md:top-28">
                  <Reveal>
                    <p className="mono text-[11px] text-ink-2 mb-5">{u.date} • {u.source}</p>
                    <div className="media aspect-[4/3] mb-5">
                      {u.slug === 'horizon-1' ? <Horizon label={false} /> : <Img src={u.image} className="parallax" sizes="(min-width: 768px) 32vw, 100vw" />}
                    </div>
                    <div className="flex gap-2 flex-wrap">{u.tags.map(t => <Chip key={t}>{t}</Chip>)}</div>
                  </Reveal>
                </div>
              </div>
              <div className="md:col-span-8 lg:col-span-8 p-6 md:p-12 lg:p-16">
                <Reveal className="max-w-[760px]">
                  <Eyebrow>{u.source}</Eyebrow>
                  <h2 className="h-section mb-7">{u.title}</h2>
                  <div className="body-lg space-y-5 first-letter:text-ink">{u.body.map((p, i) => <p key={i}>{p}</p>)}</div>
                  <div className="mt-9 flex gap-3 flex-wrap">
                    {u.slug === 'horizon-1' && <Button to="/hardware" arrow>Explore Horizon-1</Button>}
                    {u.tags.includes('IkirereOrbit') && <Button href="https://orbit.ikirere.com">Open IkirereOrbit</Button>}
                    {u.tags.includes('IkirereMesh') && <Button to="/systems#mesh" arrow>See IkirereMesh</Button>}
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="bg-mist hair-b">
        <Reveal className="max-w-[980px] mx-auto px-6 py-20 text-center">
          <h2 className="h-section mb-6">Progress Should Be Visible.</h2>
          <p className="body-lg text-ink-3 max-w-[640px] mx-auto mb-9">Deep-tech companies are built through accumulated technical and operational evidence. This page records that evidence as Ikirere develops.</p>
          <Button to="/contact" variant="solid">Get in touch</Button>
        </Reveal>
      </section>
    </>
  )
}
