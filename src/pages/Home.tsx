import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import Behind from '../home/Behind'
import Flown from '../home/Flown'
import Picture from '../home/Picture'
import Pilot from '../home/Pilot'
import Product from '../home/Product'
import Sandbox from '../sandbox/Sandbox'

export default function Home() {
  return (
    <>
      <Sandbox>
        <p className="settle mb-5 text-ink-2">IkirereSim is mission engineering software for Windows.</p>
        <h1 className="settle text-[clamp(2.35rem,1.25rem+3.1vw,3.9rem)] leading-[1.03] font-medium tracking-[-0.026em]">The mission validation sandbox for satellite builders.</h1>
        <p className="lead settle mt-6" style={{ '--step': 1 } as CSSProperties}>
          Validate before you engineer.<br />Simulate before you manufacture.<br />Reduce mission risk before committing capital.
        </p>
        <p className="settle mt-8 flex flex-wrap gap-3" style={{ '--step': 2 } as CSSProperties}>
          <Link to="/contact" className="button solid">Request a pilot</Link>
          <Link to="/systems" className="button">Explore IkirereSim</Link>
        </p>
      </Sandbox>
      <Product />
      <Flown />
      <Picture />
      <Behind />
      <Pilot />
    </>
  )
}
