/** Where the company is going, in its own order: understand, then prove, then trust. */
import { Link } from 'react-router'

const COURSE: [string, string, string][] = [
  ['Now', 'Mission validation', 'One spacecraft and one mission, flown and judged against its requirements.'],
  ['Next', 'Fleet simulation', 'Several spacecraft that share targets, ground stations and data.'],
  ['Future', 'Autonomous operations', 'Decisions made aboard, inside limits that were proved in simulation first.'],
]

export default function Direction() {
  return (
    <section className="night band" aria-labelledby="direction">
      <div className="wrap grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 id="direction" className="heading max-w-[15ch]">From mission validation to autonomous spacecraft.</h2>
          <Link to="/about#vision" className="button mt-8">Our long-term direction</Link>
        </div>
        <div>
          <p className="thesis max-w-[26em]">Missions must be understood before they are flown, and autonomy must be proved before it is trusted.</p>
          <dl className="mt-12 border-l border-line-2">
            {COURSE.map(([when, what, how], i) => (
              <div key={when} className="relative pb-9 pl-8 last:pb-0">
                <span aria-hidden className={`absolute top-[.55em] -left-[5px] h-[9px] w-[9px] rounded-full border-[1.5px] ${i === 0 ? 'border-accent bg-accent' : 'border-ink-3 bg-ground'}`} />
                <dt className="flex flex-wrap items-baseline gap-x-4"><span className="title">{what}</span><span className={`small ${i === 0 ? 'text-accent' : 'text-ink-3'}`}>{when}</span></dt>
                <dd className="mt-1 max-w-[36em] text-ink-2">{how}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
