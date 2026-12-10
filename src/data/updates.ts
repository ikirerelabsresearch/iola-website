export type Update = {
  slug: string
  date: string
  source: string
  title: string
  tags: string[]
  image: string
  body: string[]
}

export const updates: Update[] = [
  {
    slug: 'ikireremesh-phase-3',
    date: '2026.05',
    source: 'Engineering',
    title: 'Phase 3 Begins: IkirereMesh Autonomous Coordination',
    tags: ['IkirereMesh', 'Autonomy'],
    image: '/media/fleet-deploy.webp',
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
    title: 'Phase 2 Complete: Orbital Intelligence Infrastructure',
    tags: ['IkirereOrbit', 'Conjunction'],
    image: '/media/orbit-station.webp',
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
    title: 'Phase 1 Complete: Live Orbital State Infrastructure',
    tags: ['IkirereOrbit', 'Infrastructure'],
    image: '/media/night-limb.webp',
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
    image: '/media/hero-earth-night.webp',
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
    image: '/media/horizon.webp',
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
    body: [
      'Horizon-1 is Ikirere’s 12U XL flat-sat concept: the physical platform IkirereSim models, IkirereOrbit tracks and IkirereMesh is designed to operate.',
      'Explore the interactive model, subsystem by subsystem, on the Hardware page.',
    ],
  },
]
