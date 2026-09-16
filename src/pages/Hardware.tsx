import {
  Component,
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ElementRef, MutableRefObject, ReactNode } from 'react'
import { usePageSEO } from '../hooks/usePageSEO'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Horizon-1 / hardware playground
 * Self-contained replacement: React + Three + @react-three/fiber + @react-three/drei.
 * No asset downloads, extra icon packages, or CubeSatModel dependency.
 *
 * Model coordinates are metres; +Y is zenith and -Y is the payload-facing side.
 * The 400 x 100 x 400 mm bus preserves the uploaded model's visual envelope.
 * "12U XL Flat-Sat" is the concept designation, not a verified deployer envelope.
 * Internal dimensions, cell packaging and folded-wing clearances are visualization
 * choices. This scene is not released CAD, a wiring diagram, or a flight baseline.
 * Geometry does not establish mass, power, resolution, pointing or disposal claims.
 * PCB traces, package footprints and connector pin counts are illustrative geometry,
 * not an electrical netlist or a commitment to a processor/vendor configuration.
 * Each deployed solar wing measures 1,000 mm from its root hinge axis to its tip.
 * The starboard root is 25 mm higher so the longer folded stacks clear each other.
 */

type Vec3 = [number, number, number]
type PartId =
  | 'body' | 'lid' | 'panelL' | 'panelR' | 'thr0' | 'thr1' | 'patch'
  | 'thr2' | 'eps' | 'dome' | 'ant0' | 'ant1' | 'sep0' | 'sep1' | 'thermal'
  | 'obc_carrier' | 'obc_io' | 'obc_compute' | 'obc_storage' | 'obc_bridge' | 'core' | 'harness'
type PartInfo = {
  name: string
  category: string
  role: string
  function: string
  interface: string
  internal?: boolean
  parent?: PartId
  shortName?: string
}

const PARTS: Record<PartId, PartInfo> = {
  body: { name: 'Primary structure', category: 'Structure', role: 'A perimeter frame carries the decks, removable cassettes and deployment interfaces.', function: 'Mechanical support', interface: 'Frame / equipment mounts' },
  lid: { name: 'Zenith deck', category: 'Structure', role: 'A removable equipment deck closes the bus and exposes the modular interior.', function: 'Protection / access', interface: 'Perimeter fasteners' },
  panelL: { name: 'Port solar wing', category: 'Power', role: 'Three articulated leaves extend 1,000 mm from the root hinge to the tip and fold above the bus.', function: 'Solar energy collection', interface: 'Root hinge / power harness' },
  panelR: { name: 'Starboard solar wing', category: 'Power', role: 'A mirrored 1,000 mm wing uses a raised root bracket to clear the folded port stack.', function: 'Solar energy collection', interface: 'Root hinge / power harness' },
  thr0: { name: 'Optical payload cassette', category: 'Payload', role: 'An illustrative optical module occupies the payload-facing bay. Instrument selection remains configurable.', function: 'Observation payload', interface: 'Removable instrument cassette', internal: true },
  thr1: { name: 'Payload interface', category: 'Payload', role: 'A dedicated interface separates the instrument accommodation from the spacecraft bus.', function: 'Payload power / data', interface: 'Modular accommodation', internal: true },
  patch: { name: 'Flight computer', category: 'Avionics', role: 'A removable carrier holds separate compute, interface and storage boards beneath a conductive thermal bridge.', function: 'Command / data handling', interface: 'Modular board stack', internal: true },
  obc_carrier: { name: 'Computer carrier', shortName: 'Carrier', category: 'Avionics', parent: 'patch', role: 'An open machined tray supports the board stack through corner standoffs and edge clamps.', function: 'Retention / thermal coupling', interface: 'Equipment mounts', internal: true },
  obc_io: { name: 'Interface board', shortName: 'I/O', category: 'Avionics', parent: 'patch', role: 'Connector banks, interface packages and conditioning circuits occupy the lower board.', function: 'Equipment interfaces', interface: 'Backplane / board stack', internal: true },
  obc_compute: { name: 'Compute board', shortName: 'Compute', category: 'Avionics', parent: 'patch', role: 'A detailed processor footprint, memory packages and local power stages illustrate the compute layout.', function: 'Onboard processing', interface: 'Mezzanine / interface board', internal: true },
  obc_storage: { name: 'Storage mezzanine', shortName: 'Storage', category: 'Avionics', parent: 'patch', role: 'A small removable daughterboard carries storage-package accommodation and a board-to-board connector.', function: 'Data storage', interface: 'Compute board', internal: true },
  obc_bridge: { name: 'Thermal bridge', shortName: 'Bridge', category: 'Thermal', parent: 'patch', role: 'A contact plate and flexible conductive straps connect the processor region to the carrier edges.', function: 'Conductive heat transfer', interface: 'Processor pad / carrier', internal: true },
  core: { name: 'Service backplane', category: 'Avionics', role: 'A narrow board along the central spine organizes equipment connections and service interfaces.', function: 'Power / data interconnection', interface: 'Modular equipment bays', internal: true },
  harness: { name: 'Harness & mounts', category: 'Structure', role: 'Restrained cable runs, connector brackets and equipment feet remain visible within the open core.', function: 'Routing / equipment support', interface: 'Core channels / mounts', internal: true },
  thr2: { name: 'Battery module', category: 'Power', role: 'A restrained cell assembly supplies stored energy through the power subsystem.', function: 'Energy storage', interface: 'Protected power connection', internal: true },
  eps: { name: 'Power electronics', category: 'Power', role: 'Conversion and distribution electronics connect the arrays, battery and spacecraft loads.', function: 'Power conditioning / distribution', interface: 'Power bus', internal: true },
  dome: { name: 'Attitude control', category: 'ADCS', role: 'Orthogonal wheel housings, sensor heads and magnetic actuators illustrate the attitude-control architecture.', function: 'Orientation sensing / control', interface: 'Sensors / actuators', internal: true },
  ant0: { name: 'TT&C assembly', category: 'Communications', role: 'A compact radio and external antenna represent the spacecraft command and telemetry link.', function: 'Telemetry / command', interface: 'Radio / antenna feed' },
  ant1: { name: 'Downlink assembly', category: 'Communications', role: 'A separate radio module and face-mounted aperture provide a configurable payload-data link.', function: 'Payload data transfer', interface: 'Radio / RF aperture' },
  sep0: { name: 'Array mechanisms', category: 'Mechanisms', role: 'Root brackets, hinge pins and restraint fittings define the wing attachment points.', function: 'Retention / deployment', interface: 'Wing roots / frame' },
  sep1: { name: 'End-of-life interface', category: 'Avionics', role: 'Reserved accommodation for passivation and disposal provisions. The disposal method remains open.', function: 'End-of-life provisions', interface: 'Reserved service interface', internal: true },
  thermal: { name: 'Thermal hardware', category: 'Thermal', role: 'Radiator surfaces and conductive paths illustrate heat rejection and equipment coupling.', function: 'Heat transport / rejection', interface: 'Deck / equipment interfaces' },
}

const PART_IDS = Object.keys(PARTS) as PartId[]
const ASSEMBLY_IDS = PART_IDS.filter(id => !PARTS[id].parent)
const OBC_PARTS = PART_IDS.filter(id => PARTS[id].parent === 'patch')
// Equipment fully occluded by the closed bus need not consume draw calls.
const COVERED_PARTS = new Set<PartId>(['patch', 'thr1', 'thr2', 'eps', 'sep1', 'core', 'harness'])
const BODY = { x: 0.4, y: 0.1, z: 0.4 }
const ARRAY = {
  length: 1.0, // Root hinge axis to the outer leaf edge, in metres, for EACH wing.
  gap: 0.006,
  depth: 0.36,
  rootX: BODY.x / 2 + 0.0055,
  rootY: 0.059,
  starboardRise: 0.025,
}
// Three leaves and two interleaf gaps; the first leaf starts half a gap from the root.
const LEAF_PITCH = (ARRAY.length + ARRAY.gap / 2) / 3
const LEAF_WIDTH = LEAF_PITCH - ARRAY.gap
const TAU = Math.PI * 2
const HOME_DIRECTION = new THREE.Vector3(0.92, 0.72, 1.06).normalize()
const ZERO: Vec3 = [0, 0, 0]
const FINISHES = {
  titanium: { color: '#8d99a1', metalness: 0.8, roughness: 0.36 },
  edge: { color: '#c1c9cc', metalness: 0.88, roughness: 0.29 },
  dark: { color: '#202b36', metalness: 0.7, roughness: 0.37 },
  black: { color: '#080e17', metalness: 0.34, roughness: 0.49 },
  gold: { color: '#b79751', metalness: 0.83, roughness: 0.38 },
  copper: { color: '#ad744e', metalness: 0.82, roughness: 0.32 },
  pcb: { color: '#174f45', metalness: 0.22, roughness: 0.52 },
  laminate: { color: '#9d8455', metalness: 0.06, roughness: 0.7 },
  trace: { color: '#548a69', metalness: 0.37, roughness: 0.5 },
  solder: { color: '#aab6b8', metalness: 0.87, roughness: 0.3 },
  ink: { color: '#e1e5d6', metalness: 0.05, roughness: 0.8 },
  chip: { color: '#141c24', metalness: 0.22, roughness: 0.44 },
  ceramic: { color: '#c7c9bd', metalness: 0.14, roughness: 0.56 },
  solar: { color: '#152345', metalness: 0.76, roughness: 0.23 },
  glass: { color: '#163d58', metalness: 0.62, roughness: 0.12 },
  line: { color: '#536885', metalness: 0.72, roughness: 0.4 },
} satisfies Record<string, THREE.MeshStandardMaterialParameters>
type Finish = keyof typeof FINISHES
type MaterialBank = Record<'base' | 'hover' | 'selected', Record<Finish, THREE.MeshStandardMaterial>>
type Pose = { explode: number; deploy: number; yaw: number }
type PartRegistry = MutableRefObject<Map<string, THREE.Group>>
type HoverHandler = (id: PartId | null, x?: number, y?: number) => void
type ModelContextValue = {
  materials: MaterialBank
  selected: string | null
  hovered: string | null
  onSelect: (id: string | null) => void
  onHover: HoverHandler
  pose: MutableRefObject<Pose>
  parts: PartRegistry
  interacting: MutableRefObject<boolean>
}
const ModelContext = createContext<ModelContextValue | null>(null)
const FinishContext = createContext<'base' | 'hover' | 'selected'>('base')

function useModel() {
  const model = useContext(ModelContext)
  if (!model) throw new Error('Spacecraft parts must be inside Satellite.')
  return model
}

function useFinish(finish: Finish) {
  return useModel().materials[useContext(FinishContext)][finish]
}

function useMaterialBank() {
  const bank = useMemo(() => {
    const result = {} as MaterialBank
    for (const state of ['base', 'hover', 'selected'] as const) {
      result[state] = {} as MaterialBank['base']
      for (const finish of Object.keys(FINISHES) as Finish[]) {
        result[state][finish] = new THREE.MeshStandardMaterial({
          ...FINISHES[finish],
          emissive: state === 'base' ? '#000000' : '#4bb8c3',
          emissiveIntensity: state === 'selected' ? 0.2 : state === 'hover' ? 0.1 : 0,
        })
      }
    }
    return result
  }, [])
  useEffect(() => () => {
    Object.values(bank).forEach(group => Object.values(group).forEach(material => material.dispose()))
  }, [bank])
  return bank
}

function Block({ size, at = ZERO, rotation = ZERO, finish = 'titanium', radius = 0, name }: {
  size: Vec3; at?: Vec3; rotation?: Vec3; finish?: Finish; radius?: number; name?: string
}) {
  const material = useFinish(finish)
  return radius > 0 ? (
    <RoundedBox name={name} args={size} radius={Math.min(radius, ...size.map(n => n * 0.4))} smoothness={2}
      position={at} rotation={rotation} material={material} castShadow receiveShadow />
  ) : (
    <mesh name={name} position={at} rotation={rotation} material={material} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  )
}

function Cylinder({ radius, height, at = ZERO, rotation = ZERO, finish = 'edge', segments = 32 }: {
  radius: number; height: number; at?: Vec3; rotation?: Vec3; finish?: Finish; segments?: number
}) {
  return (
    <mesh position={at} rotation={rotation} material={useFinish(finish)} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, height, segments]} />
    </mesh>
  )
}

function Ring({ outer, inner, height, at = ZERO, rotation = ZERO, finish = 'dark' }: {
  outer: number; inner: number; height: number; at?: Vec3; rotation?: Vec3; finish?: Finish
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.absarc(0, 0, outer, 0, TAU, false)
    const hole = new THREE.Path()
    hole.absarc(0, 0, inner, 0, TAU, true)
    shape.holes.push(hole)
    const mesh = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 40 })
    mesh.translate(0, 0, -height / 2)
    mesh.rotateX(Math.PI / 2)
    mesh.computeVertexNormals()
    return mesh
  }, [outer, inner, height])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={useFinish(finish)} position={at} rotation={rotation} castShadow receiveShadow />
}

type Instance = { at: Vec3; rotation?: Vec3; scale?: Vec3 }
function Repeated({ items, size, finish = 'edge', cylinder, sphere }: {
  items: Instance[]; size: Vec3; finish?: Finish; cylinder?: [number, number, number, number]; sphere?: [number, number, number]
}) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const material = useFinish(finish)
  useLayoutEffect(() => {
    if (!mesh.current) return
    const dummy = new THREE.Object3D()
    items.forEach((item, i) => {
      dummy.position.set(...item.at)
      dummy.rotation.set(...(item.rotation ?? ZERO))
      dummy.scale.set(...(item.scale ?? [1, 1, 1]))
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [items])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} material={material} castShadow receiveShadow>
      {sphere ? <sphereGeometry args={sphere} /> : cylinder ? <cylinderGeometry args={cylinder} /> : <boxGeometry args={size} />}
    </instancedMesh>
  )
}

