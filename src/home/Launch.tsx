/** The launch film, under the first screen: what IkirereSim is for, in half a minute. The full demonstration is on the IkirereSim page. */
import { Link } from 'react-router'
import Film from '../components/Film'

export default function Launch() {
  return (
    <section className="bench band landing" id="launch" aria-labelledby="launch-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
          <div>
            <h2 id="launch-title" className="heading">Fly the mission before you build the satellite.</h2>
            <p className="lead mt-4 max-w-[36em]">A satellite that has not been built, and a battery problem found in time to correct it.</p>
          </div>
          <Link to="/systems#film" className="button">Watch the full demonstration</Link>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]"><Film name="ikirere-launch" title="Ikirere: simulate before you manufacture" length="0:37" captions /></div>
        <p className="small mt-4 text-ink-2">
          Music: ‘Supernova’ by <a href="https://www.scottbuckley.com.au" className="link">Scott Buckley</a>, edited, <a href="https://creativecommons.org/licenses/by/4.0/" className="link">CC BY 4.0</a>. The narration is a synthetic voice.
        </p>
      </div>
    </section>
  )
}
