/** A window of IkirereSim: a real capture of the recorded Kigali mission. A phone gets the part worth reading. */
import { asset } from '../site'

const SCREENS = {
  inputs: 'The Engineering inputs page: every value the engine will read, from the orbit’s altitude to the onboard storage, each marked Confirmed or Assumed.',
  requirements: 'The Requirements page: five numbered requirements, each with the required value, the measured value, the margin and the verdict Met.',
  design: 'The Design overview: a 3D model of the 12U spacecraft with its two solar wings, its mass of 4.195 kg and a readiness of Conditional.',
  world: 'The Simulate world view: the Earth at 26 minutes into the flight, half in daylight, with Kigali marked, beside the mission’s requirements.',
  telemetry: 'The Telemetry page: what the spacecraft was doing through the run, above traces of battery charge, solar generation and load.',
  pictures: 'The Pictures page: the simulated picture of Kigali, judged Usable, with its sources.',
  analyze: 'The Analyze overview: Mission achieved, five of five passed, with charging blocked by the cold noted and the exports beside it.',
}
export type ScreenName = keyof typeof SCREENS

export default function Screen({ name, sizes = '(min-width: 90rem) 81rem, 92vw', early = false }: { name: ScreenName; sizes?: string; early?: boolean }) {
  const at = (size: string) => asset(`/sim/${name}-${size}.webp`)
  return (
    <picture>
      <source media="(max-width: 40rem)" srcSet={at('phone')} width={900} height={900} />
      <img srcSet={`${at('960')} 960w, ${at('1440')} 1440w, ${at('2880')} 2880w`} sizes={sizes} src={at('1440')} width={1440} height={900} loading={early ? 'eager' : 'lazy'} alt={SCREENS[name]} />
    </picture>
  )
}