function Fasteners({ points, rotation = ZERO, radius = 0.0015 }: { points: Vec3[]; rotation?: Vec3; radius?: number }) {
  const items = useMemo(() => points.map(at => ({ at, rotation })), [points, rotation])
  const slots = useMemo(() => points.map(at => {
    const offset = new THREE.Vector3(0, 0.00051, 0).applyEuler(new THREE.Euler(...rotation))
    return { at: [at[0] + offset.x, at[1] + offset.y, at[2] + offset.z] as Vec3, rotation }
  }), [points, rotation])
  return <>
    <Repeated items={items} size={ZERO} cylinder={[radius, radius, 0.001, 12]} finish="edge" />
    <Repeated items={slots} size={[radius * 1.1, 0.00012, radius * 0.24]} finish="black" />
  </>
}

function Cable({ points, radius = 0.0012, finish = 'gold' }: { points: Vec3[]; radius?: number; finish?: Finish }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), [points])
  return <mesh material={useFinish(finish)} castShadow>
    <tubeGeometry args={[curve, 28, radius, 6, false]} />
  </mesh>
}

function Connector({ at = ZERO, rotation = ZERO, width = 0.018, pins = 8 }: { at?: Vec3; rotation?: Vec3; width?: number; pins?: number }) {
  const contacts = useMemo(() => Array.from({ length: pins }, (_, i) => ({ at: [(i - (pins - 1) / 2) * width / (pins + 1), 0.003, 0.001] as Vec3 })), [pins, width])
  return <group position={at} rotation={rotation}>
    <Block size={[width + 0.004, 0.006, 0.008]} finish="dark" radius={0.0008} />
    <Block size={[width, 0.001, 0.005]} at={[0, 0.0034, 0]} finish="black" />
    <Repeated items={contacts} size={[0.00065, 0.0009, 0.003]} finish="gold" />
  </group>
}

type PlateHole = { x: number; z: number; radius: number } | { x: number; z: number; width: number; depth: number }
function roundedPath(width: number, depth: number, radius: number, x = 0, z = 0) {
  const path = new THREE.Shape(), l = x - width / 2, r = x + width / 2, b = z - depth / 2, t = z + depth / 2
  path.moveTo(l + radius, b)
  path.lineTo(r - radius, b); path.quadraticCurveTo(r, b, r, b + radius)
  path.lineTo(r, t - radius); path.quadraticCurveTo(r, t, r - radius, t)
  path.lineTo(l + radius, t); path.quadraticCurveTo(l, t, l, t - radius)
  path.lineTo(l, b + radius); path.quadraticCurveTo(l, b, l + radius, b)
  path.closePath()
  return path
}

function MachinedPlate({ width, depth, thickness, holes, at = ZERO, finish = 'titanium', radius = 0.0015 }: {
  width: number; depth: number; thickness: number; holes: PlateHole[]; at?: Vec3; finish?: Finish; radius?: number
}) {
  const geometry = useMemo(() => {
    const profile = roundedPath(width, depth, radius)
    holes.forEach(h => {
      if ('radius' in h) {
        const cut = new THREE.Path(); cut.absarc(h.x, h.z, h.radius, 0, TAU, true); profile.holes.push(cut)
      } else profile.holes.push(roundedPath(h.width, h.depth, Math.min(h.width, h.depth) * 0.35, h.x, h.z))
    })
    const mesh = new THREE.ExtrudeGeometry(profile, { depth: thickness, bevelEnabled: false, curveSegments: 8 })
    mesh.translate(0, 0, -thickness / 2); mesh.rotateX(Math.PI / 2)
    return mesh
  }, [width, depth, thickness, holes, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} position={at} material={useFinish(finish)} castShadow receiveShadow />
}

function BoardLaminate({ width, depth, thickness = 0.0016 }: { width: number; depth: number; thickness?: number }) {
  const holes = useMemo(() => [-1, 1].flatMap(x => [-1, 1].map(z => ({ x: x * (width / 2 - 0.0045), z: z * (depth / 2 - 0.0045), radius: 0.0015 }))), [width, depth])
  return <>
    <MachinedPlate width={width} depth={depth} thickness={thickness} holes={holes} finish="laminate" />
    {[-1, 1].map(side => <MachinedPlate key={side} width={width} depth={depth} thickness={0.000035} holes={holes}
      at={[0, side * (thickness / 2 + 0.000018), 0]} finish="pcb" />)}
    {holes.map((hole, i) => <Ring key={i} outer={0.0025} inner={0.0015} height={0.000045}
      at={[hole.x, thickness / 2 + 0.000075, hole.z]} finish="gold" />)}
  </>
}

// Geometry-based silkscreen stays sharp on close inspection; no fonts or textures download.
const PCB_GLYPHS: Record<string, string> = {
  A: '01110/10001/10001/11111/10001/10001/10001', B: '11110/10001/10001/11110/10001/10001/11110',
  C: '01111/10000/10000/10000/10000/10000/01111', D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111', F: '11111/10000/10000/11110/10000/10000/10000',
  G: '01111/10000/10000/10111/10001/10001/01110', H: '10001/10001/10001/11111/10001/10001/10001',
  I: '11111/00100/00100/00100/00100/00100/11111', J: '00111/00010/00010/00010/00010/10010/01100',
  K: '10001/10010/10100/11000/10100/10010/10001', L: '10000/10000/10000/10000/10000/10000/11111',
  M: '10001/11011/10101/10101/10001/10001/10001', N: '10001/11001/10101/10011/10001/10001/10001',
  O: '01110/10001/10001/10001/10001/10001/01110', P: '11110/10001/10001/11110/10000/10000/10000',
  Q: '01110/10001/10001/10001/10101/10010/01101', R: '11110/10001/10001/11110/10100/10010/10001',
  S: '01111/10000/10000/01110/00001/00001/11110', T: '11111/00100/00100/00100/00100/00100/00100',
  U: '10001/10001/10001/10001/10001/10001/01110', V: '10001/10001/10001/10001/10001/01010/00100',
  W: '10001/10001/10001/10101/10101/11011/10001', X: '10001/10001/01010/00100/01010/10001/10001',
  Y: '10001/10001/01010/00100/00100/00100/00100', Z: '11111/00001/00010/00100/01000/10000/11111',
  '0': '01110/10001/10011/10101/11001/10001/01110', '1': '00100/01100/00100/00100/00100/00100/01110',
  '2': '01110/10001/00001/00010/00100/01000/11111', '3': '11110/00001/00001/01110/00001/00001/11110',
  '4': '00010/00110/01010/10010/11111/00010/00010', '5': '11111/10000/10000/11110/00001/00001/11110',
  '-': '00000/00000/00000/11111/00000/00000/00000', '/': '00001/00001/00010/00100/01000/10000/10000',
  '+': '00000/00100/00100/11111/00100/00100/00000', '.': '00000/00000/00000/00000/00000/00100/00100',
}

function BoardPrint({ text, at, height = 0.0017, finish = 'ink' }: { text: string; at: Vec3; height?: number; finish?: Finish }) {
  const pixel = height / 7
  const marks = useMemo(() => {
    const items: Instance[] = []
    Array.from(text).forEach((letter, i) => (PCB_GLYPHS[letter] ?? '').split('/').forEach((row, y) =>
      Array.from(row).forEach((bit, x) => { if (bit === '1') items.push({ at: [(i * 6 + x) * pixel, 0, y * pixel] }) })))
    return items
  }, [text, pixel])
  return <group position={at}><Repeated items={marks} size={[pixel * 0.84, 0.000012, pixel * 0.84]} finish={finish} /></group>
}

type Trace = [number, number][]
function Traces({ paths, y = 0.00086, width = 0.00016, finish = 'trace' }: { paths: Trace[]; y?: number; width?: number; finish?: Finish }) {
  const strips = useMemo(() => paths.flatMap(path => path.slice(1).map((end, i) => {
    const start = path[i], dx = end[0] - start[0], dz = end[1] - start[1]
    return { at: [(start[0] + end[0]) / 2, y, (start[1] + end[1]) / 2] as Vec3,
      rotation: [0, -Math.atan2(dz, dx), 0] as Vec3, scale: [Math.hypot(dx, dz), 1, 1] as Vec3 }
  })), [paths, y])
  return <Repeated items={strips} size={[1, 0.000025, width]} finish={finish} />
}

function ViaField({ points }: { points: [number, number][] }) {
  const pads = useMemo(() => points.map(([x, z]) => ({ at: [x, 0.00091, z] as Vec3 })), [points])
  const holes = useMemo(() => points.map(([x, z]) => ({ at: [x, 0.00096, z] as Vec3 })), [points])
  return <>
    <Repeated items={pads} size={ZERO} cylinder={[0.0003, 0.0003, 0.00005, 8]} finish="gold" />
    <Repeated items={holes} size={ZERO} cylinder={[0.00013, 0.00013, 0.00005, 8]} finish="black" />
  </>
}

function SmdBank({ items, capacitor = false, surface = 0.0008 }: { items: Instance[]; capacitor?: boolean; surface?: number }) {
  const elevation = surface - 0.0008
  const pads = useMemo(() => items.flatMap(item => [-1, 1].map(side => {
    const delta = new THREE.Vector3(side * (capacitor ? 0.0007 : 0.00045), 0, 0).applyEuler(new THREE.Euler(...(item.rotation ?? ZERO)))
    return { ...item, at: [item.at[0] + delta.x, 0.00103 + elevation, item.at[2] + delta.z] as Vec3 }
  })), [items, capacitor, elevation])
  const bodies = useMemo(() => items.map(item => ({ ...item, at: [item.at[0], (capacitor ? 0.00136 : 0.00119) + elevation, item.at[2]] as Vec3 })), [items, capacitor, elevation])
  return <>
    <Repeated items={pads} size={[0.00045, 0.0003, capacitor ? 0.00086 : 0.00052]} finish="solder" />
    <Repeated items={bodies} size={capacitor ? [0.00105, 0.0007, 0.0008] : [0.00065, 0.00036, 0.0005]} finish={capacitor ? 'ceramic' : 'chip'} />
  </>
}

function Package({ at, size = [0.014, 0.003, 0.014], pins = 10, bga = false, label }: {
  at: Vec3; size?: Vec3; pins?: number; bga?: boolean; label?: string
}) {
  const contacts = useMemo(() => {
    if (bga) return Array.from({ length: 256 }, (_, i) => ({ at: [((i % 16) - 7.5) * 0.0012, 0.0011, (Math.floor(i / 16) - 7.5) * 0.0012] as Vec3 }))
    return [-1, 1].flatMap(side => Array.from({ length: pins }, (_, i) => ({
      at: [(i - (pins - 1) / 2) * (size[0] / (pins + 1)), 0.00107, side * (size[2] / 2 + 0.00065)] as Vec3,
    })))
  }, [bga, pins, size])
  return <group position={at}>
    <Block size={size} at={[0, bga ? 0.0032 : 0.0012 + size[1] / 2, 0]} finish="chip" radius={0.00025} />
    {bga ? <Repeated items={contacts} size={ZERO} sphere={[0.0003, 8, 6]} finish="solder" />
      : <Repeated items={contacts} size={[0.00042, 0.00034, 0.00165]} finish="solder" />}
    <Cylinder radius={0.00045} height={0.00002} at={[-size[0] / 2 + 0.0013, bga ? 0.00501 : 0.00121 + size[1], -size[2] / 2 + 0.0013]} finish="ink" segments={8} />
    {label && <BoardPrint text={label} at={[-size[0] * 0.31, bga ? 0.00502 : 0.00123 + size[1], -0.001]} height={Math.min(0.0014, size[0] * 0.13)} />}
  </group>
}

function MicroConnector({ at, pins = 18, width = 0.023, rotation = ZERO }: { at: Vec3; pins?: number; width?: number; rotation?: Vec3 }) {
  const rows = useMemo(() => [-1, 1].flatMap(z => Array.from({ length: pins }, (_, i) => ({
    at: [(i - (pins - 1) / 2) * (width - 0.003) / pins, 0.0018, z * 0.0013] as Vec3,
  }))), [width, pins])
  return <group position={at} rotation={rotation}>
    <Block size={[width + 0.004, 0.0009, 0.007]} at={[0, 0.00045, 0]} finish="dark" />
    <Block size={[width, 0.0026, 0.0048]} at={[0, 0.0021, 0]} finish="ceramic" radius={0.00035} />
    <Block size={[width - 0.0014, 0.0006, 0.0033]} at={[0, 0.0032, 0]} finish="black" />
    <Repeated items={rows} size={[0.00028, 0.0034, 0.00065]} finish="gold" />
    {[-1, 1].map(side => <Block key={side} size={[0.0012, 0.0012, 0.0058]} at={[side * (width / 2 + 0.0008), 0.0014, 0]} finish="edge" />)}
  </group>
}

function Part({ id, at = ZERO, offset = ZERO, children }: { id: PartId; at?: Vec3; offset?: Vec3; children: ReactNode }) {
  const group = useRef<THREE.Group | null>(null)
  const model = useModel()
  const includes = (candidate: string | null) => candidate === id || Boolean(PARTS[id].parent && candidate === PARTS[id].parent)
  const state = includes(model.selected) ? 'selected' : includes(model.hovered) ? 'hover' : 'base'
  const register = useCallback((node: THREE.Group | null) => {
    group.current = node
    if (node) model.parts.current.set(id, node)
    else model.parts.current.delete(id)
  }, [model.parts, id])
  useFrame(() => {
    if (group.current) {
      group.current.visible = !COVERED_PARTS.has(id) || model.pose.current.explode > 0.002
      group.current.position.set(
        at[0] + offset[0] * model.pose.current.explode,
        at[1] + offset[1] * model.pose.current.explode,
        at[2] + offset[2] * model.pose.current.explode,
      )
    }
  }, -1)
  const hover = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.pointerType !== 'touch' && !model.interacting.current) model.onHover(id, e.clientX, e.clientY)
  }
  return <FinishContext.Provider value={state}>
    <group ref={register} name={id} position={at} userData={{ partId: id }}
      onPointerOver={hover} onPointerMove={hover}
      onPointerOut={e => {
        const stillOver = e.intersections.some(hit => {
          let node: THREE.Object3D | null = hit.object
          while (node) { if (node.userData.partId === id) return true; node = node.parent }
          return false
        })
        if (!stillOver) model.onHover(null)
      }}
      onClick={e => {
        e.stopPropagation()
        if (e.delta <= 4 && !model.interacting.current) model.onSelect(id)
      }}>
      {children}
    </group>
  </FinishContext.Provider>
}

