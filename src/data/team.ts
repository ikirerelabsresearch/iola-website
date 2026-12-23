/** The people, as the company page introduces them. `known` is the one line the home page has room for. */
export interface Person { name: string; role: string; photo: string; size: [number, number]; crop: string; known: string; bio: string }

export const TEAM: Person[] = [
  {
    name: 'Jason Quist', role: 'Founder and CEO', photo: '/jason-quist.jpg', size: [896, 1096], crop: 'object-[50%_30%] scale-[1.12]',
    known: 'Leads software architecture, autonomous systems and product engineering.',
    bio: 'Software engineer and applied AI and autonomous-systems builder with experience across reinforcement learning, multi-agent systems, simulation and orbital intelligence. Jason leads Ikirere’s software architecture, autonomous systems and product engineering.',
  },
  {
    name: 'Mayank Jain Banda Mutha', role: 'Co-Founder and CTO', photo: '/mayank-jain.jpg', size: [1122, 1402], crop: 'object-top origin-[50%_24%] scale-[1.75]',
    known: 'Aerospace engineer, with industry experience at Dhruva Space and Cosmoserve Space.',
    bio: 'Aerospace engineer with industry experience at Dhruva Space and Cosmoserve Space across spacecraft engineering, mission systems and hardware development. Mayank leads spacecraft architecture, flight systems and hardware engineering.',
  },
  {
    name: 'Alph Doamekpor', role: 'Aerospace Engineering and Operations Advisor', photo: '/alph-doamekpor.webp', size: [500, 500], crop: '',
    known: 'More than 30 years across NASA, ESA, EUMETSAT, ATG Europe and the UK government.',
    bio: 'Alph advises Ikirere on spacecraft engineering, mission operations and how to verify simulation results. He brings more than 30 years of experience across NASA, ESA, EUMETSAT, ATG Europe and the UK government.',
  },
  {
    name: 'TJ Yen', role: 'Commercialization and Capital Advisor', photo: '/tj-yen.webp', size: [435, 435], crop: '',
    known: 'Angel investor who advises on turning technical evaluations into paid pilots.',
    bio: 'TJ is an angel investor who brings investors together to back early-stage companies. He advises Ikirere on fundraising, customer acquisition and turning technical evaluations into paid pilots.',
  },
]
