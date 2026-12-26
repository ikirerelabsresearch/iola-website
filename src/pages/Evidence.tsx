import Closing from '../components/Closing'
import Screen from '../components/Screen'

/**
 * What a customer needs to trust a result, and no more: how the models work, and what each leaves out, goes to customers on request.
 * The mission simulated twice is run-20261223-182808-4ec201 and run-20261223-184339-b3398f, compared value by value on 23 December 2026.
 */
const PROOF: [string, string][] = [
  ['Same mission, same answer', 'We ran the same mission twice, and every recorded value and every pixel of its picture was identical. Missions can run for two weeks and longer.'],
  ['Built on real missions', 'We have simulated missions from space agencies and private satellite companies. Our solar power came within 1% of the figure published for MinXSS-1, a satellite that flew. Our radar positions matched ESA’s own Sentinel-1 data to within a hundredth of a pixel.'],
  ['More than 5,000 automated tests', 'They cover the platform from the orbit to the final report.'],
]

export default function Evidence() {
  return (
    <>
      <section className="bench pt-[clamp(3.5rem,7vw,6.5rem)] pb-[clamp(4rem,7vw,6.5rem)]" aria-labelledby="page">
        <div className="wrap">
          <h1 id="page" className="headline max-w-[15ch]">Results you can check.</h1>
          <p className="lead mt-7 max-w-[33em]">You make expensive decisions from a simulation. IkirereSim shows how it reached each result, so your engineers can question it.</p>
          <dl className="mt-[clamp(3rem,5vw,4.5rem)] grid gap-x-12 gap-y-8 border-t border-line-2 pt-6 md:grid-cols-3">
            {PROOF.map(([what, how]) => <div key={what}><dt className="title">{what}</dt><dd className="mt-2 text-ink-2">{how}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="bench sheet band" aria-labelledby="verdict">
        <div className="wrap grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.55fr]">
          <div>
            <h2 id="verdict" className="heading max-w-[14ch]">Every verdict comes with its reason.</h2>
            <p className="mt-6 max-w-[32em] text-ink-2">Each requirement is met or not met, with the margin. When one is missed, you can follow it back to the moment it happened and the part of the design that caused it.</p>
          </div>
          <div className="window"><Screen name="requirements" sizes="(min-width: 64rem) 58vw, 92vw" /></div>
        </div>
      </section>

      <section className="bench band" aria-labelledby="scope">
        <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.55fr]">
          <h2 id="scope" className="heading">Where it fits</h2>
          <div className="max-w-[40em] space-y-4 text-ink-2">
            <p>IkirereSim supports design decisions before you build. It works alongside your hardware tests and flight qualification, and does not replace them. It does not cover radiation effects or the probability of a collision.</p>
            <p>Evaluating it for your team? Ask for the technical record at <a href="mailto:research@ikirere.com?subject=IkirereSim%20technical%20record" className="link">research@ikirere.com</a>.</p>
          </div>
        </div>
      </section>

      <Closing title="Test it on a mission you know." to="/contact?for=evaluation" action="Request a technical evaluation">Bring a mission whose results you already have, and compare them with ours.</Closing>
    </>
  )
}
