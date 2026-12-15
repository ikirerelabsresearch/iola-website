import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { Satellite } from '../pages/Hardware'

class Boundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  render() { return this.state.error ? null : this.props.children }
}

function Scene({ exploded, dark }: { exploded: boolean; dark: boolean }) {
  return (
    <>
      <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.08}
        minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI * 0.75} />
      <hemisphereLight args={['#dfe8ff', '#1a1f2e', dark ? 1.1 : 0.4]} />
      <ambientLight intensity={dark ? 0.7 : 0.6} color={dark ? '#c9d6ff' : '#ffffff'} />
      <directionalLight position={[-1.4, 1.9, 1.2]} intensity={dark ? 3.2 : 2.4} color="#fff4e6" castShadow={!dark}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-1} shadow-camera-right={1} shadow-camera-top={1} shadow-camera-bottom={-1} />
      <directionalLight position={[1.6, 0.4, -1]} intensity={dark ? 1.6 : 0.7} color={dark ? '#4f8cff' : '#eef2ff'} />
      <directionalLight position={[0.4, -1.2, 1.6]} intensity={dark ? 0.9 : 0.6} color={dark ? '#f2b51d' : '#f0f4ff'} />
      <Satellite exploded={exploded} deployed rotating selected={null} onSelect={() => {}} />
      {!dark && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.24, 0]} receiveShadow>
          <planeGeometry args={[5, 5]} />
          <shadowMaterial transparent opacity={0.16} />
        </mesh>
      )}
    </>
  )
}

/**
 * Interactive Horizon-1. Drag to orbit, double-click / double-tap to explode.
 * Mounts WebGL only when scrolled into view.
 */
export default function Horizon3D({ dark = false, className = '', label = true, zoom = 1 }: {
  dark?: boolean; className?: string; label?: boolean; zoom?: number
}) {
  const box = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [exploded, setExploded] = useState(false)
  const lastTap = useRef(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting) setMounted(true)
    }, { rootMargin: '200px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const onTouchEnd = () => {
    const now = Date.now()
    if (now - lastTap.current < 320) { setExploded(x => !x); lastTap.current = 0 } else lastTap.current = now
  }

  const d = 2.15 / zoom
  return (
    <div ref={box} className={`relative w-full h-full select-none ${className}`}
      style={{ cursor: 'grab', background: dark ? 'transparent' : 'radial-gradient(120% 90% at 50% 40%, #ffffff 0%, #eef1f5 60%, #e3e7ee 100%)', touchAction: 'pan-y' }}
      onDoubleClick={() => setExploded(x => !x)} onTouchEnd={onTouchEnd}>
      {mounted && (
        <Boundary>
          <Canvas shadows={!dark} dpr={[1, 2]} frameloop={visible ? 'always' : 'never'}
            camera={{ position: [0.92 * d, 0.7 * d, 1.06 * d], fov: 40, near: 0.01, far: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: dark ? 1.6 : 1.08, outputColorSpace: THREE.SRGBColorSpace }}
            style={{ background: 'transparent' }}>
            <Scene exploded={exploded} dark={dark} />
          </Canvas>
        </Boundary>
      )}
      {label && (
        <div className={`pointer-events-none absolute left-4 right-4 bottom-3 flex items-center justify-between mono text-[10.5px] ${dark ? 'text-white/60' : 'text-ink/50'}`}>
          <span className="flex items-center gap-2"><span className="live-dot" />Horizon-1 · concept</span>
          <span>{exploded ? 'Double-tap to reassemble' : 'Drag · double-tap to explode'}</span>
        </div>
      )}
      <button type="button" onClick={() => setExploded(x => !x)}
        className={`absolute top-3 right-3 mono text-[10.5px] px-3 py-2 rounded-full backdrop-blur transition-colors ${dark ? 'bg-white/10 text-white/80 hover:bg-white/20' : 'bg-white/70 text-ink/70 hover:bg-white'}`}>
        {exploded ? 'Assemble' : 'Explode'}
      </button>
    </div>
  )
}
