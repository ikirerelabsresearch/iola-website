import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Reveal, Chip, Button } from '../components/ui'
import { updates } from '../data/updates'

export default function Updates() {
  usePageSEO({ title: 'Updates', description: 'Engineering milestones, research progress, partnerships and company developments from Ikirere.', path: '/updates' })

  return (
    <>
      <Hero image="/media/horizon.webp" title="News & Updates" subtitle="Engineering milestones, research progress, partnerships and company developments." credit="ISS040-E-80833 · NASA" />

      {updates.map(u => (
        <section key={u.slug} id={u.slug} className="hair-b scroll-mt-24">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3 p-6 md:p-12 md:hair-r">
              <Reveal>
                <p className="mono text-[11px] text-ink-2 mb-5">{u.date} • {u.source}</p>
                <div className="media aspect-[4/3] mb-5"><img src={u.image} alt="" loading="lazy" /></div>
                <div className="flex gap-2 flex-wrap">{u.tags.map(t => <Chip key={t}>{t}</Chip>)}</div>
              </Reveal>
            </div>
            <div className="md:col-span-8 lg:col-span-9 p-6 md:p-12">
              <Reveal className="max-w-[760px]">
                <h2 className="h-section mb-6">{u.title}</h2>
                <div className="body-lg space-y-4">{u.body.map((p, i) => <p key={i}>{p}</p>)}</div>
                {u.slug === 'horizon-1' && <div className="mt-8"><Button to="/hardware" arrow>Explore Horizon-1</Button></div>}
              </Reveal>
            </div>
          </div>
        </section>
      ))}
    </>
  )
}
