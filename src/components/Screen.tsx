/** A window of IkirereSim: a real capture of the recorded Kigali mission, in the application's light theme. A phone gets the part worth reading. */
import { asset } from '../site'

const SCREENS = {
  define: 'The Requirements page before a simulation: seven numbered requirements, each with the value the mission has to keep, and every one still marked Not run.',
  configure: 'The Components page: a 3D model of the 12U spacecraft with its two solar wings, put together from thirteen parts of the catalogue.',
  simulate: 'The World page, four days into the mission: the Earth with Africa in daylight, a green line for the radio contact with the ground station in Kigali, and the controls that play the simulation.',
  evaluate: 'The Compare page, with two simulations of one mission side by side. One setting differs: where the satellite points between pictures. Below it, each requirement has its result in both. The battery fell to 18.7 % in the first, which does not meet the limit of 30 %, and to 57.7 % in the second, which does.',
  requirements: 'The Requirements page after the simulation: seven numbered requirements with the required value, the measured value and the margin of each. Six are met. The battery, at 18.67 % against 30 %, is not.',
  design: 'The Design overview: a 3D model of the 12U spacecraft with its two solar wings, its mass of 7.37 kg, its 13 components and a readiness of Conditional.',
  telemetry: 'The Telemetry page over the last ten hours of the simulation that missed a requirement. The battery climbs to 55 % and falls below 30 % once in every orbit, and solar generation is zero except while the spacecraft breaks off to recharge.',
  pictures: 'The Pictures page: the simulated picture of Kigali, judged Usable and delivered, with its outline on the ground.',
}
export type ScreenName = keyof typeof SCREENS
/** Every window is 1440 by 900, except one whose page ends sooner and the four that take turns on the home page. */
const TALL: Partial<Record<ScreenName, number>> = { requirements: 720, define: 760, configure: 760, simulate: 760, evaluate: 760 }

export default function Screen({ name, sizes = '(min-width: 90rem) 81rem, 92vw', early = false }: { name: ScreenName; sizes?: string; early?: boolean }) {
  const at = (size: string) => asset(`/sim/${name}-${size}.webp`)
  return (
    <picture>
      <source media="(max-width: 40rem)" srcSet={at('phone')} width={900} height={900} />
      <img srcSet={`${at('960')} 960w, ${at('1440')} 1440w, ${at('2880')} 2880w`} sizes={sizes} src={at('1440')} width={1440} height={TALL[name] ?? 900} loading={early ? 'eager' : 'lazy'} alt={SCREENS[name]} />
    </picture>
  )
}
