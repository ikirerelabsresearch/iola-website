import { useRef, useState, useCallback, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { Link } from 'react-router'
import * as THREE from 'three'
import {
  aluMat, darkMat, steelMat, highlightMat, solarMat, solarGridMat,
  AM, AG, DeployablePanel, usePart,
  BODY_X, BODY_Y, BODY_Z,
} from '../components/CubeSatModel'

// ── Reveal hook & shared styles (same pattern as other pages) ─────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add('visible'); obs.disconnect() } },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '10px' }}>
      {children}
    </p>
  )
}

const h2Style = { fontVariationSettings: "'wght' 580", letterSpacing: '-0.025em', color: '#111827' }

// ── Component catalogue — sourced from IOLA-H1-RA-0001 v0.5 FRE ──────────────
// All CBE values from Section 13.3 mass budget and subsystem design (Section 10)
// [CBE] = Current Best Estimate pending vendor data per document notation
const COMPONENTS: Record<string, {
  name: string
  category: string
  status: string
  description: string
  specs: { label: string; value: string }[]
}> = {
  body: {
    name: 'Primary Structure',
    category: 'Structure',
    status: 'Design',
    description: 'The primary structure forms the foundation of the spacecraft, providing mechanical support, payload accommodation, and launch survivability. Its flat-satellite architecture maximizes available surface area for power generation, thermal management, communications, and future payload integration.',
    specs: [
      { label: 'Form Factor',      value: '12U XL Flat-Satellite' },
      { label: 'Stowed Dimensions',value: '226.3 × 226.3 × 366 mm' },
      { label: 'Internal Volume',  value: '~15–16 L usable' },
      { label: 'Material',         value: 'Aerospace-grade aluminium alloy' },
      { label: 'Structure Mass',   value: '2.6 kg' },
      { label: 'Architecture',     value: 'Flat deployed geometry' },
    ],
  },
  panelL: {
    name: 'Solar Wing — Port',
    category: 'Power',
    status: 'Design',
    description: 'Deployable solar wings provide primary onboard power generation. The system unfolds after deployment to significantly increase available surface area and energy production while maintaining a compact launch configuration.',
    specs: [
      { label: 'Power Output',     value: '~45 W per wing' },
      { label: 'Configuration',    value: 'Tri-fold deployable array' },
      { label: 'Panels Per Wing',  value: '3' },
      { label: 'Total Generation', value: '~102 W nominal' },
      { label: 'Orbit Avg Power',  value: '~40 W' },
      { label: 'Deployment',       value: 'Spring-loaded deployable hinges' },
    ],
  },
  panelR: {
    name: 'Solar Wing — Starboard',
    category: 'Power',
    status: 'Design',
    description: 'Deployable solar wings provide primary onboard power generation. The system unfolds after deployment to significantly increase available surface area and energy production while maintaining a compact launch configuration.',
    specs: [
      { label: 'Power Output',     value: '~45 W per wing' },
      { label: 'Deployed Span',    value: '~908 mm per wing' },
      { label: 'Total Generation', value: '~102 W nominal' },
      { label: 'Orbit Avg Power',  value: '~40 W' },
      { label: 'Deployment',       value: 'Spring-loaded deployable hinges' },
    ],
  },
  patch: {
    name: 'Flight Computer',
    category: 'Avionics',
    status: 'Design',
    description: 'The flight computer serves as the central command and data management system for the spacecraft. It oversees mission operations, telemetry processing, onboard storage, and autonomous fault management.',
    specs: [
      { label: 'Architecture',     value: 'Dual-Processor System' },
      { label: 'Storage Capacity', value: '≥64 GB' },
      { label: 'Power Draw',       value: '~4 W continuous' },
      { label: 'Mass',             value: '0.8 kg' },
      { label: 'Fault Management', value: 'Autonomous Detection & Recovery' },
      { label: 'Functions',        value: 'Operations, Scheduling, Data Management' },
    ],
  },
  dome: {
    name: 'Attitude Determination & Control',
    category: 'ADCS',
    status: 'Design',
    description: 'The ADCS maintains spacecraft orientation and pointing accuracy throughout the mission. It combines onboard sensors and control systems to support precise navigation, imaging operations, and autonomous spacecraft stabilization.',
    specs: [
      { label: 'Sensors',         value: 'Star Tracker, Sun Sensors, Magnetometer, Gyroscopes' },
      { label: 'Actuators',       value: 'Reaction Wheels, Magnetorquers' },
      { label: 'Navigation',      value: 'Integrated GNSS Receiver' },
      { label: 'Pointing Control',value: '≤0.1°' },
      { label: 'Pointing Knowledge', value: '≤0.03°' },
      { label: 'Modes',           value: 'Stabilized, Detumble, Safe Recovery' },
    ],
  },
  ant0: {
    name: 'TT&C Antenna',
    category: 'Communications',
    status: 'Design',
    description: 'Body-mounted S-Band/UHF whip antennas on the zenith face provide the spacecraft\'s primary command, telemetry, and tracking link. Redundant antennas ensure continuous ground contact across all spacecraft attitudes.',
    specs: [
      { label: 'Frequency Band',   value: 'S-Band / UHF' },
      { label: 'Function',         value: 'Command, Telemetry & Tracking' },
      { label: 'Mounting',         value: 'Zenith face — body mounted' },
      { label: 'Redundancy',       value: 'Dual whip antenna configuration' },
      { label: 'Link Type',        value: 'TT&C uplink and downlink' },
      { label: 'Architecture',     value: 'Independent from payload channel' },
    ],
  },
  ant1: {
    name: 'X-Band Downlink System',
    category: 'Communications',
    status: 'Design',
    description: 'The X-band patch antenna on the +Z face provides high-rate payload data downlink to ground stations. Combined with the TT&C antennas it forms the complete communications suite enabling up to 225 Mbps transmission per pass.',
    specs: [
      { label: 'Frequency Band',   value: 'X-Band (~9.6 GHz)' },
      { label: 'Peak Downlink Rate',value: 'Up to 225 Mbps' },
      { label: 'Antenna Type',     value: 'Patch array — +Z face' },
      { label: 'Pass Energy',      value: '~3.3 Wh per 8-minute pass' },
      { label: 'Function',         value: 'Payload image & data downlink' },
      { label: 'Architecture',     value: 'Dedicated payload channel' },
    ],
  },
  thr0: {
    name: 'Multispectral Camera Cluster',
    category: 'Payload',
    status: 'Earth Observation',
    description: 'Three multispectral cameras on the starboard half of the nadir face. The primary camera points straight down for standard imaging. Two oblique cameras are angled ±10° forward and aft, capturing the same ground target from different angles to enable stereo reconstruction and multi-angle analysis.',
    specs: [
      { label: 'Spectral Bands',   value: 'Blue, Green, Red, Red Edge, Near Infrared' },
      { label: 'Camera Count',     value: '3 — nadir + 2 oblique' },
      { label: 'Oblique Angles',   value: '±10° forward / aft' },
      { label: 'Applications',     value: 'Agriculture, land monitoring, stereo imaging' },
      { label: 'Pointing Control', value: '≤0.1°' },
      { label: 'Face Location',    value: 'Starboard half — nadir face' },
    ],
  },
  thr1: {
    name: 'SAR Aperture',
    category: 'Payload',
    status: 'Synthetic Aperture Radar',
    description: 'The port half of the nadir face carries the SAR feed and aperture interface. An X-band deployable reflectarray unfolds from this face after orbital insertion, enabling radar imaging through clouds and at night. The SAR operates in short burst collections with thermal recovery between passes.',
    specs: [
      { label: 'Radar Band',       value: 'X-Band (~9.6 GHz)' },
      { label: 'Aperture',         value: '≥1.0 m² deployed reflectarray' },
      { label: 'Mode',             value: 'Burst stripmap, ≤120 s per collection' },
      { label: 'Capability',       value: 'All-weather, day/night imaging' },
      { label: 'Face Location',    value: 'Port half — nadir face' },
      { label: 'Collection Energy',value: '~3.3 Wh per 60 s burst' },
    ],
  },
  thr2: {
    name: 'Battery System',
    category: 'Power',
    status: 'Design',
    description: 'The onboard battery system stores energy generated by the solar arrays and supplies power during eclipse periods and peak operational loads. Integrated monitoring systems continuously manage battery health and performance.',
    specs: [
      { label: 'Chemistry',          value: 'Space-Rated Lithium-Ion' },
      { label: 'Capacity',           value: '150–200 Wh' },
      { label: 'Max Discharge',      value: '≤1.7C' },
      { label: 'Depth of Discharge', value: '≤5% per payload event' },
      { label: 'End-of-Life Reserve',value: '30% capacity margin' },
      { label: 'Battery Mass',       value: '1.5 kg' },
    ],
  },
  sep0: {
    name: 'Deployment Mechanisms',
    category: 'Structure',
    status: 'Design',
    description: 'Deployment systems control the release and positioning of movable spacecraft components after launch. These mechanisms enable the transition from launch configuration to operational configuration in orbit.',
    specs: [
      { label: 'Solar Wings',       value: 'Two Deployable Arrays' },
      { label: 'Wing Configuration',value: '3 Panels Per Wing' },
      { label: 'Deployment Span',   value: '~908 mm Per Wing' },
      { label: 'Mechanism Type',    value: 'Spring-Assisted Deployment' },
      { label: 'Structural Interface', value: 'Composite / Honeycomb Compatible' },
      { label: 'Function',          value: 'Controlled Orbital Deployment' },
    ],
  },
  sep1: {
    name: 'End-of-Life Disposal',
    category: 'Disposal',
    status: 'Compliant',
    description: 'The spacecraft is designed to naturally deorbit at the end of its operational life. This approach supports responsible orbital operations and long-term sustainability of the space environment.',
    specs: [
      { label: 'Disposal Method',   value: 'Passive Atmospheric Re-entry' },
      { label: 'Reference Orbit',   value: '500–550 km Sun-Synchronous Orbit' },
      { label: 'Spacecraft Mass',   value: '~22 kg' },
      { label: 'Estimated Decay',   value: '4–10 Years' },
      { label: 'Compliance',        value: 'Meets International Disposal Guidelines' },
      { label: 'End-of-Life',       value: 'Battery Passivation Procedure' },
    ],
  },
}

