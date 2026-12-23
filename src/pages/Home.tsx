import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import Flown from '../home/Flown'
import Picture from '../home/Picture'
import Pilot from '../home/Pilot'
import Product from '../home/Product'
import Who from '../home/Who'
import Sandbox from '../sandbox/Sandbox'

export default function Home() {
  return (
    <>
      <Sandbox>
        <p className="settle mb-5 max-w-[36em] text-ink-2">IkirereSim is software for designing a satellite and flying its mission on a computer before you build it.</p>
        <h1 className="settle text-[clamp(2.35rem,1.25rem+3.1vw,3.9rem)] leading-[1.03] font-medium tracking-[-0.026em]">The mission validation sandbox for satellite builders.</h1>
        <p className="lead settle mt-6" style={{ '--step': 1 } as CSSProperties}>
          Validate before you engineer.<br />Simulate before you manufacture.<br />Reduce mission risk before committing capital.
        </p>
        <p className="settle mt-8 flex flex-wrap gap-3" style={{ '--step': 2 } as CSSProperties}>
          <Link to="/contact" className="button solid">Request a pilot</Link>
          <Link to="/systems" className="button">Explore IkirereSim</Link>
        </p>
        <p className="small settle mt-5 max-w-[38em] text-ink-2" style={{ '--step': 2 } as CSSProperties}>
          <Link to="/#who" className="link text-ink">Who it is for</Link>: companies, space agencies and universities planning a satellite, and the partners who work with them. A pilot is a trial of
          IkirereSim on a mission of your own.
        </p>
      </Sandbox>
      <Who />
      <Product />
      <Flown />
      <Picture />
      <Pilot />
    </>
  )
}
