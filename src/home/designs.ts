/** The three designs in words for a reader who has never designed a satellite. src/data/flight.ts holds what each of them did. */
import type { FLIGHTS } from '../data/flight'

export const DESIGNS: Record<(typeof FLIGHTS)[number]['id'], string> = {
  earth: 'The first design',
  twice: 'A battery twice the size',
  sun: 'Solar cells turned to the Sun',
}