function SolarCells({ width, depth, columns, rows, y = 0.0024 }: {
  width: number; depth: number; columns: number; rows: number; y?: number
}) {
  const geometry = useMemo(() => {
    const cells: Instance[] = [], buses: Instance[] = [], fingers: Instance[] = []
    const cw = width / columns, ch = depth / rows
    for (let col = 0; col < columns; col++) for (let row = 0; row < rows; row++) {
      const x = (col - (columns - 1) / 2) * cw
      const z = (row - (rows - 1) / 2) * ch
      cells.push({ at: [x, y, z] })
      for (const dx of [-0.29, 0.29]) buses.push({ at: [x + dx * cw, y + 0.00023, z] })
      for (let j = 1; j < 9; j++) fingers.push({ at: [x, y + 0.00025, z + (j / 9 - 0.5) * (ch - 0.0013)] })
    }
    return { cells, buses, fingers, cw, ch }
  }, [width, depth, columns, rows, y])
  return <>
    <Repeated items={geometry.cells} size={[geometry.cw - 0.0012, 0.00035, geometry.ch - 0.0012]} finish="solar" />
    <Repeated items={geometry.buses} size={[0.00025, 0.00006, geometry.ch - 0.002]} finish="edge" />
    <Repeated items={geometry.fingers} size={[geometry.cw - 0.002, 0.00004, 0.000075]} finish="line" />
  </>
}

function WingLeaf({ side, y = 0, index }: { side: -1 | 1; y?: number; index: number }) {
  return <group name={`wing-${side}-leaf-${index}`} position={[side * LEAF_PITCH / 2, y, 0]}>
    <Block name={`wing-${side}-substrate-${index}`} size={[LEAF_WIDTH, 0.0036, ARRAY.depth]} finish="black" radius={0.0011} />
    <SolarCells width={LEAF_WIDTH - 0.011} depth={ARRAY.depth - 0.016} columns={8} rows={8} />
    {[-1, 1].map(s => <group key={s}>
      <Block at={[s * (LEAF_WIDTH / 2 - 0.001), 0, 0]} size={[0.002, 0.004, ARRAY.depth - 0.002]} finish="dark" />
      <Block at={[0, 0, s * (ARRAY.depth / 2 - 0.001)]} size={[LEAF_WIDTH, 0.004, 0.002]} finish="titanium" />
      <Block at={[0, -0.0024, s * 0.082]} size={[LEAF_WIDTH - 0.007, 0.0012, 0.006]} finish="dark" />
    </group>)}
    <Block size={[0.009, 0.0006, 0.335]} at={[0, -0.0024, 0]} finish="gold" />
    <Fasteners radius={0.001} points={[-1, 1].flatMap(x => [-1, 1].map(z => [x * (LEAF_WIDTH / 2 - 0.004), 0.0025, z * 0.173] as Vec3))} />
  </group>
}

function HingePin({ y = 0 }: { y?: number }) {
  return <group position={[0, y, 0]}>
    {[-0.147, 0.147].map(z => <group key={z} position={[0, 0, z]}>
      <Cylinder radius={0.0034} height={0.019} rotation={[Math.PI / 2, 0, 0]} finish="titanium" segments={20} />
      <Cylinder radius={0.00125} height={0.024} rotation={[Math.PI / 2, 0, 0]} finish="edge" segments={12} />
      <Block at={[0.003, -0.0012, 0]} size={[0.009, 0.002, 0.009]} finish="dark" />
    </group>)}
  </group>
}

const stage = (value: number, start: number, end: number) => THREE.MathUtils.smoothstep(value, start, end)

function SolarWing({ side }: { side: -1 | 1 }) {
  const root = useRef<THREE.Group>(null), middle = useRef<THREE.Group>(null), outer = useRef<THREE.Group>(null)
  const { pose } = useModel()
  useFrame(() => {
    // Open the upper (starboard) stack first; reverse the order when stowing.
    // The two long folded wings overlap in plan, so simultaneous root rotation
    // would make them cross even though their stowed heights are different.
    const deploy = side > 0 ? stage(pose.current.deploy, 0, 0.52) : stage(pose.current.deploy, 0.48, 1)
    if (root.current) root.current.rotation.z = side * Math.PI * (1 - stage(deploy, 0, 0.48))
    if (middle.current) middle.current.rotation.z = -side * Math.PI * (1 - stage(deploy, 0.22, 0.78))
    if (outer.current) outer.current.rotation.z = side * Math.PI * (1 - stage(deploy, 0.48, 1))
  }, -1)
  return <Part id={side < 0 ? 'panelL' : 'panelR'} at={[side * ARRAY.rootX, ARRAY.rootY + (side > 0 ? ARRAY.starboardRise : 0), 0]} offset={[side * 0.115, 0.04, 0]}>
    <group ref={root} name={`wing-${side}-root-pivot`} userData={{ deployedRootToTipMetres: ARRAY.length }}>
      <HingePin />
      <WingLeaf side={side} index={0} />
      <group ref={middle} position={[side * LEAF_PITCH, -0.0035, 0]} name={`wing-${side}-middle-pivot`}>
        <HingePin />
        <WingLeaf side={side} y={0.0035} index={1} />
        <group ref={outer} position={[side * LEAF_PITCH, 0.007, 0]} name={`wing-${side}-outer-pivot`}>
          <HingePin />
          <WingLeaf side={side} y={-0.0035} index={2} />
        </group>
      </group>
    </group>
  </Part>
}

function Structure() {
  const sideScrews = useMemo(() => [-1, 1].flatMap(side => [-0.165, -0.0825, 0, 0.0825, 0.165].flatMap(x =>
    [-0.034, 0.034].map(y => ({ at: [x, y, side * 0.201] as Vec3, rotation: [side * Math.PI / 2, 0, 0] as Vec3 })))), [])
  return <Part id="body">
    {/* Open frame: segmented nadir plates leave a real opening beneath the optical bay. */}
    <Block size={[0.188, 0.003, 0.376]} at={[0.094, -0.0485, 0]} finish="dark" />
    <Block size={[0.188, 0.003, 0.15]} at={[-0.094, -0.0485, -0.113]} finish="dark" />
    <Block size={[0.188, 0.003, 0.04]} at={[-0.094, -0.0485, 0.168]} finish="dark" />
    <Block size={[0.025, 0.003, 0.186]} at={[-0.0125, -0.0485, 0.055]} finish="dark" />
    <Block size={[0.014, 0.003, 0.186]} at={[-0.181, -0.0485, 0.055]} finish="dark" />
    {[-1, 1].map(side => <group key={side}>
      <Block size={[0.4, 0.007, 0.01]} at={[0, 0.0465, side * 0.195]} finish="edge" radius={0.001} />
      <Block size={[0.4, 0.007, 0.01]} at={[0, -0.0465, side * 0.195]} finish="titanium" radius={0.001} />
      <Block size={[0.01, 0.007, 0.38]} at={[side * 0.195, 0.0465, 0]} finish="edge" radius={0.001} />
      <Block size={[0.01, 0.007, 0.38]} at={[side * 0.195, -0.0465, 0]} finish="titanium" radius={0.001} />
      <Block size={[0.003, 0.084, 0.38]} at={[side * 0.1985, 0, 0]} finish="dark" />
      <Block size={[0.38, 0.084, 0.003]} at={[0, 0, side * 0.1985]} finish="dark" />
      {[-0.128, 0, 0.128].map(z => <group key={z}>
        <Block size={[0.0008, 0.059, 0.115]} at={[side * 0.2003, 0, z]} finish="gold" />
        <Block size={[0.0012, 0.047, 0.001]} at={[side * 0.2009, 0, z + 0.049]} finish="copper" />
      </group>)}
      {[-0.124, 0.012, 0.128].map(x => <group key={x}>
        <Block size={[x === 0.012 ? 0.106 : 0.105, 0.06, 0.0015]} at={[x, 0, side * 0.201]} finish="titanium" radius={0.0005} />
        <Block size={[0.061, 0.034, 0.0007]} at={[x, 0, side * 0.2021]} finish="dark" radius={0.001} />
      </group>)}
    </group>)}
    {[-1, 1].flatMap(x => [-1, 1].map(z => <group key={`${x}-${z}`} position={[x * 0.191, 0, z * 0.191]}>
      <Block size={[0.018, BODY.y, 0.018]} finish="titanium" radius={0.0015} />
      <Block size={[0.011, 0.0015, 0.011]} at={[0, 0.051, 0]} finish="edge" />
      <Cylinder radius={0.0021} height={0.001} at={[0, 0.0522, 0]} finish="black" segments={16} />
      <Block size={[0.010, 0.0015, 0.010]} at={[0, -0.051, 0]} finish="edge" />
    </group>))}
    <Block size={[0.005, 0.009, 0.34]} at={[0.026, -0.0415, 0]} finish="titanium" />
    <Block size={[0.357, 0.009, 0.005]} at={[0, -0.0415, -0.064]} finish="titanium" />
    <Repeated items={sideScrews} size={ZERO} cylinder={[0.00135, 0.00135, 0.001, 12]} finish="edge" />
    <Fasteners points={[-0.165, -0.08, 0, 0.08, 0.165].flatMap(x => [-1, 1].map(s => [x, 0.0505, s * 0.194] as Vec3))} />
  </Part>
}

function ZenithDeck() {
  return <Part id="lid" at={[0, 0.0455, 0]} offset={[0, 0.24, -0.085]}>
    <Block size={[0.374, 0.003, 0.374]} finish="dark" radius={0.001} />
    <Block size={[0.012, 0.001, 0.364]} at={[0.031, 0.002, 0]} finish="titanium" />
    <Block size={[0.364, 0.001, 0.012]} at={[0, 0.002, -0.037]} finish="titanium" />
    {[-0.107, 0.107].map(x => <group key={x} position={[x, 0, 0]}>
      <Block size={[0.126, 0.0011, 0.34]} at={[0, 0.002, 0]} finish="black" />
      <SolarCells width={0.115} depth={0.327} columns={3} rows={8} y={0.003} />
    </group>)}
    <Block size={[0.063, 0.0012, 0.074]} at={[0, 0.002, 0.109]} finish="gold" />
    <Block size={[0.028, 0.002, 0.029]} at={[0, 0.003, 0.105]} finish="ceramic" radius={0.001} />
    <Block size={[0.019, 0.0006, 0.019]} at={[0, 0.0043, 0.105]} finish="gold" />
    <Block size={[0.15, 0.004, 0.009]} at={[-0.093, -0.0035, -0.04]} finish="titanium" />
    <Block size={[0.009, 0.004, 0.32]} at={[0.034, -0.0035, 0]} finish="titanium" />
    <Fasteners points={[-0.176, 0, 0.176].flatMap(x => [-0.177, 0.177].map(z => [x, 0.0025, z] as Vec3))} />
  </Part>
}

function OpticalPayload() {
  return <Part id="thr0" at={[-0.105, -0.004, 0.05]} offset={[-0.12, -0.14, 0.095]}>
    <Block size={[0.15, 0.066, 0.156]} finish="dark" radius={0.004} />
    <Block size={[0.155, 0.004, 0.163]} at={[0, 0.035, 0]} finish="titanium" radius={0.001} />
    <Block size={[0.138, 0.001, 0.145]} at={[0, 0.0375, 0]} finish="gold" radius={0.001} />
    <Block size={[0.094, 0.002, 0.07]} at={[0, 0.039, 0.015]} finish="dark" radius={0.002} />
    <Ring outer={0.043} inner={0.029} height={0.017} at={[0, -0.039, 0.012]} finish="titanium" />
    <Ring outer={0.037} inner={0.028} height={0.017} at={[0, -0.052, 0.012]} finish="black" />
    <Ring outer={0.0308} inner={0.0265} height={0.003} at={[0, -0.062, 0.012]} finish="edge" />
    <Ring outer={0.0284} inner={0.0252} height={0.004} at={[0, -0.057, 0.012]} finish="dark" />
    <Cylinder radius={0.0251} height={0.0012} at={[0, -0.054, 0.012]} finish="glass" segments={64} />
    <Cylinder radius={0.0175} height={0.0002} at={[0, -0.0548, 0.012]} finish="black" segments={48} />
    <Cylinder radius={0.0135} height={0.0003} at={[0, -0.055, 0.012]} finish="glass" segments={48} />
    {[-1, 1].map(s => <group key={s}>
      <Block size={[0.006, 0.052, 0.142]} at={[s * 0.075, -0.001, 0]} finish="edge" radius={0.0006} />
      <Block size={[0.018, 0.004, 0.019]} at={[s * 0.077, -0.025, -0.065]} finish="titanium" />
    </group>)}
    <Fasteners points={[-0.062, 0.062].flatMap(x => [-0.065, 0.065].map(z => [x, 0.038, z] as Vec3))} />
    <Fasteners points={Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6) * 0.039, -0.048, 0.012 + Math.sin(i * TAU / 6) * 0.039] as Vec3)} rotation={[Math.PI, 0, 0]} radius={0.0012} />
    <Connector at={[0.062, 0.011, -0.057]} rotation={[0, 0, -Math.PI / 2]} width={0.024} pins={12} />
  </Part>
}

