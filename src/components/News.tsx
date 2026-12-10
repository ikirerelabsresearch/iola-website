import { useState } from 'react'
import { Link } from 'react-router'
import { updates } from '../data/updates'
import { Eyebrow, Chip, Button, Img } from './ui'
import { Horizon } from './Lazy3D'

const filters = ['Featured', 'Engineering', 'Partnership', 'Spacecraft']

export default function News({ limit = 6 }: { limit?: number }) {
  const [f, setF] = useState('Featured')
  const items = updates.filter(u => f === 'Featured' || u.source === f).slice(0, limit)
  return (
    <section className="hair-b">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(240px,1fr)_3fr]">
        <div className="p-6 md:p-12 lg:hair-r hair-b lg:border-b-0">
          <Eyebrow>Latest updates</Eyebrow>
          <div className="flex lg:flex-col flex-wrap gap-2 items-start mb-8">
            {filters.map(x => (
              <button key={x} onClick={() => setF(x)}
                className={`mono text-[11px] px-3 py-2 rounded-[3px] transition-colors ${f === x ? 'border border-ink bg-white' : 'bg-chip text-ink-2 hover:bg-line border border-transparent'}`}>
                {x}
              </button>
            ))}
          </div>
          <Button to="/updates">See all</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-px bg-line">
          {items.map(u => (
            <Link key={u.slug} to={`/updates#${u.slug}`} className="group bg-white p-6 md:p-6 xl:p-7 flex flex-col">
              <div className="media aspect-square mb-6" onClick={u.slug === 'horizon-1' ? e => e.preventDefault() : undefined}>
                {u.slug === 'horizon-1' ? <Horizon label={false} zoom={0.95} /> : <Img src={u.image} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw" />}
              </div>
              <p className="mono text-[11px] text-ink-2 mb-3">{u.date} • {u.source}</p>
              <h3 className="text-[1.2rem] leading-snug tracking-[-0.01em] mb-5 group-hover:underline decoration-1 underline-offset-4">{u.title}</h3>
              <div className="mt-auto flex gap-2 flex-wrap">{u.tags.map(t => <Chip key={t}>{t}</Chip>)}</div>
            </Link>
          ))}
          {Array.from({ length: (3 - (items.length % 3)) % 3 }).map((_, i) => <div key={i} className="bg-white hidden xl:block" />)}
        </div>
      </div>
    </section>
  )
}
