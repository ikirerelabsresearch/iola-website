import PageHead from '../components/PageHead'
import { asset } from '../site'

const APPLY = 'mailto:research@ikirere.com?subject=Working%20at%20Ikirere'
const VALUES = [
  ['Technical depth', 'And the ability to learn quickly when the problem moves past what you already know.'],
  ['Engineering judgment', 'Comfort working across disciplines, and willingness to test assumptions against reality.'],
  ['Ownership', 'Taking difficult problems from first principles all the way through implementation.'],
]

export default function Careers() {
  return (
    <>
      <section className="bench" aria-label="Introduction">
        <PageHead title="Work on something that has to survive reality.">
          <p>We are a small team with a large technical surface. Engineers at Ikirere work close to the actual problem, not several layers removed from it.</p>
          <p className="mt-7"><a href={APPLY} className="button solid text-[1rem]">Write to us</a></p>
        </PageHead>
      </section>

      <img src={asset('/media/cubesat-release-1920.webp')} srcSet={`${asset('/media/cubesat-release-1080.webp')} 1080w, ${asset('/media/cubesat-release-1920.webp')} 1920w, ${asset('/media/cubesat-release.webp')} 3840w`} sizes="100vw"
        width={3840} height={2560} alt="A small satellite moments after leaving its deployer, against the black of space." className="h-[clamp(20rem,52vw,44rem)] w-full object-cover object-[50%_42%]" />

      <section className="bench sheet band" aria-labelledby="matters">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 id="matters" className="heading">What matters here</h2>
            <p className="mt-6 max-w-[34em] text-ink-2">Our work runs from orbital mechanics and simulation to flight software, autonomy and spacecraft hardware. If yours belongs anywhere along that line, write to us.</p>
          </div>
          <dl className="rows">
            {VALUES.map(([name, text]) => <div key={name} className="py-5"><dt className="title">{name}</dt><dd className="mt-1 text-ink-2">{text}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="night band" aria-labelledby="apply">
        <div className="wrap grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="apply" className="headline max-w-[12ch]">We are building for flight.</h2>
            <p className="lead mt-7 max-w-[34em]">Software should reach operators. Autonomous systems should reach spacecraft. Spacecraft should reach orbit. We want people who want to build through that entire journey.</p>
          </div>
          <div>
            <p className="max-w-[34em] text-ink-2">Send a short note that says what you have built and what you want to work on, with links to code, research or projects.</p>
            <a href={APPLY} className="button solid mt-6">research@ikirere.com</a>
          </div>
        </div>
      </section>
    </>
  )
}