function Board({ width = 0.105, depth = 0.116, at = ZERO, variant = 0 }: { width?: number; depth?: number; at?: Vec3; variant?: number }) {
  const passives = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    at: [(-0.41 + (i % 7) * 0.135) * width, 0.0024, (i < 14 ? -0.36 : 0.36) * depth + (Math.floor(i / 7) % 2) * 0.004] as Vec3,
  })), [width, depth])
  const pins = useMemo(() => Array.from({ length: 18 }, (_, i) => [-1, 1].map(s => ({
    at: [(i - 8.5) * 0.00125, 0.0023, s * 0.016] as Vec3,
  }))).flat(), [])
  return <group position={at}>
    <Block size={[width, 0.0016, depth]} finish="pcb" />
    <Block size={[0.028, 0.003, 0.028]} at={[0, 0.0023, 0]} finish={variant ? 'titanium' : 'chip'} radius={0.0006} />
    <Repeated items={pins} size={[0.00055, 0.0004, 0.003]} finish="edge" />
    {[-1, 1].map(s => <Block key={s} size={[0.017, 0.0026, 0.027]} at={[s * width * 0.31, 0.0023, 0]} finish="chip" radius={0.0004} />)}
    <Repeated items={passives} size={[0.003, 0.0017, 0.0015]} finish="ceramic" />
    <Connector at={[0, 0.0037, depth * 0.43]} width={width * 0.7} pins={22} />
    <Connector at={[width * 0.32, 0.0037, -depth * 0.4]} width={0.021} pins={10} />
    <Fasteners radius={0.0011} points={[-1, 1].flatMap(x => [-1, 1].map(z => [x * (width / 2 - 0.004), 0.0016, z * (depth / 2 - 0.004)] as Vec3))} />
  </group>
}

function Avionics() {
  return <Part id="patch" at={[0.112, -0.011, 0.093]} offset={[0.143, 0.067, 0.135]}>
    <ComputerCarrier /><InterfaceBoard /><ComputeBoard /><StorageBoard /><ComputerThermalBridge />
  </Part>
}

const OBC_MOUNTS: Vec3[] = [-1, 1].flatMap(x => [-1, 1].map(z => [x * 0.0505, 0, z * 0.0555] as Vec3))

function ComputerCarrier() {
  const slots = useMemo<PlateHole[]>(() => [-0.037, 0, 0.037].map(x => ({ x, z: 0, width: 0.026, depth: 0.091 })), [])
  return <Part id="obc_carrier" offset={[0, -0.009, 0]}>
    <MachinedPlate width={0.125} depth={0.14} thickness={0.0024} holes={slots} at={[0, -0.026, 0]} radius={0.0025} />
    {[-1, 1].map(side => <group key={side}>
      <Block size={[0.004, 0.039, 0.119]} at={[side * 0.0605, -0.008, 0]} finish="titanium" radius={0.0007} />
      <Block size={[0.007, 0.003, 0.11]} at={[side * 0.058, 0.012, 0]} finish="edge" radius={0.0005} />
      {[-0.038, 0.035].map(z => <group key={z} position={[side * 0.057, 0.005, z]}>
        <Block size={[0.003, 0.012, 0.025]} finish="gold" radius={0.0004} />
        <Block size={[0.004, 0.0014, 0.007]} at={[0, 0.006, 0]} finish="dark" />
      </group>)}
      <Block size={[0.103, 0.005, 0.003]} at={[0, -0.022, side * 0.064]} finish="titanium" />
    </group>)}
    {OBC_MOUNTS.map(([x, , z], i) => <group key={i} position={[x, 0, z]}>
      <Cylinder radius={0.00245} height={0.008} at={[0, -0.021, 0]} finish="gold" segments={6} />
      <Cylinder radius={0.00115} height={0.0048} at={[0, -0.015, 0]} finish="edge" segments={12} />
      <Ring outer={0.003} inner={0.0013} height={0.0006} at={[0, -0.0171, 0]} finish="edge" />
    </group>)}
    <Fasteners points={[-1, 1].flatMap(x => [-1, 1].map(z => [x * 0.058, -0.0242, z * 0.065] as Vec3))} radius={0.0012} />
    <BoardPrint text="H1 OBC" at={[-0.025, -0.0247, 0.062]} height={0.0019} finish="dark" />
  </Part>
}

function InterfaceBoard() {
  const traces = useMemo<Trace[]>(() => Array.from({ length: 18 }, (_, i) => {
    const x = (i - 8.5) * 0.00135
    return [[x, 0.039], [x, 0.029 - Math.abs(i - 8.5) * 0.0004], [x * 1.75, 0.016], [x * 1.75, -0.019]]
  }), [])
  const passives = useMemo<Instance[]>(() => [-1, 1].flatMap(side => Array.from({ length: 24 }, (_, i) => ({
    at: [side * (0.026 + Math.floor(i / 12) * 0.006), 0, (i % 12 - 5.5) * 0.0036], rotation: [0, Math.PI / 2, 0],
  }))), [])
  return <Part id="obc_io" at={[0, -0.016, 0]} offset={[-0.009, 0.019, 0.006]}>
    <BoardLaminate width={0.11} depth={0.12} />
    <Traces paths={traces} />
    <Package at={[0, 0, -0.013]} size={[0.023, 0.0024, 0.023]} pins={18} label="I/O" />
    <Package at={[-0.034, 0, -0.033]} size={[0.012, 0.0021, 0.009]} pins={8} label="IF" />
    <Package at={[0.034, 0, -0.033]} size={[0.012, 0.0021, 0.009]} pins={8} label="IF" />
    <Package at={[0, 0, 0.018]} size={[0.014, 0.0019, 0.008]} pins={12} />
    <SmdBank items={passives} />
    <SmdBank capacitor items={[-0.043, 0.043].flatMap(x => [-0.026, -0.02, 0, 0.006, 0.012, 0.018].map(z => ({ at: [x, 0, z] as Vec3 })))} />
    <MicroConnector at={[0, 0.0009, 0.046]} width={0.069} pins={40} />
    <MicroConnector at={[-0.029, 0.0009, -0.048]} width={0.031} pins={18} />
    <MicroConnector at={[0.028, 0.0009, -0.048]} width={0.031} pins={18} />
    <ViaField points={Array.from({ length: 18 }, (_, i) => [-0.039 + i * 0.0045, 0.03])} />
    <BoardPrint text="H1 / INTERFACE" at={[-0.044, 0.00096, 0.053]} height={0.0018} />
    <BoardPrint text="J1" at={[-0.04, 0.00096, 0.036]} height={0.0014} />
    {OBC_MOUNTS.map(([x, , z], i) => <group key={i}>
      <Cylinder radius={0.0024} height={0.01835} at={[x, 0.010025, z]} finish="gold" segments={6} />
      <Cylinder radius={0.00115} height={0.0032} at={[x, 0.0202, z]} finish="edge" segments={12} />
    </group>)}
  </Part>
}

function ComputeBoard() {
  const routes = useMemo<Trace[]>(() => {
    const paths: Trace[] = []
    for (let i = 0; i < 14; i++) {
      const z = -0.0135 + i * 0.0012
      paths.push([[-0.024, z], [-0.028 - i * 0.00035, z], [-0.035, z - 0.006], [-0.038, z - 0.006]])
      const x = -0.0205 + i * 0.00135
      paths.push([[x, 0.006], [x, 0.011 + (i % 3) * 0.0008], [x + 0.0045, 0.017], [x + 0.0045, 0.025]])
    }
    for (let i = 0; i < 16; i++) paths.push([[0.024 + i * 0.00125, -0.013], [0.024 + i * 0.00125, 0.016], [0.01 + i * 0.0018, 0.031], [0.01 + i * 0.0018, 0.043]])
    return paths
  }, [])
  const decoupling = useMemo<Instance[]>(() => [-1, 1].flatMap(side => Array.from({ length: 14 }, (_, i) => ({
    at: [-0.012 + (i - 6.5) * 0.0019, 0, -0.006 + side * 0.016], rotation: [0, Math.PI / 2, 0],
  }))), [])
  const resistors = useMemo<Instance[]>(() => Array.from({ length: 28 }, (_, i) => ({
    at: [0.007 + Math.floor(i / 7) * 0.003, 0, -0.04 + (i % 7) * 0.0031], rotation: [0, Math.PI / 2, 0],
  })), [])
  return <Part id="obc_compute" at={[0, 0.004, 0]} offset={[0.006, 0.049, 0.004]}>
    <BoardLaminate width={0.11} depth={0.12} />
    <Traces paths={routes} />
    <Package at={[-0.012, 0, -0.006]} size={[0.024, 0.0036, 0.024]} bga label="PROC" />
    <Package at={[-0.039, 0, -0.005]} size={[0.011, 0.0018, 0.024]} pins={20} label="MEM" />
    <Package at={[-0.012, 0, 0.029]} size={[0.024, 0.002, 0.01]} pins={16} label="MEM" />
    <SmdBank capacitor items={decoupling} />
    <SmdBank items={resistors} />
    <Block size={[0.009, 0.0021, 0.006]} at={[-0.038, 0.002, 0.024]} finish="edge" radius={0.0006} />
    <BoardPrint text="CLK" at={[-0.041, 0.0031, 0.0229]} height={0.0011} finish="dark" />
    {[-0.039, -0.019].map(x => <group key={x}>
      <Block size={[0.008, 0.003, 0.008]} at={[x, 0.0024, -0.039]} finish="dark" radius={0.0007} />
      <Block size={[0.005, 0.0003, 0.005]} at={[x, 0.004, -0.039]} finish="titanium" radius={0.0002} />
      <Package at={[x + 0.007, 0, -0.029]} size={[0.005, 0.0014, 0.005]} pins={4} />
    </group>)}
    <SmdBank capacitor items={Array.from({ length: 12 }, (_, i) => ({ at: [-0.043 + i * 0.0029, 0, -0.048] as Vec3 }))} />
    <MicroConnector at={[0, 0.0009, 0.046]} width={0.069} pins={40} />
    <MicroConnector at={[0.035, 0.0009, -0.028]} width={0.026} pins={22} rotation={[0, Math.PI / 2, 0]} />
    <ViaField points={[-1, 1].flatMap(side => Array.from({ length: 26 }, (_, i) => [side * 0.0475, -0.048 + i * 0.0037] as [number, number]))} />
    <ViaField points={Array.from({ length: 16 }, (_, i) => [-0.025 + (i % 8) * 0.0035, 0.037 + Math.floor(i / 8) * 0.002])} />
    <BoardPrint text="H1 / COMPUTE" at={[-0.044, 0.00096, 0.053]} height={0.0018} />
    <BoardPrint text="PWR" at={[-0.045, 0.00096, -0.055]} height={0.0013} />
    <Fasteners points={OBC_MOUNTS.map(([x, , z]) => [x, 0.0016, z] as Vec3)} radius={0.0011} />
    {[-1, 1].flatMap(x => [-1, 1].map(z => <Cylinder key={`${x}-${z}`} radius={0.0017} height={0.013}
      at={[0.035 + x * 0.0155, 0.0074, -0.028 + z * 0.0235]} finish="gold" segments={6} />))}
  </Part>
}

function StorageBoard() {
  return <Part id="obc_storage" at={[0.035, 0.0185, -0.028]} offset={[0.035, 0.075, -0.015]}>
    <BoardLaminate width={0.04} depth={0.056} thickness={0.0012} />
    <Package at={[0, -0.0002, -0.01]} size={[0.024, 0.0022, 0.012]} pins={14} label="DATA" />
    <Package at={[0, -0.0002, 0.01]} size={[0.024, 0.0022, 0.012]} pins={14} label="DATA" />
    <Block size={[0.0048, 0.0062, 0.026]} at={[0, -0.0037, 0]} finish="ceramic" radius={0.00035} />
    <MicroConnector at={[0, -0.01, 0]} width={0.026} pins={22} rotation={[0, Math.PI / 2, 0]} />
    <Traces y={0.00066} paths={Array.from({ length: 14 }, (_, i) => [[(i - 6.5) * 0.0014, -0.004], [(i - 6.5) * 0.0014, 0.004]])} />
    <SmdBank surface={0.0006} items={[-1, 1].flatMap(side => Array.from({ length: 9 }, (_, i) => ({ at: [side * 0.016, 0, (i - 4) * 0.004] as Vec3 })))} />
    <BoardPrint text="STORAGE" at={[-0.012, 0.00076, 0.022]} height={0.0014} />
    <Fasteners radius={0.0009} points={[-1, 1].flatMap(x => [-1, 1].map(z => [x * 0.0155, 0.0013, z * 0.0235] as Vec3))} />
  </Part>
}

function ComputerThermalBridge() {
  return <Part id="obc_bridge" at={[0, 0.013, 0]} offset={[-0.016, 0.112, 0.007]}>
    <Block size={[0.023, 0.002, 0.023]} at={[-0.012, -0.0029, -0.006]} finish="ceramic" radius={0.0003} />
    <Block size={[0.045, 0.0038, 0.042]} at={[-0.012, 0, -0.006]} finish="titanium" radius={0.0015} />
    <Block size={[0.033, 0.0003, 0.028]} at={[-0.012, 0.0021, -0.006]} finish="edge" radius={0.001} />
    <BoardPrint text="H1 / OBC" at={[-0.025, 0.0023, -0.009]} height={0.0018} finish="dark" />
    <Fasteners points={[-0.0295, 0.0055].flatMap(x => [-0.021, 0.009].map(z => [x, 0.0025, z] as Vec3))} radius={0.001} />
    {/* Laminated conduction straps terminate at the carrier clamps; no convection fins. */}
    {Array.from({ length: 4 }, (_, i) => <group key={i}>
      <Block size={[0.025, 0.00011, 0.012]} at={[-0.045, -0.0004 + i * 0.00015, -0.006]} rotation={[0, 0, -0.065]} finish="copper" />
      <Block size={[0.075, 0.00011, 0.012]} at={[0.021, -0.0004 + i * 0.00015, 0.025]} finish="copper" />
    </group>)}
    <Block size={[0.012, 0.0014, 0.026]} at={[-0.012, -0.0007, 0.017]} finish="titanium" />
    <Block size={[0.005, 0.0012, 0.016]} at={[-0.057, 0.0008, -0.006]} finish="edge" />
    <Block size={[0.005, 0.0012, 0.016]} at={[0.057, 0.0008, 0.025]} finish="edge" />
  </Part>
}

