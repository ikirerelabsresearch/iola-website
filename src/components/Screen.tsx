/** A window of IkirereSim: a real capture of the recorded Kigali mission, in the application's light theme. A phone gets the part worth reading. */
import { asset } from '../site'

const SCREENS = {
  requirements: 'The Requirements page after the flight: seven numbered requirements with the required value, the measured value and the margin of each. Six are met. The battery, at 18.67 % against 30 %, is not.',
  design: 'The Design overview: a 3D model of the 12U spacecraft with its two solar wings, its mass of 7.37 kg, its 13 components and a readiness of Conditional.',
  world: 'The World page 2 min 39 s before the picture is taken: Africa and Arabia in daylight, and a green line for the radio contact between the spacecraft and the ground station in Kigali.',
  telemetry: 'The Telemetry page over the last ten hours of the failed flight. The battery climbs to 55 % and falls below 30 % once in every orbit, and solar generation is zero except while the spacecraft breaks off to recharge.',
  compare: 'The Compare page: two flights side by side. One is Mission not achieved and the other Mission achieved, and a single thing differs between them: Nadir or Sun cruise between tasks.',
  pictures: 'The Pictures page: the simulated picture of Kigali, judged Usable and delivered, with its outline on the ground.',
}
export type ScreenName = keyof typeof SCREENS
/** Every window is 1440 by 900, but one whose page ends sooner. */
const TALL: Partial<Record<ScreenName, number>> = { requirements: 720 }

export default function Screen({ name, sizes = '(min-width: 90rem) 81rem, 92vw', early = false }: { name: ScreenName; sizes?: string; early?: boolean }) {
  const at = (size: string) => asset(`/sim/${name}-${size}.webp`)
  return (
    <picture>
      <source media="(max-width: 40rem)" srcSet={at('phone')} width={900} height={900} />
      <img srcSet={`${at('960')} 960w, ${at('1440')} 1440w, ${at('2880')} 2880w`} sizes={sizes} src={at('1440')} width={1440} height={TALL[name] ?? 900} loading={early ? 'eager' : 'lazy'} alt={SCREENS[name]} />
    </picture>
  )
}
