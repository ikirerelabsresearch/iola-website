/**
 * What stands behind the product: how its numbers were checked, in three figures, and the people who answer for it.
 * The third figure: run-20261223-182808-4ec201 and run-20261223-184339-b3398f are the third flight of the table, flown twice. Their 360,511 samples,
 * their 1,752 events and the four bands of their pictures were compared value by value on 23 December 2026, and none differs.
 */
import { Link } from 'react-router'
import Portrait from '../components/Portrait'
import { MODELS } from '../data/models'
import { TEAM } from '../data/team'

const CHECKS: [string, string, string][] = [
  ['5,000+', 'automated tests', 'Passed for version 1.6.1.'],
  ['11 m', 'from the reference orbit', 'Against SGP4, at the end of one ten-minute case without drag.'],
  ['Zero', 'differences between two runs', 'The third flight above, flown again: 360,511 samples and one picture, the same in every value.'],
]

export default function Behind() {
  return (
    <section className="bench sheet band" aria-labelledby="behind">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 id="behind" className="heading max-w-[16ch]">What stands behind the numbers.</h2>
          <Link to="/evidence" className="button">How each of the {MODELS.length} models was checked</Link>
        </div>
        <dl className="mt-12 grid gap-x-12 gap-y-9 md:grid-cols-3">
          {CHECKS.map(([figure, what, scope]) => (
            <div key={what} className="flex flex-col border-t border-line-2 pt-5">
              <dt className="order-2 mt-3 font-medium">{what[0].toUpperCase() + what.slice(1)}</dt>
              <dd className="order-1 text-[clamp(2.4rem,4vw,3.4rem)] leading-none font-medium tracking-[-0.03em]">{figure}</dd>
              <dd className="small order-3 mt-1 text-ink-2">{scope}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-[clamp(4.5rem,8vw,7rem)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="heading max-w-[16ch]">Who answers for them.</h2>
          <Link to="/about" className="button">About the company</Link>
        </div>
        <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map(p => (
            <li key={p.name} className="flex gap-4 lg:block">
              <Portrait person={p} className="w-20 shrink-0 lg:w-28" />
              <div className="lg:mt-4">
                <h3 className="font-medium">{p.name}</h3>
                <p className="small text-ink-3">{p.role}</p>
                <p className="small mt-1.5 text-ink-2">{p.known}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
