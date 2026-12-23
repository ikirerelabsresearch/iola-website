import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import Closing from '../components/Closing'
import Ladder from '../components/Ladder'
import { countAt, GROUPS, LEVELS, MODELS, type Level } from '../data/models'
import './evidence.css'

/**
 * What was tested on the application as a whole. The flight that was flown twice is run-20261223-182808-4ec201, and again as run-20261223-184339-b3398f:
 * 360,511 samples, 1,752 events and the four bands of the picture were compared value by value on 23 December 2026, and none differs.
 */
const WHOLE: [string, string][] = [
  ['More than 5,000 automated tests', 'Passed for version 1.6.1.'],
  ['The same flight, twice', 'One mission of 100 hours was flown again, and compared second by second. Every recorded value was the same, and so was every pixel of its picture.'],
  ['The orbit against the standard', 'In a ten-minute case without drag, the orbit ended 11 metres from the one given by SGP4, the usual way to predict where a satellite will be.'],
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
            <h1 id="page" className="headline max-w-[11ch]">How the numbers were checked.</h1>
            <div className="lead mt-7 max-w-[33em] space-y-4">
              <p>IkirereSim works a mission out with {MODELS.length} models of the physics. This page lists every one of them: what it computes, how it was checked, and what it leaves out.</p>
              <p>A check holds for the cases stated with it, and no wider.</p>
            </div>
          </div>
          <Ladder />
        </div>
      </section>

      <section className="bench pb-[clamp(4rem,7vw,6.5rem)]" aria-labelledby="whole">
        <div className="wrap">
          <h2 id="whole" className="title">And the application as a whole</h2>
          <dl className="mt-5 grid gap-x-12 gap-y-8 border-t border-line-2 pt-6 md:grid-cols-3">
            {WHOLE.map(([what, how]) => <div key={what}><dt className="font-medium">{what}</dt><dd className="mt-1.5 text-ink-2">{how}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="bench sheet band" aria-labelledby="register">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <h2 id="register" className="heading">Every model</h2>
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
                        <div><dt>How it was checked</dt><dd>{m.checked}</dd></div>
                        <div><dt>Leaves out</dt><dd><ul>{m.omits.map(o => <li key={o}>{o}</li>)}</ul></dd></div>
                      </dl>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="bench band" aria-labelledby="limits">
        <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="limits" className="heading max-w-[14ch]">What this page does not say.</h2>
          <div className="max-w-[40em] space-y-5 text-ink-2">
            <p>It does not say that a mission will succeed. No model here has been compared with hardware on a bench or with a spacecraft in orbit, and radiation is not modelled at all.</p>
            <p>It does not say that IkirereSim complies with a standard. It has not been assessed against one.</p>
            <p>The organisations and publications named here are the references the models were compared with. None of them made, checked or endorses IkirereSim.</p>
          </div>
        </div>
      </section>

      <Closing title="Judge it on a mission you know." action="Request a pilot">Bring a case whose answer you already have. It is the quickest way to see where the numbers hold and where they do not.</Closing>
    </>
  )
}