function CoreHardware() {
  const backplaneTraces = useMemo<Trace[]>(() => [-0.005, -0.0025, 0.0025, 0.005].map(x => [[x, -0.145], [x, 0.145]]), [])
  const feet = useMemo<Vec3[]>(() => [
    ...[-1, 1].flatMap(x => [-1, 1].map(z => [0.112 + x * 0.055, -0.042, 0.093 + z * 0.062] as Vec3)),
    ...[-1, 1].flatMap(x => [-1, 1].map(z => [-0.105 + x * 0.073, -0.042, -0.128 + z * 0.037] as Vec3)),
    [0.063, -0.042, -0.165], [0.16, -0.042, -0.083],
  ], [])
  return <>
    <Part id="core" at={[0.0295, -0.0275, -0.004]} offset={[0.003, 0.035, -0.026]}>
      {[-0.145, 0, 0.145].map(z => <Cylinder key={z} radius={0.0021} height={0.0035} at={[-0.0035, -0.00775, z]} finish="titanium" segments={12} />)}
      <Block size={[0.02, 0.003, 0.321]} at={[0, -0.0045, 0]} finish="titanium" radius={0.001} />
      <BoardLaminate width={0.018} depth={0.314} />
      <Traces paths={backplaneTraces} width={0.0004} />
      {[-0.132, -0.065, 0.011, 0.08, 0.139].map((z, i) => <group key={z}>
        <MicroConnector at={[0, 0.0009, z]} width={0.011} pins={8} />
        <BoardPrint text={`J${i + 1}`} at={[-0.006, 0.00096, z + 0.006]} height={0.0013} />
      </group>)}
      {[-0.101, -0.029, 0.047, 0.107].map(z => <Package key={z} at={[0, 0, z]} size={[0.007, 0.0014, 0.012]} pins={6} />)}
      <SmdBank capacitor items={[-0.084, -0.046, 0.062, 0.121].map(z => ({ at: [0, 0, z] as Vec3 }))} />
      <Fasteners radius={0.0011} points={[-0.152, 0.152].map(z => [0, 0.0017, z] as Vec3)} />
    </Part>
    <Part id="harness">
      {feet.map(([x, y, z], i) => <group key={i} position={[x, y, z]}>
        <Block size={[0.012, 0.003, 0.012]} at={[0, -0.002, 0]} finish="titanium" radius={0.001} />
        <Cylinder radius={0.0036} height={0.005} at={[0, 0.001, 0]} finish="dark" segments={16} />
        <Ring outer={0.0031} inner={0.00125} height={0.0007} at={[0, 0.0036, 0]} finish="gold" />
      </group>)}
      <Block size={[0.011, 0.001, 0.325]} at={[0.044, -0.04, 0]} finish="titanium" radius={0.0005} />
      {[-1, 0, 1].map(lane => <group key={lane}>
        <Cable radius={0.00065} finish={lane === 0 ? 'ceramic' : 'black'} points={[
          [0.08, -0.0375, -0.151 + lane * 0.0015], [0.051 + lane * 0.0015, -0.0375, -0.151],
          [0.044 + lane * 0.0015, -0.0375, -0.139], [0.044 + lane * 0.0015, -0.0375, 0.146],
          [0.053, -0.0375, 0.16 + lane * 0.0015], [0.085, -0.036, 0.16 + lane * 0.0015],
        ]} />
        <Cable radius={0.00065} finish={lane === 0 ? 'ceramic' : 'black'} points={[
          [0.042, -0.0375, -0.077 + lane * 0.0016], [-0.016, -0.0375, -0.077 + lane * 0.0016],
          [-0.067, -0.0375, -0.077 + lane * 0.0016], [-0.142, -0.036, -0.078 + lane * 0.0016],
        ]} />
      </group>)}
      {[-0.125, -0.055, 0.025, 0.1].map(z => <group key={z}>
        <Block size={[0.009, 0.0007, 0.004]} at={[0.044, -0.0362, z]} finish="gold" radius={0.0002} />
        <Block size={[0.001, 0.0033, 0.004]} at={[0.040, -0.038, z]} finish="gold" />
        <Block size={[0.001, 0.0033, 0.004]} at={[0.048, -0.038, z]} finish="gold" />
      </group>)}
      <Connector at={[0.081, -0.0335, 0.164]} width={0.018} pins={10} />
      <Connector at={[-0.143, -0.032, -0.078]} width={0.018} pins={6} />
      <Block size={[0.036, 0.0015, 0.018]} at={[-0.015, -0.041, 0.127]} finish="titanium" radius={0.001} />
      <MicroConnector at={[-0.015, -0.039, 0.127]} width={0.023} pins={12} />
      <BoardPrint text="H1 CORE" at={[-0.023, -0.0401, 0.135]} height={0.0018} finish="dark" />
    </Part>
  </>
}

function Battery() {
  return <Part id="thr2" at={[-0.105, -0.008, -0.128]} offset={[-0.13, 0.095, -0.12]}>
    <Block size={[0.166, 0.003, 0.086]} at={[0, -0.022, 0]} finish="titanium" radius={0.001} />
    {Array.from({ length: 8 }, (_, i) => <group key={i} position={[(i - 3.5) * 0.02, -0.009, 0]}>
      <Cylinder radius={0.0093} height={0.0652} rotation={[Math.PI / 2, 0, 0]} finish="dark" />
      {[-1, 1].map(s => <Cylinder key={s} radius={0.0078} height={0.0008} at={[0, 0, s * 0.033]} rotation={[Math.PI / 2, 0, 0]} finish="edge" segments={24} />)}
    </group>)}
    {[-1, 1].map(s => <group key={s}>
      <Block size={[0.164, 0.029, 0.004]} at={[0, -0.006, s * 0.038]} finish="black" radius={0.001} />
      <Block size={[0.012, 0.004, 0.08]} at={[s * 0.043, 0.004, 0]} finish="gold" radius={0.0005} />
      <Block size={[0.012, 0.022, 0.004]} at={[s * 0.043, -0.007, 0.04]} finish="gold" />
    </group>)}
    <Block size={[0.159, 0.0016, 0.013]} at={[0, 0.007, -0.027]} finish="pcb" />
    <Repeated items={Array.from({ length: 8 }, (_, i) => ({ at: [(i - 3.5) * 0.019, 0.009, -0.027] as Vec3 }))} size={[0.008, 0.002, 0.005]} finish="chip" />
    <Connector at={[0.055, 0.01, -0.027]} width={0.018} pins={6} />
    <Fasteners points={[-0.072, 0.072].flatMap(x => [-0.037, 0.037].map(z => [x, 0.0105, z] as Vec3))} />
  </Part>
}

function PowerElectronics() {
  return <Part id="eps" at={[0.112, -0.013, -0.014]} offset={[0.145, 0.04, -0.032]}>
    <Block size={[0.119, 0.003, 0.062]} at={[0, -0.014, 0]} finish="titanium" radius={0.001} />
    <Board width={0.11} depth={0.054} at={[0, -0.007, 0]} />
    {[-0.034, 0, 0.034].map(x => <group key={x}>
      <Block size={[0.019, 0.01, 0.021]} at={[x, 0.001, -0.005]} finish="black" radius={0.001} />
      <Ring outer={0.0055} inner={0.0025} height={0.005} at={[x, 0.0078, -0.005]} finish="copper" />
      <Cylinder radius={0.0033} height={0.009} at={[x + 0.012, 0.0005, 0.013]} finish="titanium" segments={16} />
    </group>)}
    <Connector at={[0, 0, -0.025]} width={0.057} pins={16} />
  </Part>
}

function ReactionWheel({ at, rotation }: { at: Vec3; rotation: Vec3 }) {
  return <group position={at} rotation={rotation}>
    <Block size={[0.041, 0.003, 0.041]} at={[0, -0.012, 0]} finish="titanium" radius={0.001} />
    <Cylinder radius={0.019} height={0.018} finish="dark" />
    <Cylinder radius={0.0168} height={0.002} at={[0, 0.0105, 0]} finish="edge" />
    <Ring outer={0.0152} inner={0.012} height={0.0014} at={[0, 0.012, 0]} finish="gold" />
    <Cylinder radius={0.0048} height={0.003} at={[0, 0.013, 0]} finish="black" segments={20} />
    <Fasteners points={[-1, 1].flatMap(x => [-1, 1].map(z => [x * 0.017, 0.0118, z * 0.017] as Vec3))} radius={0.0009} />
  </group>
}

