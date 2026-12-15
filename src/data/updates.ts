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
    title: 'IkirereMesh: Developing Distributed Satellite Autonomy',
    tags: ['IkirereMesh', 'Autonomy'],
    image: '/media/fleet-deploy.webp',
    body: [
      'In May 2026, Ikirere began the next phase of its autonomy work, focused on coordination across spacecraft.',
      'The research explores shared mission planning, task allocation and resource-aware decision-making across distributed spacecraft.',
      'IkirereMesh is being developed as an onboard runtime that uses spacecraft state and mission priorities to support coordination.',
      'The goal is coordinated fleet operations under defined mission and safety constraints, supported by testing and validation.',
    ],
  },
  {
    slug: 'orbital-intelligence-phase-2',
    date: '2026.05',
    source: 'Engineering',
    title: 'IkirereOrbit: Conjunction Screening and Forecasting',
    tags: ['IkirereOrbit', 'Conjunction'],
    image: '/media/orbit-station.webp',
    body: [
      'The second development phase extended IkirereOrbit from displaying orbital positions to forecasting trajectories and examining potential close approaches.',
      'The phase introduced conjunction screening, closest-approach calculations, orbital forecasts and contact analysis.',
      'These tools help users examine how objects move relative to one another and investigate possible close approaches.',
      'This work provides the orbital-awareness foundation for our wider mission software development.',
    ],
  },
  {
    slug: 'live-orbital-state-phase-1',
    date: '2026.05',
    source: 'Engineering',
    title: 'IkirereOrbit: Live Orbital Data and Tracking',
    tags: ['IkirereOrbit', 'Infrastructure'],
    image: '/media/night-limb.webp',
    body: [
      'The first development phase established IkirereOrbit’s ability to display and propagate satellite positions from live orbital datasets.',
      'The platform supports orbital classification, propagation and interactive visualisation of tracked objects.',
      'This work established a foundation for later orbital analysis and spacecraft coordination research.',
    ],
  },
  {
    slug: 'tirion-industries',
    date: '2026',
    source: 'Partnership',
    title: 'Ikirere and Tirion Industries Explore Space-Derived Information',
    tags: ['Defense', 'Partnership'],
    image: '/media/tirion.webp',
    body: [
      'Ikirere collaborates with Tirion Industries on applications of satellite and orbital information.',
      'Tirion’s Archangel platform combines information from multiple domains into a common operational view.',
    ],
  },
  {
    slug: 'kingdom-built-technologies',
    date: '2026',
    source: 'Partnership',
    title: 'Ikirere and Kingdom Built Technologies Collaborate on IkirereOrbit',
    tags: ['IkirereOrbit', 'Partnership'],
    image: '/media/horizon.webp',
    body: [
      'Ikirere and Kingdom Built Technologies collaborate on IkirereOrbit and related mission software capabilities.',
    ],
  },
  {
    slug: 'horizon-1',
    date: '2026',
    source: 'Spacecraft',
    title: 'Horizon-1: a 12U XL flat-sat concept for multipurpose missions',
    tags: ['Hardware', 'Concept'],
    image: '/media/horizon.webp',
    body: [
      'Horizon-1 is Ikirere’s 12U XL flat-sat design concept, illustrating a possible modular spacecraft architecture for future multipurpose missions.',
      'Explore the interactive model, subsystem by subsystem, on the Hardware page.',
    ],
  },
]
