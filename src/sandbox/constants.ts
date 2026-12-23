/**
 * Constants of the first-order mission model that runs in the visitor's browser.
 *
 * They are the constants IkirereSim itself uses (WGS-84 Earth, J2 only, spherical ground geometry), so the
 * two can be compared like for like. Angles are radians unless a name says otherwise; distances are kilometres.
 */
export const MU = 398600.4418 // km³/s²
export const EARTH_RADIUS_KM = 6378.137
export const J2 = 1.08262668e-3
export const EARTH_ROTATION_RAD_S = 7.292115e-5
export const TROPICAL_YEAR_DAYS = 365.2421897

export const DEG = Math.PI / 180
export const TAU = Math.PI * 2

/** The reference spacecraft of IkirereSim's Earth observation example, reduced to the figures this model reads. */
export const SPACECRAFT = {
  /** Four-band push-broom reference camera. */
  pixelPitchM: 5.5e-6,
  focalLengthM: 0.55,
  /** One full picture, all four bands, as the camera writes it. */
  pictureBytes: 104.09e6,
  /** S-band downlink. */
  downlinkBitsPerSecond: 4.3e6,
  /** Electrical load in each state, watts: the sum of the installed parts' active or standby power. */
  cruiseLoadW: 7.3,
  imagingLoadW: 12.1,
  downlinkLoadW: 19.85,
  /** Battery round trip, split evenly between charge and discharge. */
  roundTripEfficiency: 0.95,
} as const

/** Limits the mission places on geometry. */
export const LIMITS = {
  /** The camera is turned at most this far off straight down. */
  offNadirDeg: 30,
  /** The Sun must stand at least this high over the target. */
  sunElevationDeg: 10,
  /** The ground station's horizon mask. */
  stationElevationDeg: 10,
} as const

/** Sixteenth of July: the dry season over Kigali, when a camera has the best chance of a clear view. */
export const MISSION_START = Date.UTC(2027, 6, 16, 6, 0, 0)
export const SECONDS_PER_DAY = 86400