function AttitudeControl() {
  return <Part id="dome" at={[0.103, -0.009, -0.126]} offset={[0.12, 0.13, -0.13]}>
    <Block size={[0.141, 0.003, 0.114]} at={[0, -0.025, 0]} finish="titanium" radius={0.001} />
    <ReactionWheel at={[-0.041, -0.01, -0.024]} rotation={ZERO} />
    <ReactionWheel at={[0.012, -0.001, -0.024]} rotation={[0, 0, Math.PI / 2]} />
    <ReactionWheel at={[0.035, -0.004, 0.025]} rotation={[Math.PI / 2, 0, 0]} />
    <Block size={[0.032, 0.012, 0.024]} at={[-0.041, -0.015, 0.027]} finish="dark" radius={0.002} />
    <Connector at={[-0.04, -0.005, 0.025]} width={0.018} pins={8} />
    {/* Sensor head projects beyond the rear wall and looks away from the bus. */}
    <group position={[-0.022, 0.017, -0.091]} rotation={[Math.PI / 2, 0, 0]}>
      <Block size={[0.034, 0.023, 0.034]} finish="dark" radius={0.002} />
      <Ring outer={0.015} inner={0.0105} height={0.019} at={[0, -0.021, 0]} finish="black" />
      <Cylinder radius={0.0103} height={0.0008} at={[0, -0.022, 0]} finish="glass" />
      <Ring outer={0.0155} inner={0.013} height={0.002} at={[0, -0.031, 0]} finish="edge" />
    </group>
    <Cylinder radius={0.003} height={0.098} at={[0.079, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} finish="copper" segments={16} />
    <Cylinder radius={0.003} height={0.098} at={[-0.005, -0.02, 0.065]} rotation={[0, 0, Math.PI / 2]} finish="copper" segments={16} />
  </Part>
}

function Radios() {
  return <>
    <Part id="ant0" at={[-0.006, -0.009, 0.152]} offset={[-0.02, 0.05, 0.16]}>
      <Block size={[0.034, 0.022, 0.062]} finish="titanium" radius={0.002} />
      <Block size={[0.029, 0.001, 0.048]} at={[0, 0.0118, 0]} finish="dark" />
      <Connector at={[0, 0.015, -0.022]} width={0.021} />
      <Block size={[0.032, 0.027, 0.004]} at={[0, 0.011, 0.054]} finish="dark" radius={0.001} />
      <Block size={[0.026, 0.021, 0.002]} at={[0, 0.011, 0.0575]} finish="ceramic" radius={0.0005} />
      <Block size={[0.02, 0.001, 0.0007]} at={[0, 0.011, 0.059]} finish="gold" />
      <Cable points={[[0.009, 0.012, 0.01], [0.016, 0.02, 0.037], [0, 0.011, 0.052]]} radius={0.0009} finish="black" />
      <Fasteners points={[[-0.012, 0.0125, -0.025], [0.012, 0.0125, 0.025]]} radius={0.001} />
    </Part>
    <Part id="ant1" at={[0.127, -0.011, 0.18]} offset={[0.16, -0.015, 0.135]}>
      <Block size={[0.068, 0.023, 0.025]} finish="titanium" radius={0.0015} />
      <Block size={[0.062, 0.001, 0.018]} at={[0, 0.0123, 0]} finish="dark" />
      <Block size={[0.057, 0.041, 0.004]} at={[0, 0.012, 0.026]} finish="edge" radius={0.002} />
      <Block size={[0.051, 0.035, 0.002]} at={[0, 0.012, 0.0292]} finish="ceramic" radius={0.002} />
      <Repeated items={[-1, 1].flatMap(x => [-1, 1].map(y => ({ at: [x * 0.012, 0.012 + y * 0.008, 0.0305] as Vec3 })))} size={[0.018, 0.011, 0.0003]} finish="gold" />
      <Connector at={[-0.015, 0.015, -0.009]} width={0.021} />
      <Cable points={[[0.019, 0.012, 0], [0.026, 0.019, 0.012], [0.018, 0.015, 0.025]]} radius={0.0009} finish="black" />
    </Part>
  </>
}

function Interfaces() {
  return <>
    <Part id="thr1" at={[-0.009, -0.018, 0.033]} offset={[-0.014, 0.075, 0.06]}>
      <Block size={[0.025, 0.004, 0.092]} finish="titanium" radius={0.0006} />
      <Block size={[0.021, 0.0016, 0.083]} at={[0, 0.003, 0]} finish="pcb" />
      {[-0.027, 0, 0.027].map(z => <Connector key={z} at={[0, 0.007, z]} width={0.016} pins={8} />)}
      <Cable points={[[0, 0.002, -0.035], [0.025, -0.017, -0.038], [0.044, -0.018, 0], [0.041, -0.012, 0.04]]} radius={0.0011} finish="gold" />
    </Part>
    <Part id="sep1" at={[0.003, -0.019, -0.125]} offset={[-0.01, 0.018, -0.16]}>
      <Block size={[0.024, 0.021, 0.06]} finish="dark" radius={0.0015} />
      <Block size={[0.021, 0.001, 0.056]} at={[0, 0.011, 0]} finish="titanium" />
      <Connector at={[0, 0.014, 0.016]} width={0.014} pins={6} />
      <Block size={[0.009, 0.003, 0.012]} at={[0, 0.013, -0.014]} finish="ceramic" radius={0.0004} />
      <Fasteners points={[[0, 0.012, -0.024], [0, 0.012, 0.025]]} radius={0.001} />
    </Part>
    <Part id="sep0" offset={[0, 0.015, -0.035]}>
      {[-1, 1].flatMap(side => [-0.147, 0.147].map(z => <group key={`${side}-${z}`} position={[side * 0.2, 0.042, z]}>
        <Block size={[0.016, 0.018 + (side > 0 ? ARRAY.starboardRise : 0), 0.026]} at={[0, side > 0 ? ARRAY.starboardRise / 2 : 0, 0]} finish="titanium" radius={0.001} />
        <Block size={[0.019, 0.004, 0.032]} at={[side * 0.001, -0.01, 0]} finish="edge" />
        <Block size={[0.005, 0.016, 0.019]} at={[side * 0.006, 0.009 + (side > 0 ? ARRAY.starboardRise : 0), 0]} finish="dark" />
        <Fasteners points={[[0, -0.0075, -0.012], [0, -0.0075, 0.012]]} radius={0.0011} />
      </group>))}
    </Part>
    <Part id="thermal" at={[0, 0.051, -0.094]} offset={[0.035, 0.275, -0.09]}>
      <Block size={[0.075, 0.002, 0.137]} finish="edge" radius={0.001} />
      <Repeated items={Array.from({ length: 8 }, (_, i) => ({ at: [0, 0.0014, (i - 3.5) * 0.016] as Vec3 }))} size={[0.069, 0.0006, 0.0145]} finish="ceramic" />
      <Block size={[0.016, 0.0012, 0.083]} at={[0.023, -0.004, 0.078]} rotation={[-0.1, 0, 0]} finish="copper" />
      <Fasteners points={[-0.034, 0.034].flatMap(x => [-0.064, 0.064].map(z => [x, 0.002, z] as Vec3))} radius={0.001} />
    </Part>
  </>
}

export type SatelliteProps = {
  exploded: boolean
  deployed: boolean
  selected: string | null
  onSelect: (id: string | null) => void
  rotating: boolean
  paused?: boolean
  active?: boolean
  reducedMotion?: boolean
  hovered?: string | null
  onHover?: HoverHandler
  modelRef?: MutableRefObject<THREE.Group | null>
  partsRef?: PartRegistry
  poseRef?: MutableRefObject<Pose>
  interactionRef?: MutableRefObject<boolean>
  cameraMovingRef?: MutableRefObject<boolean>
  resetVersion?: number
}

/** Named export retained for existing consumers of the original Hardware page. */
export function Satellite({ exploded, deployed, selected, onSelect, rotating, paused = false, active = true,
  reducedMotion = false, hovered = null, onHover, modelRef, partsRef, poseRef, interactionRef, cameraMovingRef, resetVersion = 0 }: SatelliteProps) {
  const group = useRef<THREE.Group | null>(null)
  const localPose = useRef<Pose>({ explode: exploded ? 1 : 0, deploy: deployed ? 1 : 0, yaw: 0 })
  const localParts = useRef(new Map<string, THREE.Group>())
  const localInteraction = useRef(false)
  const resetYaw = useRef(false)
  const materials = useMaterialBank()
  const invalidate = useThree(state => state.invalidate)
  const pose = poseRef ?? localPose, parts = partsRef ?? localParts, interacting = interactionRef ?? localInteraction
  const hover = useCallback<HoverHandler>((...args) => onHover?.(...args), [onHover])
  useEffect(() => { invalidate() }, [exploded, deployed, rotating, paused, active, reducedMotion, invalidate])
  useEffect(() => { resetYaw.current = true; invalidate() }, [resetVersion, invalidate])
  useFrame((_, rawDelta) => {
    if (!group.current || paused || !active) return
    const dt = Math.min(rawDelta, 0.05), value = pose.current
    const targetExplode = exploded ? 1 : 0, targetDeploy = deployed ? 1 : 0
    const damp = (from: number, to: number, speed: number) => reducedMotion || Math.abs(from - to) < 0.0005 ? to : THREE.MathUtils.damp(from, to, speed, dt)
    value.explode = damp(value.explode, targetExplode, 4.6)
    value.deploy = damp(value.deploy, targetDeploy, 3.8)
    if (resetYaw.current) {
      value.yaw = ((value.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI
      value.yaw = damp(value.yaw, 0, 6)
      if (value.yaw === 0) resetYaw.current = false
    } else if (rotating && !interacting.current && !cameraMovingRef?.current) value.yaw = (value.yaw + dt * 0.12) % TAU
    group.current.rotation.y = value.yaw
    if (value.explode !== targetExplode || value.deploy !== targetDeploy || resetYaw.current || (rotating && !interacting.current)) invalidate()
  }, -2)
  const context = useMemo<ModelContextValue>(() => ({ materials, selected, hovered, onSelect, onHover: hover, pose, parts, interacting }),
    [materials, selected, hovered, onSelect, hover, pose, parts, interacting])
  return <ModelContext.Provider value={context}>
    <group name="Horizon-1" ref={node => { group.current = node; if (modelRef) modelRef.current = node }}>
      <Structure /><ZenithDeck />
      <SolarWing side={-1} /><SolarWing side={1} />
      <OpticalPayload /><Avionics /><Battery /><PowerElectronics />
      <AttitudeControl /><Radios /><Interfaces /><CoreHardware />
    </group>
  </ModelContext.Provider>
}

type ControlsHandle = ElementRef<typeof OrbitControls>
type CameraCommand = { serial: number; mode: 'home' | 'fit' | 'focus' | 'top' | 'nadir'; part?: PartId }
type CameraJob = { command: CameraCommand; direction: THREE.Vector3 }

function CameraDirector({ controls, root, parts, pose, command, paused, active, reducedMotion, interacting, cancel, moving,
  exploded, deployed }: {
  controls: MutableRefObject<ControlsHandle | null>; root: MutableRefObject<THREE.Group | null>
  parts: PartRegistry; pose: MutableRefObject<Pose>; command: CameraCommand; paused: boolean; active: boolean
  reducedMotion: boolean; interacting: MutableRefObject<boolean>; cancel: MutableRefObject<boolean>
  moving: MutableRefObject<boolean>
  exploded: boolean; deployed: boolean
}) {
  const { camera, size, invalidate } = useThree()
  const job = useRef<CameraJob | null>(null)
  const firstFit = useRef(true)
  const scratch = useMemo(() => ({
    box: new THREE.Box3(), center: new THREE.Vector3(), position: new THREE.Vector3(),
    right: new THREE.Vector3(), up: new THREE.Vector3(), relative: new THREE.Vector3(),
    corners: Array.from({ length: 8 }, () => new THREE.Vector3()),
  }), [])
  useEffect(() => {
    const current = controls.current
    let direction = current ? camera.position.clone().sub(current.target).normalize() : HOME_DIRECTION.clone()
    if (command.mode === 'home') direction = HOME_DIRECTION.clone()
    if (command.mode === 'top') direction = new THREE.Vector3(0.01, 1, 0.065).normalize()
    if (command.mode === 'nadir') direction = new THREE.Vector3(0.01, -1, 0.065).normalize()
    job.current = { command, direction }
    moving.current = true
    cancel.current = false
    invalidate()
  }, [command, camera, controls, cancel, moving, invalidate])
  const previousSize = useRef({ width: size.width, height: size.height })
  useEffect(() => {
    if (size.width === previousSize.current.width && size.height === previousSize.current.height) return
    previousSize.current = size
    if (!interacting.current && controls.current) {
      job.current = { command: command.mode === 'focus' ? command : { serial: -1, mode: 'fit' }, direction: camera.position.clone().sub(controls.current.target).normalize() }
      moving.current = true
      cancel.current = false
      invalidate()
    }
  }, [size, camera, controls, interacting, cancel, moving, command, invalidate])
  useEffect(() => { invalidate() }, [paused, active, invalidate])
  useFrame((_, rawDelta) => {
    if (cancel.current || interacting.current) { job.current = null; moving.current = false; return }
    const task = job.current, orbit = controls.current
    if (!task || !orbit || !root.current || paused || !active || !(camera instanceof THREE.PerspectiveCamera)) return
    const object = task.command.mode === 'focus' && task.command.part ? parts.current.get(task.command.part) : root.current
    if (!object) { job.current = null; moving.current = false; return }
    root.current.updateWorldMatrix(true, true)
    scratch.box.setFromObject(object)
    if (scratch.box.isEmpty()) return
    scratch.box.getCenter(scratch.center)
    const { min, max } = scratch.box
    scratch.right.crossVectors(camera.up, task.direction).normalize()
    scratch.up.crossVectors(task.direction, scratch.right).normalize()
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))
    // Fit projected corners, including depth. Leave room for the minimal overlay UI.
    const focus = task.command.mode === 'focus'
    const marginX = focus ? 0.71 : 0.85, marginY = focus ? 0.69 : 0.73
    let distance = focus ? 0.14 : 0.52
    for (let i = 0; i < 8; i++) {
      const corner = scratch.corners[i].set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)
      scratch.relative.copy(corner).sub(scratch.center)
      const depth = scratch.relative.dot(task.direction)
      distance = Math.max(distance,
        depth + Math.abs(scratch.relative.dot(scratch.right)) / (tan * camera.aspect * marginX),
        depth + Math.abs(scratch.relative.dot(scratch.up)) / (tan * marginY))
    }
    scratch.position.copy(task.direction).multiplyScalar(distance).add(scratch.center)
    const alpha = firstFit.current || reducedMotion ? 1 : 1 - Math.exp(-5.8 * Math.min(rawDelta, 0.05))
    camera.position.lerp(scratch.position, alpha)
    orbit.target.lerp(scratch.center, alpha)
    orbit.update()
    firstFit.current = false
    const poseMoving = Math.abs(pose.current.explode - Number(exploded)) > 0.001 || Math.abs(pose.current.deploy - Number(deployed)) > 0.001
    if (!poseMoving && camera.position.distanceToSquared(scratch.position) < 0.000001 && orbit.target.distanceToSquared(scratch.center) < 0.000001) {
      camera.position.copy(scratch.position)
      orbit.target.copy(scratch.center)
      orbit.update()
      job.current = null
      moving.current = false
      invalidate()
    } else invalidate()
  })
  return null
}

function Studio() {
  return <>
    <ambientLight intensity={0.4} />
    <hemisphereLight args={['#f0f5ff', '#98a1a4', 0.78]} />
    <directionalLight position={[0.3, 1.8, 1.4]} intensity={2.85} color="#f2f6ff" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-1.7} shadow-camera-right={1.7}
      shadow-camera-top={1.7} shadow-camera-bottom={-1.7} shadow-camera-near={0.1}
      shadow-camera-far={5} shadow-normalBias={0.001} shadow-bias={-0.00008} />
    <directionalLight position={[-1.6, 0.45, -0.8]} intensity={1.65} color="#c4d5ea" />
    <directionalLight position={[0, -0.9, 0.7]} intensity={0.95} color="#d9e3e9" />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={2.8} color="#f8fbff" position={[0, 2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[3, 1, 1]} />
      <Lightformer form="rect" intensity={1.9} color="#d6e1f0" position={[-2, 0.4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[2, 2, 1]} />
      <Lightformer form="rect" intensity={1.3} color="#fff8ec" position={[1.2, 0.5, 1.4]} rotation={[0, -Math.PI / 3, 0]} scale={[0.5, 2, 1]} />
    </Environment>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.335, 0]} receiveShadow raycast={() => null}>
      <planeGeometry args={[200, 200]} />
      <shadowMaterial transparent opacity={0.17} depthWrite={false} />
    </mesh>
  </>
}

function WebGLHealth({ onLost, onReady }: { onLost: () => void; onReady: () => void }) {
  const { gl, invalidate } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => { event.preventDefault(); onLost() }
    canvas.addEventListener('webglcontextlost', lost)
    onReady()
    invalidate()
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [gl, invalidate, onLost, onReady])
  return null
}

class ViewportBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function ViewportFallback({ onShown, onRetry }: { onShown: () => void; onRetry: () => void }) {
  useEffect(onShown, [onShown])
  return <div className="h1-error" role="status"><span>The 3D viewport is unavailable.</span><button type="button" onClick={onRetry}>Reload viewport</button></div>
}

type IconName = 'explode' | 'arrays' | 'orbit' | 'pause' | 'play' | 'view' | 'reset' | 'parts' | 'close' | 'focus' | 'chevron'
function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    explode: <><path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" /><path d="m4 12 8 4.5 8-4.5M4 16.5l8 4.5 8-4.5" /></>,
    arrays: <><rect x="9" y="6" width="6" height="12" rx="1" /><path d="M9 9H2v6h7m6-6h7v6h-7M5.5 9v6m13-6v6M9 12H2m13 0h7" /></>,
    orbit: <><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-30 12 12)" /><circle cx="12" cy="12" r="2.5" /><path d="m17 2 2 2-2 2" /></>,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="3" /></>,
    play: <path d="m8 4 11 8-11 8V4Z" />,
    view: <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /><circle cx="12" cy="12" r="3.5" /></>,
    reset: <><path d="M3 10a9 9 0 1 1 1 7M3 4v6h6" /></>,
    parts: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9m-4-16.2 8 4.5" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    focus: <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M12 8v8m-4-4h8" /></>,
    chevron: <path d="m9 5 7 7-7 7" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function ControlButton({ icon, label, title, pressed, onClick, className = '' }: {
  icon: IconName; label: string; title: string; pressed?: boolean; onClick: () => void; className?: string
}) {
  return <button type="button" className={`h1-control ${className}`} aria-label={title} title={title} aria-pressed={pressed} onClick={onClick}>
    <Icon name={icon} /><span>{label}</span>
  </button>
}

function useMotionPreference() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    change()
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return reduced
}

