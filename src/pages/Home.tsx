import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import Closing from '../components/Closing'
import UpdateList from '../components/UpdateList'
import Direction from '../home/Direction'
import Flown from '../home/Flown'
import Picture from '../home/Picture'
import Product from '../home/Product'
import Teams from '../home/Teams'
import Trust from '../home/Trust'
import Sandbox from '../sandbox/Sandbox'

export default function Home() {
  return (
    <>
      <Sandbox>
        <h1 className="settle text-[clamp(2.35rem,1.25rem+3.1vw,3.9rem)] leading-[1.03] font-medium tracking-[-0.026em]">The mission validation sandbox for satellite builders.</h1>
        <p className="lead settle mt-6" style={{ '--step': 1 } as CSSProperties}>
          Validate before you engineer.<br />Simulate before you manufacture.<br />Reduce mission risk before committing capital.
        </p>
        <p className="settle mt-8 flex flex-wrap gap-3" style={{ '--step': 2 } as CSSProperties}>
          <Link to="/contact" className="button solid">Request a pilot</Link>
          <Link to="/systems" className="button">Explore IkirereSim</Link>
        </p>
      </Sandbox>
      <Flown />
      <Picture />
      <Product />
      <Trust />
      <Teams />
      <Direction />
      <section className="bench band" aria-labelledby="latest">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="latest" className="heading">Latest updates</h2>
            <Link to="/updates" className="button">All updates</Link>
          </div>
          <UpdateList limit={3} />
        </div>
      </section>
      <Closing title="Make better decisions before the expensive ones.">Tell us the mission and the decision in front of you. The founding team reads every request.</Closing>
    </>
  )
}