// ── Category colours ──────────────────────────────────────────────────────────
const CAT_COLOR: Record<string, string> = {
  Structure:      '#64748b',
  Power:          '#C8860A',
  Communications: '#1E5FA8',
  Avionics:       '#475569',
  ADCS:           '#0A2463',
  Payload:        '#7c3aed',
  Thermal:        '#dc2626',
  Disposal:       '#22c55e',
}

// Materials, AM, AG, PanelSegment, DeployablePanel, usePart — all from CubeSatModel

function getMatFor(id: string, selected: string | null, base: THREE.Material) {
  return id === selected ? highlightMat : base
}

// AM, AG, PanelSegment, DeployablePanel, usePart — imported from CubeSatModel

// ── Per-part callout offset: label sits here, line points back to part ────────
// [dx, dy] in screen-ish HTML space (pixels from part center)
const LABEL_OFFSETS: Record<string, [number, number, string]> = {
  // [x-offset px, y-offset px, anchor side for the pointer line]
  panelL:  [-110,   0,  'right' ],
  panelR:  [ 110,   0,  'left'  ],
  ant0:    [  60, -70,  'bottom'],
  ant1:    [ -60, -70,  'bottom'],
  patch:   [  90, -55,  'bottom'],
  dome:    [ -90, -55,  'bottom'],
  thr0:    [  90,  55,  'top'   ],
  thr1:    [ -90,  55,  'top'   ],
  thr2:    [   0,  80,  'top'   ],
  sep0:    [ 110,  30,  'left'  ],
  sep1:    [ 110, -30,  'left'  ],
}