const CSS = `
.h1-playground{--h1-ink:#24333f;--h1-muted:#60717d;--h1-line:rgba(67,96,116,.17);--h1-accent:#256b73;position:relative;isolation:isolate;width:100%;height:calc(100svh - var(--ikirere-header-height,64px));min-height:580px;overflow:hidden;background:#f3f6f8;color:var(--h1-ink);font-family:inherit;-webkit-font-smoothing:antialiased;color-scheme:light}
.h1-playground *{box-sizing:border-box}
.h1-playground button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.h1-playground button:focus-visible,.h1-playground a:focus-visible{outline:2px solid var(--h1-accent);outline-offset:4px}
.h1-playground button:disabled{cursor:default;opacity:.4}
.h1-playground button{touch-action:manipulation}
.h1-stage{position:absolute;inset:0;background:radial-gradient(ellipse at 49% 44%,#ffffff 0%,#f7f9fa 45%,#e9eef2 100%)}
.h1-stage:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.32),transparent 23%,transparent 76%,rgba(226,233,239,.32))}
.h1-canvas{position:absolute;inset:0;right:0;bottom:0;transition:right .3s ease,bottom .3s ease;touch-action:none}
.h1-canvas canvas{display:block;outline:none}
.h1-playground[data-inspecting=true] .h1-canvas{right:316px}
.h1-title{position:absolute;top:30px;left:36px;pointer-events:none;z-index:2}
.h1-title h1{color:var(--h1-ink);font-size:clamp(28px,3vw,40px);line-height:1.05;font-weight:500;letter-spacing:-.05em;margin:0 0 11px}
.h1-designation{display:flex;gap:12px;align-items:center;font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:#637580}
.h1-concept{padding:3px 6px;border:1px solid rgba(77,114,127,.25);border-radius:3px;font-size:8px;letter-spacing:.1em;color:#49656d}
.h1-top-actions{position:absolute;right:30px;top:31px;display:flex;gap:7px;align-items:center;z-index:6}
.h1-pill{height:36px;display:flex;align-items:center;gap:9px;padding:0 12px;border:1px solid var(--h1-line);border-radius:6px;background:rgba(255,255,255,.88);font-size:11px!important;letter-spacing:.01em;transition:background .18s,border-color .18s}
.h1-pill:hover,.h1-pill[aria-expanded=true]{background:#eaf0f2;border-color:rgba(80,124,137,.35)}
.h1-count{font-size:9px;color:#667985;border-left:1px solid var(--h1-line);padding-left:8px;font-variant-numeric:tabular-nums}
.h1-axis{position:absolute;left:36px;bottom:107px;display:flex;align-items:center;gap:9px;z-index:2;pointer-events:none;color:#657884;font-size:9px;letter-spacing:.1em;text-transform:uppercase}
.h1-axis i{width:5px;height:5px;border-radius:50%;background:#477f83;box-shadow:0 0 12px #477f831c}
.h1-presets{position:absolute;left:36px;top:124px;z-index:3;display:flex;align-items:center;gap:3px}
.h1-presets button{border:0;background:transparent;color:#586d7b;font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:7px 8px;border-radius:4px;transition:color .18s,background .18s}
.h1-presets button:hover{color:#213c4b;background:#233e4e07}
.h1-presets span{width:1px;height:9px;background:var(--h1-line);margin:0 3px}
.h1-toolbar-wrap{position:absolute;bottom:28px;left:20px;right:20px;display:flex;flex-direction:column;align-items:center;gap:12px;z-index:5;pointer-events:none}
.h1-toolbar{display:flex;align-items:center;gap:4px;border:1px solid rgba(88,117,137,.2);border-top-color:rgba(255,255,255,.95);border-radius:12px;padding:7px;background:rgba(255,255,255,.93);box-shadow:0 14px 45px #18334a12,0 1px 0 #ffffff inset;backdrop-filter:blur(20px);pointer-events:auto}
.h1-control{display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;min-width:44px;padding:0 13px;border:1px solid transparent;border-radius:7px;background:transparent;color:#485f6e!important;font-size:11px!important;font-weight:500!important;white-space:nowrap;transition:background .16s,color .16s,border-color .16s}
.h1-control:hover{background:#203f5308;color:#182e3b!important}
.h1-control[aria-pressed=true]{background:#e6f0f0;color:#245e66!important;border-color:#9fbfc46b}
.h1-control.h1-stop[aria-pressed=true]{color:#856123!important;border-color:#b9995759;background:#f7f0e4}
.h1-control.h1-icon-only{padding:0 11px}
.h1-control.h1-icon-only span{display:none}
.h1-divider{width:1px;height:25px;background:var(--h1-line);margin:0 4px;flex-shrink:0}
.h1-instruction{font-size:10px;letter-spacing:.03em;color:#617786;margin:0;display:flex;gap:9px;align-items:center}
.h1-instruction b{font-weight:400;color:#9cabb4}
.h1-tooltip{position:absolute;top:0;left:0;z-index:9;pointer-events:none;opacity:0;padding:9px 12px;border:1px solid #6f91974a;border-radius:6px;background:#fffffff5;box-shadow:0 8px 24px #18334a12;color:#243d49;font-size:11px;white-space:nowrap;will-change:transform}
.h1-tooltip[data-visible=true]{opacity:1}
.h1-tooltip small{display:block;margin-bottom:4px;color:#5d7783;font-size:8px;letter-spacing:.13em;text-transform:uppercase}
.h1-inspector{max-height:calc(100% - 195px);overflow:auto;scrollbar-width:thin;scrollbar-color:#bbcbd1 transparent;position:absolute;z-index:4;right:30px;top:88px;width:270px;padding:19px;border:1px solid var(--h1-line);border-radius:10px;background:rgba(255,255,255,.95);box-shadow:0 16px 50px #18334a12;backdrop-filter:blur(20px);animation:h1-enter .23s ease both}
.h1-inspector-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.h1-eyebrow{font-size:9px;text-transform:uppercase;letter-spacing:.13em;color:#3e707b}
.h1-close{display:grid;place-items:center;width:28px;height:28px;flex-shrink:0;border:0;border-radius:5px;background:transparent;color:#5c7180!important}
.h1-close:hover{background:#29435309;color:#223e4b!important}
.h1-inspector h2{color:var(--h1-ink);font-size:19px;line-height:1.25;font-weight:500;letter-spacing:-.035em;margin:0 0 12px}
.h1-inspector p{font-size:12px;line-height:1.65;color:#586b77;margin:0 0 20px}
.h1-inspector dl{margin:0;border-top:1px solid var(--h1-line);padding-top:14px;display:grid;gap:13px}
.h1-inspector dt{font-size:8px;text-transform:uppercase;letter-spacing:.12em;color:#667c88;margin-bottom:5px}
.h1-inspector dd{font-size:11px;line-height:1.5;color:#354e5d;margin:0}
.h1-focus{margin-top:20px;display:flex;justify-content:center;align-items:center;gap:9px;width:100%;min-height:37px;border:1px solid #65858d4d;border-radius:5px;background:#edf3f3;color:#2a606a!important;font-size:10px!important}
.h1-focus:hover{background:#e1edee}
.h1-catalog{position:absolute;top:78px;right:30px;width:290px;max-height:calc(100% - 192px);overflow:auto;z-index:7;padding:8px;background:#fffffff5;border:1px solid #6e89943b;border-radius:9px;box-shadow:0 16px 50px #18334a1c;backdrop-filter:blur(20px);scrollbar-width:thin;scrollbar-color:#b6c4cb transparent;animation:h1-enter .17s ease both}
.h1-catalog-heading{display:flex;justify-content:space-between;align-items:center;padding:6px 6px 9px 9px;font-size:9px;text-transform:uppercase;letter-spacing:.12em;color:#526c7a}
.h1-part-option{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 10px;border:1px solid transparent;border-radius:5px;background:transparent;text-align:left;font-size:11px!important;color:#3c5564!important}
.h1-part-option:hover,.h1-part-option[aria-pressed=true]{background:#edf4f4;border-color:#729aa338;color:#245f69!important}
.h1-part-option span small{display:block;color:#6a7e8a;font-size:8px;letter-spacing:.05em;margin-top:4px}
.h1-part-option svg{color:#6b8592;flex-shrink:0}
.h1-error,.h1-loading{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:15px;color:#4c6472;font-size:12px;z-index:3;text-align:center;padding:32px;background:radial-gradient(ellipse at center,#ffffff,#f3f6f8 70%)}
.h1-loading{background:transparent;pointer-events:none;color:#586f7d;font-size:10px;letter-spacing:.1em;text-transform:uppercase}
.h1-loading:before{content:'';width:25px;height:25px;border:1px solid #82a2aa40;border-top-color:#4b7c87;border-radius:50%;animation:h1-spin 1s linear infinite}
.h1-error button{border:1px solid var(--h1-line);border-radius:5px;background:#eaf0f3;padding:10px 15px;font-size:11px}
.h1-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@keyframes h1-enter{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@keyframes h1-spin{to{transform:rotate(360deg)}}
@media(min-width:1600px){.h1-title{left:48px;top:40px}.h1-top-actions{right:42px;top:41px}.h1-inspector{right:42px;top:100px}.h1-presets{left:48px;top:142px}.h1-axis{left:48px}.h1-catalog{right:42px;top:88px}}
@media(max-width:1000px){.h1-playground[data-inspecting=true] .h1-canvas{right:272px}.h1-inspector{right:18px;width:245px;padding:17px}.h1-title{left:24px}.h1-top-actions{right:18px}.h1-presets{left:24px}.h1-axis{left:24px}.h1-catalog{right:18px}.h1-control{padding:0 10px;gap:7px}}
@media(max-width:700px){.h1-playground{height:calc(100svh - var(--ikirere-header-height,64px));min-height:620px}.h1-title{top:24px;left:20px}.h1-title h1{color:var(--h1-ink);font-size:29px;margin-bottom:9px}.h1-designation{font-size:8px;gap:8px}.h1-concept{font-size:7px}.h1-top-actions{top:26px;right:16px}.h1-pill{width:38px;height:36px;padding:0;justify-content:center}.h1-pill>span{display:none}.h1-presets{top:105px;left:17px}.h1-axis{left:22px;bottom:104px;font-size:8px}.h1-toolbar-wrap{bottom:18px;left:10px;right:10px;gap:10px}.h1-toolbar{padding:5px;gap:2px;border-radius:10px;max-width:100%;width:auto}.h1-control{flex-direction:column;gap:5px;min-width:46px;min-height:48px;padding:6px 8px;font-size:8px!important;border-radius:6px}.h1-control svg{width:17px;height:17px}.h1-control.h1-icon-only{padding:6px 8px}.h1-control.h1-icon-only span{display:block}.h1-divider{height:30px;margin:0 1px}.h1-instruction{font-size:8px;gap:7px}.h1-playground[data-inspecting=true] .h1-canvas{right:0;bottom:205px}.h1-inspector{top:auto;right:16px;left:16px;bottom:109px;width:auto;padding:14px 16px;border-radius:8px;max-height:195px;overflow:auto}.h1-inspector-head{margin-bottom:7px}.h1-inspector h2{color:var(--h1-ink);font-size:17px;margin-bottom:7px;padding-right:32px}.h1-inspector .h1-close{position:absolute;right:11px;top:11px}.h1-inspector p{font-size:11px;line-height:1.5;margin:0 0 10px;max-width:92%}.h1-inspector dl{grid-template-columns:1fr 1fr;gap:12px;padding-top:10px}.h1-inspector dt{font-size:7px}.h1-inspector dd{font-size:9px}.h1-focus{position:absolute;right:16px;top:44px;width:29px;height:29px;min-height:29px;margin:0}.h1-focus span{display:none}.h1-playground[data-inspecting=true] .h1-axis{display:none}.h1-catalog{top:74px;right:16px;width:min(290px,calc(100% - 32px));max-height:calc(100% - 180px)}}
@media(max-width:380px){.h1-control{min-width:40px;padding:6px 6px}.h1-control.h1-icon-only{padding:6px}.h1-divider{margin:0}.h1-toolbar{gap:0}.h1-designation{letter-spacing:.08em}}
@media(max-height:640px) and (min-width:701px){.h1-playground{min-height:490px}.h1-inspector{max-height:calc(100% - 190px);overflow:auto}.h1-title{top:21px}.h1-title h1{color:var(--h1-ink);font-size:30px}.h1-presets{top:105px}.h1-top-actions{top:23px}.h1-toolbar-wrap{bottom:17px}}
@media(prefers-reduced-motion:reduce){.h1-playground *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

.h1-parent{display:flex;align-items:center;gap:5px;padding:0;border:0;background:transparent;color:#4b7681!important;font-size:10px!important}
.h1-parent svg{transform:rotate(180deg)}
.h1-parent:hover{color:#204e5a!important}
.h1-subparts{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 17px}
.h1-subparts button{padding:6px 8px;border:1px solid #ccd9de;border-radius:4px;background:#f6f9fa;color:#526d7b!important;font-size:9px!important;line-height:1.2}
.h1-subparts button:hover,.h1-subparts button[aria-pressed=true]{background:#e6f0f0;border-color:#9bbbc2;color:#245e66!important}
@media(max-width:700px){.h1-subparts{gap:4px;margin-bottom:11px}.h1-subparts button{padding:5px 7px;font-size:8px!important}}
`

