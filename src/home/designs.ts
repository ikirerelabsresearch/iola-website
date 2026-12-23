/** The three designs in words for a reader who has never designed a satellite. src/data/flight.ts holds what each of them did. */
import type { FLIGHTS } from '../data/flight'

export const DESIGNS: Record<(typeof FLIGHTS)[number]['id'], { name: string; short: string }> = {
  earth: { name: 'The first design', short: 'The first design' },
  twice: { name: 'A battery twice the size', short: 'A battery twice the size' },
  sun: { name: 'The first battery, and the solar cells turned to the Sun between pictures', short: 'Solar cells turned to the Sun' },
}