// ── Callout label — offset pill with pointer line ─────────────────────────────
function PartLabel({ id, position, exploded, selected, onSelect }:
  { id: string; position: any; exploded: boolean; selected: string | null; onSelect: (id: string) => void }
) {
  const comp = COMPONENTS[id]
  const offset = LABEL_OFFSETS[id]
  if (!comp || !exploded || !offset) return null

  const [dx, dy, anchor] = offset
  const isSelected = id === selected
  const catColor = CAT_COLOR[comp.category] ?? '#1E5FA8'

  // Pointer line: from label edge back toward the part center
  // We draw it as an SVG absolutely positioned over the label container
  return (
    <AM position={position}>
      <Html
        center={false}
        style={{ pointerEvents: 'none', overflow: 'visible', userSelect: 'none' }}
        distanceFactor={2.2}
      >
        {/* Outer container — positioned so (0,0) is the part centre */}
        <div style={{ position: 'relative', width: 0, height: 0, overflow: 'visible' }}>

          {/* Pointer line — SVG drawn from origin to label offset */}
          <svg
            style={{
              position: 'absolute',
              overflow: 'visible',
              pointerEvents: 'none',
              left: 0, top: 0,
            }}
            width="1" height="1"
          >
            <line
              x1={0} y1={0}
              x2={dx} y2={dy}
              stroke={isSelected ? catColor : 'rgba(10,36,99,0.35)'}
              strokeWidth={isSelected ? '1.5' : '1'}
              strokeDasharray={isSelected ? 'none' : '4 3'}
            />
            {/* Dot at the part end */}
            <circle cx={0} cy={0} r="2.5" fill={isSelected ? catColor : 'rgba(10,36,99,0.4)'} />
          </svg>

          {/* Label pill — positioned at offset from part */}
          <div
            onClick={() => onSelect(id)}
            style={{
              position: 'absolute',
              left: dx, top: dy,
              transform: anchor === 'right'  ? 'translate(0, -50%)'  :
                         anchor === 'left'   ? 'translate(-100%, -50%)' :
                         anchor === 'bottom' ? 'translate(-50%, 0)' :
                                              'translate(-50%, -100%)',
              background: isSelected
                ? `linear-gradient(135deg, ${catColor}ee, ${catColor}cc)`
                : 'rgba(10,14,26,0.82)',
              color: isSelected ? '#fff' : '#f0f4ff',
              fontSize: '9.5px',
              fontWeight: 600,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              padding: '4px 10px',
              borderRadius: '4px',
              border: `1px solid ${isSelected ? catColor : 'rgba(255,255,255,0.15)'}`,
              pointerEvents: 'all',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              whiteSpace: 'nowrap',
              transition: 'background 0.2s, border-color 0.2s',
              boxShadow: isSelected ? `0 2px 12px ${catColor}44` : '0 1px 4px rgba(0,0,0,0.3)',
            }}
          >
            {comp.name}
          </div>
        </div>
      </Html>
    </AM>
  )
}

