/**
 * What IkirereSim does, in four steps. Choosing a step opens its page of the application in the window below. The steps are radio
 * buttons and the style sheet does the rest, so they work before the page is live and without scripts. The application's own tabs,
 * inside the window, are labels of the same buttons.
 */
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import Screen, { type ScreenName } from '../components/Screen'
import './product.css'

/** `tab` is where the application draws the tab of the step: from the left and across, in the 1,440 pixels of the window. */
const STEPS: { screen: ScreenName; name: string; ask: string; body: string; shown: string; tab: [number, number] }[] = [
  {
    screen: 'define', name: 'Define', ask: 'Mission objectives and requirements', tab: [548, 78],
    body: 'Set objectives, targets and constraints. They become the numbered requirements every simulation is evaluated against.',
    shown: 'The Mission page before a simulation: seven requirements, ready to be evaluated.',
  },
  {
    screen: 'configure', name: 'Configure', ask: 'Spacecraft and subsystems', tab: [638, 74],
    body: 'Build the spacecraft from a component catalogue, selecting the closest match to your hardware. Mass, power and data budgets update with every change.',
    shown: 'The Design page: a spacecraft of thirteen components, drawn to their dimensions.',
  },
  {
    screen: 'simulate', name: 'Simulate', ask: 'Mission performance in orbit', tab: [722, 84],
    body: 'Run the complete mission. Orbit, attitude, power, temperature, data and ground contacts are simulated on one timeline.',
    shown: 'The Simulate page, four days into the mission. The green line is the radio link between the spacecraft and the ground station in Kigali.',
  },
  {
    screen: 'evaluate', name: 'Evaluate', ask: 'Results against requirements', tab: [812, 82],
    body: 'See which requirements are met, with what margin, and why. Change the design, run it again and compare.',
    shown: 'The Analyze page, comparing two simulations. In the first the battery falls to 18.7 %, so one requirement is not met. The next section shows how the design was corrected.',
  },
]

export default function Product() {
  return (
    <section className="bench sheet band" aria-labelledby="product">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="product" className="heading max-w-[16ch]">Make better decisions before the expensive ones.</h2>
          <div className="max-w-[37em]">
            <p className="lead">
              Design problems are expensive to correct once manufacturing begins, and often impossible to correct in orbit. IkirereSim helps your team find them while the design is still easy to
              change.
            </p>
            <p className="mt-7"><Link to="/systems#film" className="button">Watch the full demonstration</Link></p>
          </div>
        </div>

        <div className="tour">
          <div className="steps" role="radiogroup" aria-label="Choose a step to see its page of IkirereSim">
            {STEPS.map((s, i) => (
              <label key={s.screen}>
                <input type="radio" name="step" id={`step-${s.screen}`} value={s.screen} defaultChecked={i === 0} aria-labelledby={`name-${s.screen}`} aria-describedby={`about-${s.screen}`} />
                <span className="title" id={`name-${s.screen}`}>{s.name}</span>
                <span className="about" id={`about-${s.screen}`}><span className="ask">{s.ask}</span> <span className="body">{s.body}</span></span>
              </label>
            ))}
          </div>
          <div className="window windows">
            {STEPS.map(s => <div key={s.screen} data-step={s.screen}><Screen name={s.screen} /></div>)}
            <div className="in-app" aria-hidden>
              {STEPS.map(s => <label key={s.screen} htmlFor={`step-${s.screen}`} style={{ '--from': s.tab[0], '--across': s.tab[1] } as CSSProperties} />)}
            </div>
          </div>
          <div className="windows note mt-4">{STEPS.map(s => <p key={s.screen} data-step={s.screen}>{s.shown}</p>)}</div>
        </div>
      </div>
    </section>
  )
}
