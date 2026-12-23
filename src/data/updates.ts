export type Update = {
  slug: string
  /** Year, or year and month: 2026 or 2026.05. */
  date: string
  source: string
  title: string
  tags: string[]
  image: string
  size: [number, number]
  body: string[]
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** The date as it is read: May 2026. */
export const when = (date: string) => { const [year, month] = date.split('.'); return month ? `${MONTHS[Number(month) - 1]} ${year}` : year }

export const updates: Update[] = [
  {
    slug: 'ikireresim-1-6-1',
    date: '2026.11',
    source: 'Release',
    title: 'IkirereSim 1.6.1',
    tags: ['IkirereSim'],
    image: '/sim/pictures-960.webp',
    size: [960, 600],
    body: [
      'IkirereSim 1.6.1 was released on 20 November 2026. The Windows application brings spacecraft design, mission simulation and requirement evaluation into one platform, and runs simulations without an internet connection.',
      'This release simulates payload imagery from the spacecraft’s orbit, pointing and camera over measured ground data. Every image is labelled as simulated and records its data sources.',
      'Each of its 34 models carries its own verification record: 7 are validated against an independent reference, 22 are verified against exact formulas, hand calculations or published values, and 5 are pending verification.',
    ],
  },
  {
    slug: 'orbital-intelligence-phase-2',
    date: '2026.05',
    source: 'Engineering',
    title: 'IkirereOrbit: conjunction assessment and orbital forecasting',
    tags: ['IkirereOrbit', 'Conjunction'],
    image: '/media/orbit-station-1080.webp',
    size: [1080, 720],
    body: [
      'This milestone moved IkirereOrbit from an orbital state engine into a predictive orbital intelligence system that forecasts satellite behaviour.',
      'Capabilities include conjunction assessment, closest-approach prediction, orbital forecasting, communication-window analysis, coverage estimation and deterministic operational risk modelling across large satellite populations.',
      'At its core is a simple question: given two satellites, how close will they get within a future time window? Answering it at scale requires continuous propagation, three-dimensional spatial analysis and relative-velocity modelling across thousands of objects at once.',
    ],
  },
  {
    slug: 'live-orbital-state-phase-1',
    date: '2026.05',
    source: 'Engineering',
    title: 'IkirereOrbit: live orbital state',
    tags: ['IkirereOrbit', 'Infrastructure'],
    image: '/media/night-limb-1080.webp',
    size: [1080, 720],
    body: [
      'IkirereOrbit is operational against live orbital datasets, continuously ingesting, propagating, synchronising and rendering real-world satellite behaviour.',
      'The system is a deterministic orbital state engine supporting telemetry ingestion, constellation simulation, orbital classification, propagation validation and synchronised visualisation across thousands of active objects.',
      'It answers a foundational question: where are the satellites right now?',
    ],
  },
  {
    slug: 'kingdom-built-technologies',
    date: '2026',
    source: 'Partnership',
    title: 'Ikirere and Kingdom Built Technologies jointly advance IkirereOrbit',
    tags: ['IkirereOrbit', 'Partnership'],
    image: '/media/horizon-1080.webp',
    size: [1080, 719],
    body: [
      'Ikirere and Kingdom Built Technologies are jointly advancing IkirereOrbit, combining orbital intelligence with broader mission and operational capabilities.',
    ],
  },
]
