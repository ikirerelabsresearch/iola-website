/** Who the product is for, told as the decision each of them has to make. */
import { Link } from 'react-router'

const TEAMS: [string, string, string][] = [
  ['Satellite builders', 'Which orbit, camera, battery and radio to commit to.', 'Fly the candidates against the same requirements and keep the one that holds, with the margin on each.'],
  ['Space agencies', 'Whether a proposed mission can do what it promises.', 'Set the requirements yourself, fly the proposed design, and judge it on a record you can open and repeat.'],
  ['Research teams', 'How far a result depends on what was assumed.', 'Change one assumption, fly again, and compare the two runs signal by signal.'],
]

export default function Teams() {
  return (
    <section className="bench sheet band" aria-labelledby="teams">
      <div className="wrap">
        <h2 id="teams" className="heading max-w-[18ch]">Built for teams engineering the next mission.</h2>
        <div className="rows mt-12">
          {TEAMS.map(([who, decision, work]) => (
            <div key={who} className="grid gap-x-10 gap-y-2 py-7 lg:grid-cols-[1fr_1.35fr_1.35fr]">
              <h3 className="title">{who}</h3>
              <p className="text-ink">{decision}</p>
              <p className="text-ink-2">{work}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link to="/contact" className="button solid">Request a pilot</Link>
          <p className="max-w-[44em] text-ink-2">Bring a representative mission, a constraint or a configuration you want to evaluate. We define the scope and the expected outcomes with you.</p>
        </div>
      </div>
    </section>
  )
}