// ── Satellite mesh ─────────────────────────────────────────────────────────────
export function Satellite({
  exploded,
  deployed,
  selected,
  onSelect,
  rotating,
}: {
  exploded: boolean
  deployed: boolean
  selected: string | null
  onSelect: (id: string | null) => void
  rotating: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const isDragging = useRef(false)

  useFrame((_, delta) => {
    if (!group.current || !rotating || isDragging.current) return
    group.current.rotation.y += delta * 0.14
  })

  // Horizon-1: 400×400×100mm "flying pizza box"
  const BX = BODY_X   // 0.400m
  const BY = BODY_Y   // 0.100m — thin pizza-box edge
  const BZ = BODY_Z   // 0.400m

  // Component positions matched to flat-sat geometry
  // X axis: wing direction, Y axis: face normal (thin), Z axis: depth (400mm)
  const posA0    = usePart('ant0',  [ BX*0.28,  BY/2+0.055,  BZ*0.25], exploded)
  const posA1    = usePart('ant1',  [-BX*0.28,  BY/2+0.055,  BZ*0.25], exploded)
  const posPatch = usePart('patch', [ BX*0.12,   0,           BZ*0.10], exploded) // flight computer board — centre-starboard
  const posDome  = usePart('dome',  [-BX*0.18, -BY/2-0.012, -BZ*0.15], exploded)
  const posT0   = usePart('thr0',  [ BX*0.25, -BY/2-0.002, 0], exploded) // EO cluster — group at face centre
  const posT1   = usePart('thr1',  [-BX*0.25, -BY/2-0.002, 0], exploded) // SAR — group at face centre
  const posT2   = usePart('thr2',  [0,         0,            0      ], exploded)
  const posS0   = usePart('sep0',  [0,         0,           -BZ/3   ], exploded)
  const posS1   = usePart('sep1',  [0,         0,            BZ/3   ], exploded)

  const click = (id: string) => (e: any) => {
    e.stopPropagation()
    onSelect(selected === id ? null : id)
  }

  // MLI-covered materials for the flat-sat
  const mliMat = new THREE.MeshStandardMaterial({ color: '#c8860a', roughness: 0.42, metalness: 0.72 })

  return (
    <group
      ref={group}
      rotation={[0.28, 0.55, 0.06]}
      onPointerDown={() => { isDragging.current = true }}
      onPointerUp={() => { setTimeout(() => { isDragging.current = false }, 80) }}
      onPointerMissed={() => onSelect(null)}
    >
      {/* Primary flat bus — 400×400×100mm MLI-wrapped body */}
      <mesh material={getMatFor('body', selected, mliMat)} castShadow receiveShadow onClick={click('body')}>
        <boxGeometry args={[BX, BY, BZ]} />
      </mesh>


      {/* ── NADIR FACE: half-half payload layout ──────────────────────────────── */}
      {/* Port half (−X): SAR aperture — AG group at face centre, children use relative positions */}
      {/* Group base: [-BX*0.25, -BY/2-0.002, 0] — children subtract this from world positions */}
      <AG position={posT1} onClick={click('thr1')}>
        <mesh position={[0, 0.001, 0]}
          material={getMatFor('thr1', selected, darkMat)}>
          <boxGeometry args={[BX*0.48, 0.004, BZ*0.88]} />
        </mesh>
        <mesh position={[0.010, -0.008, 0]} material={darkMat}>
          <boxGeometry args={[0.058, 0.012, 0.076]} />
        </mesh>
        {[-0.08, 0, 0.08].map((zOff, i) => (
          <mesh key={i} position={[0.010, -0.003, zOff]} material={aluMat}>
            <boxGeometry args={[BX*0.40, 0.002, 0.003]} />
          </mesh>
        ))}
      </AG>

      {/* Divider strip — stays on body */}
      <mesh position={[0, -BY/2 - 0.003, 0]} material={aluMat}>
        <boxGeometry args={[0.005, 0.008, BZ*0.92]} />
      </mesh>

      {/* Starboard half (+X): EO camera cluster — AG group at face centre, children relative */}
      <AG position={posT0} onClick={click('thr0')}>
        {/* Face plate */}
        <mesh position={[0, 0.001, 0]} material={getMatFor('thr0', selected, darkMat)}>
          <boxGeometry args={[BX*0.46, 0.004, BZ*0.84]} />
        </mesh>

        {/* Camera 1 — centre, straight nadir (no rotation) */}
        <group position={[-0.010, -0.002, BZ*0.08]}>
          {/* Outer housing */}
          <mesh>
            <cylinderGeometry args={[0.026, 0.028, 0.032, 20]} />
            <meshStandardMaterial color="#1a1a2a" roughness={0.15} metalness={0.7} />
          </mesh>
          {/* Lens glass */}
          <mesh position={[0, -0.018, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.006, 20]} />
            <meshStandardMaterial color="#050510" roughness={0.02} metalness={0.95} />
          </mesh>
          {/* Lens glint */}
          <mesh position={[0, -0.022, 0]}>
            <cylinderGeometry args={[0.010, 0.010, 0.002, 16]} />
            <meshStandardMaterial color="#1a3a6a" roughness={0.0} metalness={1.0} />
          </mesh>
        </group>

        {/* Camera 2 — forward oblique +10° (rotates around X so lens tips toward +Z) */}
        <group position={[-0.010, -0.002, -BZ*0.12]} rotation={[0.175, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.024, 0.028, 18]} />
            <meshStandardMaterial color="#1a1a2a" roughness={0.15} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.016, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.005, 18]} />
            <meshStandardMaterial color="#050510" roughness={0.02} metalness={0.95} />
          </mesh>
          <mesh position={[0, -0.019, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.002, 14]} />
            <meshStandardMaterial color="#1a3a6a" roughness={0.0} metalness={1.0} />
          </mesh>
        </group>

        {/* Camera 3 — aft oblique −10° (rotates around X so lens tips toward −Z) */}
        <group position={[-0.010, -0.002, BZ*0.26]} rotation={[-0.175, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.024, 0.028, 18]} />
            <meshStandardMaterial color="#1a1a2a" roughness={0.15} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.016, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.005, 18]} />
            <meshStandardMaterial color="#050510" roughness={0.02} metalness={0.95} />
          </mesh>
          <mesh position={[0, -0.019, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.002, 14]} />
            <meshStandardMaterial color="#1a3a6a" roughness={0.0} metalness={1.0} />
          </mesh>
        </group>
      </AG>

      {/* Zenith face: body-mounted solar cells — same GaAs finish as wings */}
      <mesh position={[0, BY/2 + 0.001, 0]} material={solarMat} castShadow>
        <boxGeometry args={[BX - 0.008, 0.002, BZ - 0.008]} />
      </mesh>
      {/* Solar cell grid lines — printed interconnect pattern */}
      {[-0.12, -0.04, 0.04, 0.12].map((zOff, i) => (
        <mesh key={`zgrid${i}`} position={[0, BY/2 + 0.0022, zOff]} material={solarGridMat}>
          <boxGeometry args={[BX - 0.012, 0.001, 0.002]} />
        </mesh>
      ))}
      {[-0.12, -0.04, 0.04, 0.12].map((xOff, i) => (
        <mesh key={`xgrid${i}`} position={[xOff, BY/2 + 0.0022, 0]} material={solarGridMat}>
          <boxGeometry args={[0.002, 0.001, BZ - 0.012]} />
        </mesh>
      ))}

      {/* Corner rails: structural aluminium */}
      {([
        [ BX/2 - 0.009, 0,  BZ/2 - 0.009] as [number,number,number],
        [-BX/2 + 0.009, 0,  BZ/2 - 0.009] as [number,number,number],
        [ BX/2 - 0.009, 0, -BZ/2 + 0.009] as [number,number,number],
        [-BX/2 + 0.009, 0, -BZ/2 + 0.009] as [number,number,number],
      ]).map((pos, i) => (
        <mesh key={i} position={pos} material={aluMat}>
          <boxGeometry args={[0.012, BY + 0.002, 0.012]} />
        </mesh>
      ))}

      {/* Structural separation joints */}
      <AM position={posS0} material={getMatFor('sep0', selected, aluMat)} onClick={click('sep0')}>
        <boxGeometry args={[BX + 0.001, BY + 0.001, 0.003]} />
      </AM>
      <AM position={posS1} material={getMatFor('sep1', selected, aluMat)} onClick={click('sep1')}>
        <boxGeometry args={[BX + 0.001, BY + 0.001, 0.003]} />
      </AM>

      {/* Deployable solar wings from ±X long edges */}
      <DeployablePanel side={1}  deployed={deployed} exploded={exploded} selected={selected} onSelect={onSelect} />
      <DeployablePanel side={-1} deployed={deployed} exploded={exploded} selected={selected} onSelect={onSelect} />

      {/* TT&C whip antennas on zenith face */}
      <AM position={posA0} material={getMatFor('ant0', selected, steelMat)} onClick={click('ant0')}>
        <cylinderGeometry args={[0.0010, 0.0010, 0.110, 6]} />
      </AM>
      <AM position={posA1} material={getMatFor('ant1', selected, steelMat)} onClick={click('ant1')}>
        <cylinderGeometry args={[0.0010, 0.0010, 0.110, 6]} />
      </AM>

      {/* X-band downlink patch on +Z face */}
      <mesh position={[0, 0, BZ/2 + 0.003]} material={darkMat} onClick={click('ant1')}>
        <boxGeometry args={[0.055, BY * 0.7, 0.004]} />
      </mesh>

      {/* ADCS star tracker — nadir face, offset from cameras */}
      <AM position={posDome} material={getMatFor('dome', selected, darkMat)} onClick={click('dome')}>
        <cylinderGeometry args={[0.014, 0.016, 0.018, 12]} />
      </AM>

      {/* Battery pack (EPS) — inside body, shown via explode only */}
      <AM position={posT2} material={getMatFor('thr2', selected, new THREE.MeshStandardMaterial({ color: '#2a3a5a', roughness: 0.4, metalness: 0.2 }))} onClick={click('thr2')}>
        <boxGeometry args={[BX * 0.42, BY * 0.55, BZ * 0.28]} />
      </AM>

      {/* Flight computer board — centre-starboard, inside body */}
      <AM position={posPatch} material={getMatFor('patch', selected, new THREE.MeshStandardMaterial({ color: '#1a3a2a', roughness: 0.35, metalness: 0.3 }))} onClick={click('patch')}>
        <boxGeometry args={[BX * 0.28, BY * 0.38, BZ * 0.22]} />
      </AM>

      {/* 3D floating callout labels when exploded */}
      {(['ant0','ant1','patch','thr0','thr1','dome','thr2','sep0','sep1'] as const).map(id => {
        const posMap: Record<string, any> = {
          ant0: posA0, ant1: posA1,
          patch: posPatch,
          thr0: posT0,
          thr1: posT1,
          dome: posDome,
          thr2: posT2,
          sep0: posS0, sep1: posS1,
        }
        return (
          <PartLabel
            key={id}
            id={id}
            position={posMap[id]}
            exploded={exploded}
            selected={selected}
            onSelect={onSelect}
          />
        )
      })}
    </group>
  )
}

