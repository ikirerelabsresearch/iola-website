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
      'IkirereSim 1.6.1 was released on 20 November 2026. It is a desktop application for Windows in which an engineer states a mission, assembles the spacecraft, flies it and reads a verdict against every requirement, all in one project and without a network.',
      'A run can bring home a picture. IkirereSim forms it from the recorded orbit, attitude and camera over ground measured by Sentinel-2, or by radar satellites, and says on every picture that it is simulated and where the ground came from.',
      'Every model carries its evidence. Of the 34 models in this release, 7 are validated against an independent reference, 22 are checked against closed-form solutions and 5 are unverified. None has been compared with flight.',
    ],
  },
  {
    slug: 'ikireremesh-phase-3',
    date: '2026.05',
    source: 'Engineering',
    title: 'Phase 3 begins: IkirereMesh autonomous coordination',
    tags: ['IkirereMesh', 'Autonomy'],
    image: '/media/fleet-deploy-1080.webp',
    size: [1080, 720],
    body: [
      'Phase 3 moves Ikirere from orbital intelligence infrastructure into autonomous constellation coordination.',
      'The focus shifts from understanding orbital state to coordinating satellite behaviour dynamically across distributed fleets: autonomous scheduling, multi-satellite orchestration, coverage optimisation, anomaly response and reinforcement-learning-driven operational coordination.',
      'IkirereMesh introduces the coordination layer for programmable orbital infrastructure: a distributed intelligence system that manages satellite relationships, mission priorities, telemetry awareness and operational decisions across an entire constellation.',
      'The long-term objective is a constellation that behaves autonomously while maintaining deterministic safety constraints and verifiable orbital coordination guarantees.',
    ],
  },
  {
    slug: 'orbital-intelligence-phase-2',
    date: '2026.05',
    source: 'Engineering',
    title: 'Phase 2 complete: orbital intelligence infrastructure',
    tags: ['IkirereOrbit', 'Conjunction'],
    image: '/media/orbit-station-1080.webp',
    size: [1080, 720],
    body: [
      'Phase 2 turns the platform from an orbital state engine into a predictive orbital intelligence system that understands, forecasts and reasons about satellite behaviour in real time.',
      'Capabilities include conjunction assessment, closest-approach prediction, orbital forecasting, communication-window analysis, coverage estimation and deterministic operational risk modelling across large satellite populations.',
      'At its core is a simple question: given two satellites, how close will they get within a future time window? Answering it at scale requires continuous propagation, three-dimensional spatial analysis and relative-velocity modelling across thousands of objects at once.',
      'The platform no longer just tracks orbit. It understands orbital relationships, predicts future state and produces actionable operational intelligence.',
    ],
  },
  {
    slug: 'live-orbital-state-phase-1',
    date: '2026.05',
    source: 'Engineering',
    title: 'Phase 1 complete: live orbital state infrastructure',
    tags: ['IkirereOrbit', 'Infrastructure'],
    image: '/media/night-limb-1080.webp',
    size: [1080, 720],
    body: [
      'Ikirere’s Phase 1 orbital infrastructure is operational against live orbital datasets, continuously ingesting, propagating, synchronising and rendering real-world satellite behaviour.',
      'The system is a deterministic orbital state engine supporting telemetry ingestion, constellation simulation, orbital classification, propagation validation and synchronised visualisation across thousands of active objects.',
      'Phase 1 answers a foundational question: where are the satellites right now? Every coordination, autonomy and orbital intelligence system Ikirere builds sits on top of this layer.',
    ],
  },
  {
    slug: 'tirion-industries',
    date: '2026',
    source: 'Partnership',
    title: 'Ikirere and Tirion Industries extend space-domain capability into multi-domain defense intelligence',
    tags: ['Defense', 'Partnership'],
    image: '/media/tirion-1080.webp',
    size: [1536, 1024],
    body: [
      'Ikirere works with U.S. defense technology company Tirion Industries to extend satellite and space-domain capabilities into multi-domain defense and security intelligence.',
      'Tirion’s Archangel platform brings together air, maritime, ground, space and sensor intelligence into a unified operational picture.',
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
  {
    slug: 'horizon-1',
    date: '2026',
    source: 'Spacecraft',
    title: 'Horizon-1: a 12U XL flat-sat concept for multipurpose missions',
    tags: ['Hardware', 'Concept'],
    image: '/media/horizon-1.webp',
    size: [1600, 900],
    body: [
      'Horizon-1 is Ikirere’s 12U XL flat-sat concept: a platform for IkirereSim to model, IkirereOrbit to follow and IkirereMesh to operate. It has not been built.',
      'Explore the interactive model, subsystem by subsystem, on its own page.',
    ],
  },
]
