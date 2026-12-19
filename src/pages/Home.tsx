import { Link } from 'react-router'
import { usePageSEO } from '../hooks/usePageSEO'
import News from '../components/News'

const workflow = [
  { title: 'Define', body: 'Set the mission objectives, orbit and constraints that matter.' },
  { title: 'Configure', body: 'Assemble a representative spacecraft and configure its payload and subsystems.' },
  { title: 'Simulate', body: 'Run physics-first models and examine mission and subsystem behaviour.' },
  { title: 'Evaluate', body: 'Change assumptions, compare outcomes and identify what needs deeper engineering.' },
]
const audiences = [
  { title: 'Satellite builders', body: 'Test early mission concepts and spacecraft configurations before detailed design.' },
  { title: 'Space agencies', body: 'Explore representative mission scenarios and establish technical evaluation criteria.' },
  { title: 'Research teams', body: 'Investigate spacecraft behaviour and compare model assumptions in a shared environment.' },
]
export default function Home() {
  usePageSEO({ title: 'Mission Validation for Satellite Builders', description: 'IkirereSim is the mission validation sandbox for satellite builders. Evaluate spacecraft and mission concepts before detailed engineering and manufacturing.', path: '/' })
  return (
    <>
      <section className="bg-[#e5e8eb] bg-[radial-gradient(ellipse_at_top_right,#ffffff_0%,#e5e8eb_45%,#d3d9df_100%)] pt-32 pb-16 md:pt-40 md:pb-24 border-b border-line">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid lg:grid-cols-[0.95fr_1.05fr] items-center gap-12 lg:gap-16">
          <div>
            <p className="mono text-[#34596c] mb-5 font-medium">IkirereSim</p>
            <h1 className="display text-[clamp(2.9rem,5.1vw,5.4rem)] max-w-[13ch]">The mission validation sandbox for satellite builders.</h1>
            <div className="mt-8 text-[clamp(1.05rem,1.5vw,1.35rem)] text-ink-2 leading-[1.7] font-medium">
              <p>Validate before you engineer.</p>
              <p>Simulate before you manufacture.</p>
              <p>Reduce mission risk before committing capital.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-solid">Request a pilot <span aria-hidden>↗</span></Link>
              <Link to="/systems#sim" className="btn btn-outline">Explore IkirereSim</Link>
            </div>
          </div>
          <div style={{ position: "relative", top: -8 }} className="rounded-2xl overflow-hidden border border-[#aeb7c0] bg-[#10151c] shadow-[0_18px_60px_rgba(20,30,45,.16)]">
            <div className="flex items-center justify-between bg-[#f8f9fa] border-b border-[#c7cdd4] px-4 py-3">
              <span className="font-medium text-sm">IkirereSim</span><span className="mono !text-[10px] text-ink-3">Product demonstration</span>
            </div>
            <video className="block w-full aspect-video object-contain" src="/media/ikirere-sim.mp4" poster="/media/ikirere-sim-poster.jpg" controls playsInline preload="metadata" aria-label="IkirereSim product demonstration" />
            <div className="px-4 py-3 text-[13px] text-white/70">Mission configuration, simulation and analysis</div>
          </div>
        </div>
      </section>
      <section className="bg-white border-b border-line">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24">
          <h2 className="h-section max-w-[20ch]">Make better decisions before the expensive ones.</h2>
          <p className="body-lg mt-5 max-w-[60ch]">IkirereSim gives mission teams a physics-first environment to test ideas and investigate trade-offs before committing detailed engineering resources. It complements specialist tools and formal verification.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-line mt-12">
            {workflow.map((step, i) => <article key={step.title} className="p-6 md:p-8 border-b border-line last:border-b-0 sm:border-r lg:border-b-0 lg:last:border-r-0 min-h-[200px]">
              <p className="mono text-[#34596c] mb-6">0{i + 1}</p><h3 className="text-2xl font-medium tracking-tight mb-3">{step.title}</h3><p className="text-ink-2 leading-relaxed">{step.body}</p>
            </article>)}
          </div>
        </div>
      </section>
      <section className="bg-[#f0f2f4] border-b border-line">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24 grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
          <div><h2 className="h-section max-w-[19ch]">Built for teams engineering the next mission.</h2><p className="body-lg mt-5 max-w-[45ch]">Bring a representative mission, specific constraints or a configuration you want to evaluate. We'll define the scope and expected outcomes together.</p><Link to="/contact" className="btn btn-solid mt-7">Discuss an evaluation</Link></div>
          <div className="border-t border-line">{audiences.map(a => <article key={a.title} className="py-6 border-b border-line grid sm:grid-cols-[1fr_1.4fr] gap-2 sm:gap-6"><h3 className="text-xl font-medium">{a.title}</h3><p className="text-ink-2 leading-relaxed">{a.body}</p></article>)}</div>
        </div>
      </section>
      <section className="bg-[#14212b] text-white">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-20 grid lg:grid-cols-2 gap-10">
          <div><h2 className="h-section">From mission validation to autonomous spacecraft.</h2><p className="mt-4 text-white/75 leading-relaxed max-w-[55ch]">Single-spacecraft simulation is our starting point. Multi-spacecraft modelling, autonomous coordination and future flight systems are longer-term research and development.</p><Link to="/about#vision" className="inline-block mt-6 underline underline-offset-4">Our long-term direction</Link></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/20 border border-white/20 self-center">
            {['Mission validation', 'Fleet simulation', 'Autonomous operations'].map((x,i)=><div key={x} className={'p-5 ' + (i===0?'bg-[#e9edf0] text-ink':'bg-[#14212b] text-white')}><p className="mono mb-3">{i===0?'Now':i===1?'Next':'Future'}</p><p className="font-medium text-lg">{x}</p></div>)}
          </div>
        </div>
      </section>
      <News limit={3}/>
    </>
  )
}