// ── Camera reset helper ───────────────────────────────────────────────────────
function CameraReset({ trigger }: { trigger: number }) {
  const { camera } = useThree()
  useEffect(() => {
    if (trigger === 0) return
    // Smoothly lerp back to default position
    const target = new THREE.Vector3(0.90, 0.70, 2.00)
    const start  = camera.position.clone()
    let t = 0
    const anim = () => {
      t += 0.04
      camera.position.lerpVectors(start, target, Math.min(t, 1))
      camera.lookAt(0, 0, 0)
      if (t < 1) requestAnimationFrame(anim)
    }
    requestAnimationFrame(anim)
  }, [trigger, camera])
  return null
}

// ── Detail panel ───────────────────────────────────────────────────────────────
function DetailPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const comp = COMPONENTS[id]
  if (!comp) return null
  const catColor = CAT_COLOR[comp.category] ?? '#64748b'

  return (
    <div style={{
      position: 'fixed',
      top: '64px',
      bottom: '0',
      left: '0',
      width: '320px',
      background: 'rgba(255,255,255,0.97)',
      backdropFilter: 'blur(12px)',
      borderRight: '1px solid #e2e8f0',
      boxShadow: '4px 0 24px rgba(10,36,99,0.08)',
      display: 'flex',
      flexDirection: 'column',
      animation: 'panelIn 0.2s ease both',
      zIndex: 40,
    }}>
      {/* Header bar */}
      <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{
            fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: catColor,
            background: `${catColor}15`,
            padding: '2px 8px', borderRadius: '100px',
          }}>
            {comp.category}
          </span>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#94a3b8', fontSize: '16px', lineHeight: 1,
              padding: '0 2px',
            }}
          >×</button>
        </div>
        <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', letterSpacing: '-0.01em', margin: 0 }}>
          {comp.name}
        </p>
        <p style={{ fontSize: '10px', color: catColor, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '3px' }}>
          {comp.status}
        </p>
      </div>

      {/* Scrollable body — description + specs */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {/* Description */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: '1.65', margin: 0 }}>
            {comp.description}
          </p>
        </div>

        {/* Specs table */}
        <div style={{ padding: '10px 16px 16px' }}>
          <p style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '8px', marginTop: 0 }}>
            Specifications
          </p>
          {comp.specs.map(s => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '5px 0', borderBottom: '1px solid #f8fafc', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500, flexShrink: 0 }}>{s.label}</span>
              <span style={{ fontSize: '11px', color: '#111827', fontWeight: 600, textAlign: 'right' }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Toolbar ────────────────────────────────────────────────────────────────────
function Toolbar({
  exploded, onExplode, deployed, onToggleDeploy,
  onReset, selected, rotating, onToggleRotation,
}: {
  exploded: boolean
  onExplode: () => void
  deployed: boolean
  onToggleDeploy: () => void
  onReset: () => void
  selected: string | null
  rotating: boolean
  onToggleRotation: () => void
}) {
  return (
    <div style={{
      position: 'absolute', bottom: '28px', left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex', alignItems: 'center', gap: '8px',
      background: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(10px)',
      border: '1px solid #e2e8f0',
      borderRadius: '100px',
      padding: '6px 10px',
      boxShadow: '0 4px 16px rgba(10,36,99,0.10)',
      zIndex: 10,
    }}>
      <button onClick={onExplode} style={{
        background: exploded ? '#0A2463' : 'transparent',
        color: exploded ? '#fff' : '#0A2463',
        border: '1px solid',
        borderColor: exploded ? '#0A2463' : 'rgba(10,36,99,0.25)',
        borderRadius: '100px',
        padding: '5px 16px',
        fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em',
        textTransform: 'uppercase', cursor: 'pointer',
        transition: 'all 0.2s',
      }}>
        {exploded ? 'Assemble' : 'Disassemble'}
      </button>

      <div style={{ width: '1px', height: '16px', background: '#e2e8f0' }} />

      {/* Deploy / Stow solar panels */}
      <button onClick={onToggleDeploy} style={{
        background: deployed ? 'rgba(200,134,10,0.1)' : 'transparent',
        color: deployed ? '#C8860A' : '#64748b',
        border: '1px solid',
        borderColor: deployed ? 'rgba(200,134,10,0.4)' : 'transparent',
        borderRadius: '100px',
        padding: '5px 14px',
        fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em',
        textTransform: 'uppercase', cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex', alignItems: 'center', gap: '5px',
      }}>
        {/* Solar panel icon */}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <rect x="1" y="4" width="10" height="4" rx="0.5"/>
          <line x1="4" y1="4" x2="4" y2="8"/>
          <line x1="8" y1="4" x2="8" y2="8"/>
          <line x1="1" y1="6" x2="11" y2="6"/>
        </svg>
        {deployed ? 'Stow Arrays' : 'Deploy Arrays'}
      </button>

      <div style={{ width: '1px', height: '16px', background: '#e2e8f0' }} />

      {/* Rotation toggle */}
      <button onClick={onToggleRotation} style={{
        background: 'transparent',
        color: rotating ? '#64748b' : '#0A2463',
        border: 'none', borderRadius: '100px',
        padding: '5px 12px',
        fontSize: '11px', fontWeight: 500, cursor: 'pointer',
        letterSpacing: '0.04em', textTransform: 'uppercase',
        display: 'flex', alignItems: 'center', gap: '5px',
      }}>
        {/* Simple rotation icon */}
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M10 6A4 4 0 1 1 6 2"/>
          <path d="M10 2v4h-4"/>
        </svg>
        {rotating ? 'Stop' : 'Rotate'}
      </button>

      <div style={{ width: '1px', height: '16px', background: '#e2e8f0' }} />

      <button onClick={onReset} style={{
        background: 'transparent', color: '#64748b',
        border: 'none', borderRadius: '100px',
        padding: '5px 12px',
        fontSize: '11px', fontWeight: 500, cursor: 'pointer',
        letterSpacing: '0.04em', textTransform: 'uppercase',
      }}>
        Reset view
      </button>

      {selected && (
        <>
          <div style={{ width: '1px', height: '16px', background: '#e2e8f0' }} />
          <span style={{ fontSize: '11px', color: '#1E5FA8', fontWeight: 600, padding: '0 6px', letterSpacing: '0.04em' }}>
            ← {COMPONENTS[selected]?.name}
          </span>
        </>
      )}
    </div>
  )
}

// ── Hint ───────────────────────────────────────────────────────────────────────
function HintBar({ dismissed, onDismiss }: { dismissed: boolean; onDismiss: () => void }) {
  if (dismissed) return null
  return (
    <div
      onClick={onDismiss}
      style={{
        position: 'absolute', top: '20px', left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(10,14,26,0.75)',
        backdropFilter: 'blur(8px)',
        color: 'rgba(255,255,255,0.7)',
        fontSize: '11px', fontWeight: 500,
        padding: '7px 18px', borderRadius: '100px',
        letterSpacing: '0.05em',
        cursor: 'pointer',
        zIndex: 10,
        whiteSpace: 'nowrap',
      }}>
      Drag to orbit · Click any part to inspect · Double-click to disassemble
    </div>
  )
}

// ── Validation items ──────────────────────────────────────────────────────────
const validationItems = [
  'Spacecraft command and telemetry',
  'Mission software',
  'Autonomous decision systems',
  'Orbital-state estimation',
  'Spacecraft subsystem behaviour',
  'Ground-to-space operations',
  'Mission-control workflows',
  'Safety and operational constraints',
]

// ── Spacecraft direction capabilities ─────────────────────────────────────────
const directionCapabilities = [
  { name: 'Telecommunications', desc: 'Voice and data.' },
  { name: 'Earth Observation', desc: 'Agriculture, environmental monitoring, mapping and infrastructure intelligence.' },
  { name: 'Security & Defense', desc: 'Monitoring, situational awareness and sovereign capability.' },
]

// ── Page ───────────────────────────────────────────────────────────────────────
export default function Hardware() {
  const [exploded, setExploded]   = useState(false)
  const [deployed, setDeployed]   = useState(true)   // panels deployed by default
  const [selected, setSelected]   = useState<string | null>(null)
  const [resetTrigger, setReset]  = useState(0)
  const [hintDismissed, setHint]  = useState(false)
  const [rotating, setRotating]   = useState(true)

  const purposeRef    = useReveal()
  const validationRef = useReveal()
  const directionRef  = useReveal()
  const approachRef   = useReveal()
  const ctaRef        = useReveal()

  const handleDoubleClick = useCallback(() => {
    setExploded(e => !e)
    setHint(true)
  }, [])

  const handleReset = useCallback(() => {
    setReset(n => n + 1)
    setSelected(null)
  }, [])

  return (
    <>
      {/* ── Hero section ──────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ padding: '80px 0 64px', borderBottom: '1px solid #e2e8f0' }}
      >
        <div
          className="absolute pointer-events-none"
          style={{ top: '-60px', right: '-40px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(200,134,10,0.05) 0%, transparent 65%)', borderRadius: '50%' }}
          aria-hidden
        />
        <div className="max-w-[720px] mx-auto px-8 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-px" style={{ background: 'linear-gradient(to right, transparent, #1E5FA8)' }} />
            <Label>Spacecraft Systems</Label>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontVariationSettings: "'wght' 600", letterSpacing: '-0.03em', lineHeight: '1.1', color: '#111827', marginBottom: '8px' }}>
            Horizon-1
          </h1>
          <p style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)', fontVariationSettings: "'wght' 560", letterSpacing: '-0.02em', lineHeight: '1.3', color: '#0A2463', marginBottom: '20px' }}>
            Ikirere Flight Platform
          </p>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: '1.7', maxWidth: '540px', marginBottom: '24px' }}>
            Horizon-1 is Ikirere's spacecraft platform for validating mission software, autonomous operations and integrated spacecraft systems in flight.
          </p>
          <span style={{
            display: 'inline-block',
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.10em',
            textTransform: 'uppercase',
            color: '#0A2463',
            background: 'rgba(10,36,99,0.08)',
            padding: '5px 14px',
            borderRadius: '100px',
          }}>
            Architecture &amp; Engineering Development
          </span>
        </div>
      </section>

      {/* ── 3D Viewer section ─────────────────────────────── */}
      <div style={{ position: 'relative', width: '100%', height: '70vh', minHeight: '500px', overflow: 'hidden', background: '#faf9f7' }}>

        {/* Page title — top left */}
        <div style={{
          position: 'absolute', top: '24px', left: '24px', zIndex: 10,
          pointerEvents: 'none',
        }}>
          <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#94a3b8', margin: 0 }}>
            Spacecraft Systems
          </p>
          <p style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '-0.02em', color: '#111827', margin: '2px 0 0' }}>
            Flight validation for the IOLA operating stack
          </p>
        </div>

        {/* Component count — top right */}
        <div style={{
          position: 'absolute', top: '24px', right: '24px', zIndex: 10,
          pointerEvents: 'none', textAlign: 'right',
        }}>
          <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#94a3b8', margin: 0 }}>
            {Object.keys(COMPONENTS).length} components
          </p>
          <p style={{ fontSize: '11px', color: '#64748b', margin: '2px 0 0', letterSpacing: '0.02em' }}>
            Architecture &amp; Engineering Development
          </p>
        </div>

        {/* 3D Canvas */}
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0.90, 0.70, 2.00], fov: 50, near: 0.01, far: 30 }}
          onDoubleClick={handleDoubleClick}
          gl={{
            antialias: true,
            powerPreference: 'default',
            failIfMajorPerformanceCaveat: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          style={{ background: '#faf9f7' }}
        >
          <OrbitControls
            enableZoom
            minDistance={0.4}
            maxDistance={3.5}
            enablePan={false}
            dampingFactor={0.08}
            enableDamping
          />

          <ambientLight intensity={0.60} />
          <directionalLight
            position={[-1.2, 1.8, -1.0]} intensity={2.6} color="#f9f0e4"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={0.1} shadow-camera-far={10}
            shadow-camera-left={-1} shadow-camera-right={1}
            shadow-camera-top={1} shadow-camera-bottom={-1}
            shadow-radius={10} shadow-bias={-0.001}
          />
          <directionalLight position={[1.5, 0.5, -0.8]} intensity={0.8} color="#eef2ff" />
          <directionalLight position={[0.5, 1.0, 1.8]} intensity={1.0} color="#f0f4ff" />
          <pointLight position={[0.8, -0.5, 0.5]} intensity={0.3} color="#c8860a" />

          <Satellite exploded={exploded} deployed={deployed} selected={selected} onSelect={setSelected} rotating={rotating} />

          {/* Shadow catcher */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 0]} receiveShadow>
            <planeGeometry args={[6, 6]} />
            <shadowMaterial transparent opacity={0.15} />
          </mesh>

          <CameraReset trigger={resetTrigger} />
        </Canvas>

        {/* Overlays */}
        <HintBar dismissed={hintDismissed} onDismiss={() => setHint(true)} />

        {selected && (
          <DetailPanel id={selected} onClose={() => setSelected(null)} />
        )}

        <Toolbar
          exploded={exploded}
          onExplode={() => setExploded(e => !e)}
          deployed={deployed}
          onToggleDeploy={() => setDeployed(d => !d)}
          onReset={handleReset}
          selected={selected}
          rotating={rotating}
          onToggleRotation={() => setRotating(r => !r)}
        />

        {/* Panel slide-in animation */}
        <style>{`
          @keyframes panelIn {
            from { opacity: 0; transform: translateX(-24px); }
            to   { opacity: 1; transform: translateX(0); }
          }
        `}</style>
      </div>

      {/* ── Purpose ───────────────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={purposeRef} className="reveal">
          <Label>Purpose</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Built to Move Software Into Orbit</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Simulation removes uncertainty before launch.</p>
            <p>Flight proves what only orbit can prove.</p>
            <p>Horizon-1 is designed to connect Ikirere's software architecture with real spacecraft hardware, telemetry, command systems and orbital operations.</p>
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── What It Validates ─────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={validationRef} className="reveal">
          <Label>Validation</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>From Ground Systems to Flight</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '20px' }}>
            Horizon-1 supports validation across:
          </p>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.7', paddingLeft: '20px', margin: 0 }}>
            {validationItems.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Spacecraft Direction ───────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={directionRef} className="reveal">
          <Label>Direction</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Toward Multipurpose Spacecraft</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '28px' }}>
            Horizon is part of Ikirere's broader spacecraft programme. The long-term platform is a family of autonomous multipurpose spacecraft designed to support multiple mission classes across a common architecture.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(10,36,99,0.05)' }}>
            {directionCapabilities.map((item, i) => (
              <div key={item.name} style={{
                padding: '24px 28px',
                borderBottom: i < directionCapabilities.length - 1 ? '1px solid #e2e8f0' : 'none',
                background: '#fff',
              }}>
                <p style={{ fontWeight: 600, fontSize: '14.5px', color: '#111827', marginBottom: '6px', letterSpacing: '-0.01em' }}>{item.name}</p>
                <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.7' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── Engineering Approach ───────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={approachRef} className="reveal">
          <Label>Approach</Label>
          <h2 className="text-2xl mb-6" style={h2Style}>Software, Hardware and Operations as One System</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.8' }}>
            <p>Ikirere develops spacecraft architecture together with the software and operational systems that will use it.</p>
            <p>The objective is not merely to place hardware in orbit.</p>
            <p>It is to build spacecraft that belong to a larger operating system.</p>
          </div>
        </div>
      </section>

      <div style={{ borderTop: '1px solid #e2e8f0' }} />

      {/* ── CTA ───────────────────────────────────────────── */}
      <section className="py-20 max-w-[720px] mx-auto px-8">
        <div ref={ctaRef} className="reveal">
          <h2 className="text-2xl mb-4" style={h2Style}>Building or Operating Spacecraft?</h2>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.8', marginBottom: '28px' }}>
            Talk to us about mission systems, simulation, orbital intelligence, autonomy or future flight integration.
          </p>
          <Link
            to="/contact"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: '#0A2463', color: '#fff',
              fontSize: '13px', fontWeight: 500,
              padding: '10px 22px', borderRadius: '7px',
              boxShadow: '0 1px 3px rgba(10,36,99,0.3)',
              transition: 'background 0.2s',
              textDecoration: 'none',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#0d2d7a')}
            onMouseLeave={e => (e.currentTarget.style.background = '#0A2463')}
          >
            Work With Ikirere
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4"/></svg>
          </Link>
        </div>
      </section>
    </>
  )
}
