import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import Closing from '../components/Closing'
import Ladder from '../components/Ladder'
import { countAt, GROUPS, LEVELS, MODELS, type Level } from '../data/models'
import './evidence.css'

/**
 * What was tested on the application as a whole. The mission that was simulated twice is run-20261223-182808-4ec201, and again as run-20261223-184339-b3398f:
 * 360,511 samples, 1,752 events and the four bands of the picture were compared value by value on 23 December 2026, and none differs.
 */
const WHOLE: [string, string][] = [
  ['More than 5,000 automated tests', 'Passed for version 1.6.1.'],
  ['Reproducibility', 'A 100-hour mission was simulated twice and compared second by second. Every recorded value and every pixel of its image was identical.'],
  ['Orbit propagation against SGP4', 'In a ten-minute test case without drag, the propagated position ended 11 metres from SGP4, the standard satellite orbit model.'],
]

const CHOICES: ('all' | Level)[] = ['all', 'reference', 'analytical', 'unverified']
const levelOf = (id: Level) => LEVELS.find(l => l.id === id)!

export default function Evidence() {
  const [show, setShow] = useState<'all' | Level>('all')
  const [allOpen, setAllOpen] = useState(false)
  const register = useRef<HTMLDivElement>(null)
  const { hash } = useLocation()

  // A link to one model opens it.
  useEffect(() => {
    const model = hash && document.getElementById(hash.slice(1))
    if (model instanceof HTMLDetailsElement) { setShow('all'); model.open = true }
  }, [hash])

  const openAll = (open: boolean) => {
    setAllOpen(open)
    register.current?.querySelectorAll('details').forEach(d => { d.open = open })
  }

  return (
    <>
      <section className="bench pt-[clamp(3.5rem,7vw,6.5rem)] pb-[clamp(4rem,7vw,6.5rem)]" aria-labelledby="page">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h1 id="page" className="headline max-w-[13ch]">Verification &amp; validation</h1>
            <div className="lead mt-7 max-w-[33em] space-y-4">
              <p>IkirereSim 1.6.1 is built on {MODELS.length} engineering models. This register documents what each one computes, how it was verified, and the scope of that verification.</p>
              <p>Results apply to the version and test cases stated with each model.</p>
            </div>
          </div>
          <Ladder />
        </div>
      </section>

      <section className="bench pb-[clamp(4rem,7vw,6.5rem)]" aria-labelledby="whole">
        <div className="wrap">
          <h2 id="whole" className="title">Application-level verification</h2>
          <dl className="mt-5 grid gap-x-12 gap-y-8 border-t border-line-2 pt-6 md:grid-cols-3">
            {WHOLE.map(([what, how]) => <div key={what}><dt className="font-medium">{what}</dt><dd className="mt-1.5 text-ink-2">{how}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="bench sheet band" aria-labelledby="register">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <h2 id="register" className="heading">Model register</h2>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="levels" role="group" aria-label="Show models by level">
                {CHOICES.map(c => (
                  <button key={c} type="button" aria-pressed={show === c} onClick={() => setShow(c)}>
                    {c === 'all' ? 'All' : levelOf(c).name} <span className="figure">{c === 'all' ? MODELS.length : countAt(c)}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="link small" onClick={() => openAll(!allOpen)}>{allOpen ? 'Close every entry' : 'Open every entry'}</button>
            </div>
          </div>

          <div ref={register}>
            {GROUPS.map(group => (
              <section key={group.name} className="group-of-models" aria-label={group.name} hidden={show !== 'all' && !group.models.some(m => m.level === show)}>
                <h3 className="title">{group.name}</h3>
                <div className="rows">
                  {group.models.map(m => (
                    <details key={m.id} id={m.id} className="entry" hidden={show !== 'all' && m.level !== show}>
                      <summary>
                        <span className="title">{m.name}</span>
                        <span className="small text-ink-2">{m.measured && <><b className="font-medium text-ink">{m.measured[0]}</b> {m.measured[1]}</>}</span>
                        <span className="mark" data-tone={levelOf(m.level).tone}>{levelOf(m.level).name}</span>
                      </summary>
                      <dl>
                        <div><dt>Computes</dt><dd>{m.computes}</dd></div>
                        <div><dt>Verification</dt><dd>{m.checked}</dd></div>
                        <div><dt>Outside its scope</dt><dd><ul>{m.omits.map(o => <li key={o}>{o}</li>)}</ul></dd></div>
                      </dl>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="bench band" aria-labelledby="scope">
        <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="scope" className="heading">Validation scope</h2>
          <div className="max-w-[40em] text-ink-2">
            <p>
              This evidence covers IkirereSim 1.6.1, in the test cases stated with each model. It rests on independent references, exact formulas, hand calculations and published values;
              correlation with hardware tests and in-orbit measurements is not yet part of it. Radiation, component-level temperatures and probability of collision are outside the current
              model set. Results inform engineering decisions and complement formal verification. They do not constitute flight qualification, certification or compliance with a standard, and
              the organisations cited as references have not reviewed or endorsed the software.
            </p>
            <p className="mt-6"><a href="#register" className="link">Open the full model register</a></p>
          </div>
        </div>
      </section>

      <Closing title="Benchmark it on a mission you know." to="/contact?for=evaluation" action="Request a technical evaluation">Bring a mission with established results, and compare them with IkirereSim’s, model by model.</Closing>
    </>
  )
}
