import { Fragment } from 'react'
import { Link } from 'react-router'
import Closing from '../components/Closing'
import PageHead from '../components/PageHead'
import Unbroken from '../components/Unbroken'
import { updates, when, type Update } from '../data/updates'
import { asset } from '../site'

/** Where an entry leads, from what it is about. */
function Onward({ update: { tags } }: { update: Update }) {
  if (tags.includes('IkirereSim')) return <><Link to="/systems" className="button">Explore IkirereSim</Link><Link to="/evidence" className="button">Model coverage and validation</Link></>
  if (tags.includes('IkirereOrbit')) return <a href="https://orbit.ikirere.com" target="_blank" rel="noopener" className="button">Open IkirereOrbit</a>
  return null
}

/** The product comes first. Orbit and research follow under a heading of their own. */
const isProduct = (u: Update) => u.tags.includes('IkirereSim')
const GROUPS = [{ name: null, entries: updates.filter(isProduct) }, { name: 'IkirereOrbit', entries: updates.filter(u => !isProduct(u)) }]

export default function Updates() {
  return (
    <>
      <section className="bench" aria-label="Updates">
        <PageHead title="Updates">IkirereSim releases and engineering milestones.</PageHead>
        <div className="wrap pb-[clamp(3rem,6vw,5rem)]">
          {GROUPS.map(({ name, entries }) => <Fragment key={name}>
            {name && <p className="lead border-t border-line pt-[clamp(2.75rem,5vw,4.5rem)] pb-8 text-ink">{name}</p>}
            {entries.map((u, i) => (
            <article key={u.slug} id={u.slug} aria-labelledby={`${u.slug}-title`} className="grid gap-x-16 gap-y-7 border-t border-line py-[clamp(2.75rem,5vw,4.5rem)] lg:grid-cols-[1fr_1.7fr]">
              <div>
                <p className="figure font-medium">{when(u.date)}</p>
                <p className="small text-ink-3">{u.source}</p>
                <img src={asset(u.image)} width={u.size[0]} height={u.size[1]} alt="" loading={name || i ? 'lazy' : 'eager'} className="mt-6 aspect-[3/2] w-full max-w-[26rem] rounded-xl object-cover outline-1 -outline-offset-1 outline-black/10" />
              </div>
              <div>
                <h2 id={`${u.slug}-title`} className="heading max-w-[25ch]"><Unbroken>{u.title}</Unbroken></h2>
                <div className="mt-6 max-w-[42em] space-y-4 text-ink-2">{u.body.map(p => <p key={p}>{p}</p>)}</div>
                <div className="mt-8 flex flex-wrap gap-3"><Onward update={u} /></div>
              </div>
            </article>
            ))}
          </Fragment>)}
        </div>
      </section>
      <Closing title="See the current release.">A live demo of IkirereSim 1.6.1, on a mission relevant to your team.</Closing>
    </>
  )
}
