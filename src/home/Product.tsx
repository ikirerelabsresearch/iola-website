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
    screen: 'define', name: 'Define', ask: 'What must the satellite achieve?', tab: [548, 78],
    body: 'Say what it has to do, where, and by when. These become the requirements that the flight is judged on.',
    shown: 'The Mission page before a flight: seven requirements, and none of them tested yet.',
  },
  {
    screen: 'configure', name: 'Configure', ask: 'What will do it?', tab: [638, 74],
    body: 'Put the satellite together from a catalogue of typical parts, choosing the ones nearest to yours. Its mass, power and data are worked out again after every change.',
    shown: 'The Design page: a satellite of thirteen parts, drawn from their sizes.',
  },
  {
    screen: 'simulate', name: 'Simulate', ask: 'What happens in orbit?', tab: [722, 84],
    body: 'Fly the mission. See where the satellite is, how much power it has, how warm it gets and when it can send data to the ground.',
    shown: 'The Simulate page, four days into the mission. The green dot is the ground station in Kigali, and the line from it is the radio link to the satellite.',
  },
  {
    screen: 'evaluate', name: 'Evaluate', ask: 'Did it do its job?', tab: [812, 82],
    body: 'See which requirements were met, by how much, and why. Change one thing, fly again and compare.',
    shown: 'The Analyze page, comparing two flights. In the first the battery fell to 18.7 %, so one requirement is not met. The next section tells how that was put right.',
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
              A mistake in a satellite is expensive to put right once it is being built, and often impossible once it is in orbit. IkirereSim helps you find it while the satellite is still a
              design on your screen.
            </p>
            <p className="mt-7"><Link to="/systems#film" className="button">Watch the film</Link></p>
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