export default function Hardware() {
  usePageSEO({ title: 'Horizon-1 Spacecraft Platform', description: "Horizon-1 is Ikirere's spacecraft platform for validating mission software, autonomous operations and integrated spacecraft systems in flight.", path: '/hardware' })
  const [exploded, setExploded] = useState(false)
  const [deployed, setDeployed] = useState(true)
  const [rotating, setRotating] = useState(false)
  const [paused, setPaused] = useState(false)
  const [selected, setSelected] = useState<PartId | null>(null)
  const [hovered, setHovered] = useState<PartId | null>(null)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [active, setActive] = useState(true)
  const [ready, setReady] = useState(false)
  const [contextLost, setContextLost] = useState(false)
  const [generation, setGeneration] = useState(0)
  const [resetVersion, setResetVersion] = useState(0)
  const [command, setCommand] = useState<CameraCommand>({ serial: 0, mode: 'home' })
  const reducedMotion = useMotionPreference()
  const container = useRef<HTMLElement>(null)
  const tooltip = useRef<HTMLDivElement>(null)
  const catalog = useRef<HTMLDivElement>(null)
  const catalogButton = useRef<HTMLButtonElement>(null)
  const inspectorClose = useRef<HTMLButtonElement>(null)
  const model = useRef<THREE.Group | null>(null)
  const parts = useRef(new Map<string, THREE.Group>())
  const pose = useRef<Pose>({ explode: 0, deploy: 1, yaw: 0 })
  const controls = useRef<ControlsHandle | null>(null)
  const interacting = useRef(false)
  const cancelCamera = useRef(false)
  const cameraMoving = useRef(false)
  const hoveredRef = useRef<PartId | null>(null)
  const tooltipPoint = useRef({ x: 0, y: 0 })
  const keyboardSelection = useRef(false)
  const invalidateScene = useRef<() => void>(() => undefined)
  const status = paused ? 'Motion paused' : exploded ? 'Exploded assembly' : 'Assembled'

  const requestCamera = useCallback((mode: CameraCommand['mode'], part?: PartId) => {
    setCommand(current => ({ serial: current.serial + 1, mode, part }))
  }, [])

  const clearHover = useCallback(() => {
    hoveredRef.current = null
    setHovered(null)
    if (tooltip.current) tooltip.current.dataset.visible = 'false'
  }, [])

  const moveTooltip = useCallback(() => {
    if (!tooltip.current || !container.current) return
    const rect = container.current.getBoundingClientRect()
    const width = tooltip.current.offsetWidth || 210
    const x = Math.max(10, Math.min(tooltipPoint.current.x - rect.left + 15, rect.width - width - 12))
    const y = Math.max(12, Math.min(tooltipPoint.current.y - rect.top - 65, rect.height - 75))
    tooltip.current.style.transform = `translate3d(${x}px,${y}px,0)`
  }, [])

  const hoverPart = useCallback<HoverHandler>((id, x, y) => {
    if (!id || interacting.current) { clearHover(); return }
    if (x !== undefined && y !== undefined) tooltipPoint.current = { x, y }
    if (hoveredRef.current !== id) { hoveredRef.current = id; setHovered(id) }
    if (tooltip.current) tooltip.current.dataset.visible = 'true'
    moveTooltip()
  }, [clearHover, moveTooltip])
  useLayoutEffect(moveTooltip, [hovered, moveTooltip])

  const selectPart = useCallback((id: string | null) => {
    const next = id && Object.prototype.hasOwnProperty.call(PARTS, id) ? id as PartId : null
    setSelected(next)
    setCatalogOpen(false)
    clearHover()
    if (next) {
      setRotating(false)
      setPaused(false)
      if (PARTS[next].internal) setExploded(true)
      requestCamera('focus', next)
    }
  }, [clearHover, requestCamera])

  const closeInspector = useCallback((restoreFocus = false) => {
    setSelected(null)
    if (restoreFocus) catalogButton.current?.focus()
  }, [])

  useEffect(() => {
    if (selected && !catalogOpen && keyboardSelection.current) { inspectorClose.current?.focus(); keyboardSelection.current = false }
  }, [selected, catalogOpen])

  useEffect(() => {
    const element = container.current
    let inView = true
    const update = () => setActive(inView && document.visibilityState !== 'hidden')
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    }, { threshold: 0.03 }) : null
    if (element) observer?.observe(element)
    document.addEventListener('visibilitychange', update)
    update()
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])

  useEffect(() => {
    if (!catalogOpen) return
    const close = (e: PointerEvent) => {
      if (!catalog.current?.contains(e.target as Node) && !catalogButton.current?.contains(e.target as Node)) setCatalogOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [catalogOpen])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      // Leave global shortcuts alone when focus is elsewhere on the host page.
      if (e.key !== 'Escape' || !container.current?.contains(document.activeElement)) return
      if (catalogOpen) { setCatalogOpen(false); catalogButton.current?.focus() }
      else if (selected) closeInspector(true)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [catalogOpen, selected, closeInspector])

  useEffect(() => {
    if (catalogOpen) catalog.current?.querySelector<HTMLButtonElement>('[data-part-option]')?.focus()
  }, [catalogOpen])

  const resetView = useCallback(() => {
    clearHover()
    setRotating(false)
    setPaused(false)
    setResetVersion(value => value + 1)
    requestCamera('home')
  }, [clearHover, requestCamera])

  const resetAll = useCallback(() => {
    setExploded(false)
    setDeployed(true)
    setSelected(null)
    setCatalogOpen(false)
    interacting.current = false
    resetView()
  }, [resetView])

  const toggleExplode = useCallback(() => {
    setPaused(false)
    setRotating(false)
    setExploded(value => !value)
    requestCamera('fit')
    clearHover()
  }, [requestCamera, clearHover])

  const toggleArrays = useCallback(() => {
    setPaused(false)
    setRotating(false)
    setDeployed(value => !value)
    requestCamera('fit')
    clearHover()
  }, [requestCamera, clearHover])

  const focusPart = useCallback(() => {
    if (!selected) return
    setPaused(false)
    setRotating(false)
    if (PARTS[selected].internal) setExploded(true)
    requestCamera('focus', selected)
  }, [selected, requestCamera])

  const onReady = useCallback(() => setReady(true), [])
  const onLost = useCallback(() => { setContextLost(true); setReady(false) }, [])
  const retry = useCallback(() => {
    setContextLost(false)
    setReady(false)
    setGeneration(value => value + 1)
    parts.current.clear()
    resetAll()
  }, [resetAll])
  const fallback = <ViewportFallback onShown={onReady} onRetry={retry} />

  return <section ref={container} className="h1-playground" aria-label="Horizon-1 spacecraft playground"
    data-inspecting={Boolean(selected)}>
    <style>{CSS}</style>
    <div className="h1-stage" aria-hidden="true" />
    <div className="h1-title">
      <h1>Horizon-1</h1>
      <div className="h1-designation"><span>12U XL Flat-Sat</span><span className="h1-concept">Concept</span></div>
    </div>

    <div className="h1-top-actions">
      <button ref={catalogButton} type="button" className="h1-pill" aria-expanded={catalogOpen} aria-controls="h1-component-list"
        aria-label="Browse spacecraft components" onClick={() => { setCatalogOpen(value => !value); clearHover() }}>
        <Icon name="parts" size={16} /><span>Components</span><span className="h1-count">{ASSEMBLY_IDS.length.toString().padStart(2, '0')}</span>
      </button>
    </div>

    <div className="h1-presets" role="group" aria-label="Camera views">
      <button type="button" onClick={resetView} title="Isometric view">ISO</button><span aria-hidden="true" />
      <button type="button" onClick={() => { setPaused(false); setRotating(false); requestCamera('top') }} title="View zenith deck">Zenith</button>
      <button type="button" onClick={() => { setPaused(false); setRotating(false); requestCamera('nadir') }} title="View payload-facing side">Nadir</button>
    </div>

    <div className="h1-canvas" style={{ cursor: hovered ? 'pointer' : 'grab' }} onPointerLeave={clearHover}>
      <ViewportBoundary key={generation} fallback={fallback}>
        {contextLost ? fallback : <Canvas shadows frameloop="demand" dpr={[1, 1.75]} fallback={fallback}
          camera={{ position: [1.03, 0.81, 1.19], fov: 36, near: 0.005, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
          onCreated={({ gl, invalidate }) => {
            invalidateScene.current = invalidate
            gl.setClearColor('#f5f7f9', 0)
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.shadowMap.type = THREE.PCFSoftShadowMap
            gl.domElement.setAttribute('aria-label', 'Interactive Horizon-1 spacecraft. Drag to orbit, scroll to zoom, or use Components to inspect a part.')
            gl.domElement.setAttribute('tabindex', '0')
            gl.domElement.setAttribute('role', 'img')
          }}
          onPointerMissed={e => { if (e.button === 0) { selectPart(null); clearHover() } }}>
          <Suspense fallback={null}>
            <Studio />
            <Satellite exploded={exploded} deployed={deployed} selected={selected} onSelect={selectPart}
              rotating={rotating} paused={paused} active={active} reducedMotion={reducedMotion}
              hovered={hovered} onHover={hoverPart} modelRef={model} partsRef={parts} poseRef={pose}
              interactionRef={interacting} cameraMovingRef={cameraMoving} resetVersion={resetVersion} />
            <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.09} enablePan={false}
              minDistance={0.1} maxDistance={20} minPolarAngle={0.035} maxPolarAngle={Math.PI - 0.035}
              rotateSpeed={0.62} zoomSpeed={0.75} enableZoom
              onStart={() => { interacting.current = true; cancelCamera.current = true; cameraMoving.current = false; clearHover() }}
              onEnd={() => { interacting.current = false; invalidateScene.current() }} />
            <CameraDirector controls={controls} root={model} parts={parts} pose={pose} command={command}
              paused={paused} active={active} reducedMotion={reducedMotion} interacting={interacting} cancel={cancelCamera} moving={cameraMoving}
              exploded={exploded} deployed={deployed} />
            <WebGLHealth onLost={onLost} onReady={onReady} />
          </Suspense>
        </Canvas>}
      </ViewportBoundary>
      {!ready && !contextLost && <div className="h1-loading" role="status">Preparing spacecraft</div>}
    </div>

    <div className="h1-axis" aria-hidden="true"><i /><span>{status}</span></div>

    {catalogOpen && <div ref={catalog} id="h1-component-list" className="h1-catalog" role="region" aria-label="Spacecraft components">
      <div className="h1-catalog-heading"><span>Assembly index</span><button type="button" className="h1-close" aria-label="Close component list" onClick={() => { setCatalogOpen(false); catalogButton.current?.focus() }}><Icon name="close" size={14} /></button></div>
      {ASSEMBLY_IDS.map(id => <button key={id} type="button" data-part-option className="h1-part-option" aria-pressed={selected === id || Boolean(selected && PARTS[selected].parent === id)}
        onClick={e => { keyboardSelection.current = e.detail === 0; selectPart(id) }}>
        <span>{PARTS[id].name}<small>{PARTS[id].category}</small></span><Icon name="chevron" size={13} />
      </button>)}
    </div>}

    {selected && <aside className="h1-inspector" aria-labelledby="h1-part-title" key={selected}>
      <div className="h1-inspector-head">
        {PARTS[selected].parent ? <button type="button" className="h1-parent" onClick={e => { keyboardSelection.current = e.detail === 0; selectPart(PARTS[selected].parent!) }}>
          <Icon name="chevron" size={11} />Flight computer
        </button> : <span className="h1-eyebrow">{PARTS[selected].category}</span>}
        <button ref={inspectorClose} type="button" className="h1-close" aria-label="Close component inspector" onClick={() => closeInspector(true)}><Icon name="close" size={16} /></button>
      </div>
      <h2 id="h1-part-title">{PARTS[selected].name}</h2>
      <p>{PARTS[selected].role}</p>
      {(selected === 'patch' || PARTS[selected].parent === 'patch') && <div className="h1-subparts" role="group" aria-label="Flight computer subcomponents">
        {OBC_PARTS.map(id => <button key={id} type="button" aria-pressed={id === selected} title={PARTS[id].name}
          onClick={e => { keyboardSelection.current = e.detail === 0; selectPart(id) }}>{PARTS[id].shortName}</button>)}
      </div>}
      <dl><div><dt>Function</dt><dd>{PARTS[selected].function}</dd></div><div><dt>Interface</dt><dd>{PARTS[selected].interface}</dd></div></dl>
      <button type="button" className="h1-focus" onClick={focusPart} aria-label={`Focus on ${PARTS[selected].name}`} title="Focus component"><Icon name="focus" size={14} /><span>Focus component</span></button>
    </aside>}

    <div className="h1-toolbar-wrap">
      <div className="h1-toolbar" role="group" aria-label="Spacecraft controls">
        <ControlButton icon="explode" label={exploded ? 'Assemble' : 'Explode'} title={exploded ? 'Assemble spacecraft' : 'Explode spacecraft'} pressed={exploded} onClick={toggleExplode} />
        <ControlButton icon="arrays" label={deployed ? 'Stow' : 'Deploy'} title={deployed ? 'Stow solar arrays' : 'Deploy solar arrays'} pressed={!deployed} onClick={toggleArrays} />
        <span className="h1-divider" aria-hidden="true" />
        <ControlButton icon="orbit" label="Orbit" title={rotating ? 'Turn off automatic rotation' : 'Turn on automatic rotation'} pressed={rotating} onClick={() => { setRotating(value => !value); setPaused(false); if (!rotating) requestCamera('fit'); clearHover() }} />
        <ControlButton icon={paused ? 'play' : 'pause'} label={paused ? 'Resume' : 'Stop'} title={paused ? 'Resume automatic motion' : 'Stop all automatic motion'} pressed={paused} onClick={() => { setPaused(value => !value); clearHover() }} className="h1-stop" />
        <span className="h1-divider" aria-hidden="true" />
        <ControlButton icon="view" label="View" title="Reset camera view" onClick={resetView} className="h1-icon-only" />
        <ControlButton icon="reset" label="Reset" title="Reset spacecraft and view" onClick={resetAll} className="h1-icon-only" />
      </div>
      <p className="h1-instruction"><span>Drag to orbit</span><b aria-hidden="true">·</b><span>Scroll to zoom</span><b aria-hidden="true">·</b><span>Select to inspect</span></p>
    </div>

    <div ref={tooltip} className="h1-tooltip" data-visible="false" aria-hidden="true">
      {hovered && <><small>{PARTS[hovered].category}</small>{PARTS[hovered].name}</>}
    </div>
    <span className="h1-sr-only" role="status" aria-live="polite">{selected ? `${PARTS[selected].name} selected. ${PARTS[selected].role}` : `${status}. Solar arrays ${deployed ? 'deploying or deployed' : 'stowing or stowed'}.`}</span>
  </section>
}
