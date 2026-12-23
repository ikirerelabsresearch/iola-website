/**
 * Places the sandbox offers by name. The ground stations are entries of IkirereSim's own reference catalogue
 * (snapshot of 2026-09-08), with its coordinates. A picture target can also be any point chosen on the globe.
 */
import type { Place } from './mission.ts'

/** The point IkirereSim's Kigali mission pictures: the centre of the city, a few kilometres from the station. */
export const KIGALI_TARGET: Place = { name: 'Kigali', latitude: -1.95, longitude: 30.06 }

export const STATIONS: Place[] = [
  { name: 'Kigali', latitude: -1.9403, longitude: 29.8739 },
  { name: 'Accra', latitude: 5.6037, longitude: -0.187 },
  { name: 'Bangalore', latitude: 12.9716, longitude: 77.5946 },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
  { name: 'Johannesburg', latitude: -26.2041, longitude: 28.0473 },
  { name: 'Lagos', latitude: 6.5244, longitude: 3.3792 },
  { name: 'Nairobi', latitude: -1.2921, longitude: 36.8219 },
  { name: 'Singapore', latitude: 1.3521, longitude: 103.8198 },
  { name: 'Svalbard', latitude: 78.2297, longitude: 15.3891 },
]

export const TARGETS: Place[] = [
  KIGALI_TARGET,
  { name: 'Accra', latitude: 5.6037, longitude: -0.187 },
  { name: 'Bangalore', latitude: 12.9716, longitude: 77.5946 },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
  { name: 'Johannesburg', latitude: -26.2041, longitude: 28.0473 },
  { name: 'Lagos', latitude: 6.5244, longitude: 3.3792 },
  { name: 'London', latitude: 51.5074, longitude: -0.1278 },
  { name: 'Nairobi', latitude: -1.2921, longitude: 36.8219 },
  { name: 'San Francisco', latitude: 37.7749, longitude: -122.4194 },
  { name: 'Singapore', latitude: 1.3521, longitude: 103.8198 },
]

const degrees = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(1)}° ${value >= 0 ? positive : negative}`

/** A point chosen on the globe, named by where it is. */
export const placeAt = (latitude: number, longitude: number): Place => ({
  name: `${degrees(latitude, 'N', 'S')}, ${degrees(longitude, 'E', 'W')}`, latitude, longitude,
})
