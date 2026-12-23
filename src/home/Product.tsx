/** IkirereSim's four parts. The steps above the window choose what it shows, and so do the application's own tabs inside it. */
import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import Screen, { type ScreenName } from '../components/Screen'
import './product.css'

const STEPS: { id: ScreenName; name: string; ask: string; body: string; tab: [number, number] }[] = [
  { id: 'inputs', name: 'Mission', ask: 'What job, and why', tab: [548, 76],
    body: 'State the objective, the targets and the requirements by number. Every value the engine will read is listed with where it came from, and marked confirmed, assumed or missing.' },
  { id: 'design', name: 'Design', ask: 'What craft', tab: [636, 76],
    body: 'Assemble the spacecraft from a catalogue in which every value names its source. Mass, power, data and thermal budgets follow, and a part that cannot fit says why.' },
  { id: 'world', name: 'Simulate', ask: 'What happens', tab: [722, 84],
    body: 'Fly it. Orbit, attitude, power, temperature, data and ground contact run together on one clock, and the same inputs give the same run.' },
  { id: 'analyze', name: 'Analyze', ask: 'Did it do the job', tab: [812, 82],
    body: 'Read each verdict with its reason, follow a signal back to its cause, compare one run with another, and export the evidence.' },
]

export default function Product() {
  const [on, setOn] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: on + 1, ArrowLeft: on - 1, Home: 0, End: STEPS.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = (to + STEPS.length) % STEPS.length
    setOn(next)
    tabs.current[next]?.focus()
  }

  return (
    <section className="bench sheet band" aria-labelledby="product">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="product" className="heading max-w-[14ch]">From a sentence, to orbit, to proof.</h2>
          <div className="max-w-[36em]">
            <p className="lead">
              One project holds the mission, the spacecraft, every run and what you concluded from it. It runs on your own computer, and needs no network to fly.
            </p>
            <p className="mt-6 flex flex-wrap gap-3">
              <Link to="/systems" className="button">Explore IkirereSim</Link>
              <Link to="/systems#film" className="button">Watch the film</Link>
            </p>
          </div>
        </div>

        <div className="steps" role="tablist" aria-label="The four parts of IkirereSim" onKeyDown={onKeyDown}>
          {STEPS.map((s, i) => (
            <button key={s.id} ref={el => { tabs.current[i] = el }} type="button" role="tab" id={`step-${s.id}`} aria-describedby={`about-${s.id}`}
              aria-selected={on === i} aria-controls={`window-${s.id}`} tabIndex={on === i ? 0 : -1} onClick={() => setOn(i)}>
              <span className="title">{s.name}</span>
              <span className="ask">{s.ask}</span>
              <span className="body" id={`about-${s.id}`} aria-hidden>{s.body}</span>
            </button>
          ))}
        </div>
        <p className="body-below">{STEPS[on].body}</p>

        <div className="window windows">
          {STEPS.map((s, i) => (
            <div key={s.id} id={`window-${s.id}`} role="tabpanel" aria-labelledby={`step-${s.id}`} data-on={on === i || undefined} inert={on !== i}>
              <Screen name={s.id} />
            </div>
          ))}
          {/* The application's own tabs, live for a pointer. The steps above do the same for everyone. */}
          <div className="in-app" aria-hidden>
            {STEPS.map((s, i) => <span key={s.id} style={{ left: `${s.tab[0] / 14.4}%`, width: `${s.tab[1] / 14.4}%` }} onClick={() => setOn(i)} />)}
          </div>
        </div>
        <p className="note mt-4">IkirereSim 1.6.1, showing the same recorded mission.</p>
      </div>
    </section>
  )
}
