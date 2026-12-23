/** The three designs in words. src/data/flight.ts holds what each of them did. */
import type { FLIGHTS } from '../data/flight'

export const DESIGNS: Record<(typeof FLIGHTS)[number]['id'], string> = {
  earth: 'Initial design',
  twice: 'Doubled battery capacity',
  sun: 'Sun-pointing between images',
}
