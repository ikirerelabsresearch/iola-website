import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * Animated orbital scenes. Illustrative, not live data.
 *  - traffic: thousands of objects in LEO/MEO/GEO shells, with conjunction screening between tracked pairs
 *  - fleet:   a coordinated multipurpose constellation with coverage footprints, crosslinks and a Kigali ground station
 */
type Mode = 'traffic' | 'fleet'

const KIGALI = { lat: -1.9441, lon: 30.0619 }

function latLon(lat: number, lon: number, r = 1) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th))
}

function orbitPos(out: THREE.Vector3, r: number, inc: number, raan: number, u: number) {
  const x = r * Math.cos(u), z = r * Math.sin(u)
  const y1 = z * Math.sin(inc), z1 = z * Math.cos(inc)
  out.set(x * Math.cos(raan) + z1 * Math.sin(raan), y1, -x * Math.sin(raan) + z1 * Math.cos(raan))
  return out
}

const atmosphereShader = {
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 c; varying vec3 vN; varying vec3 vP; void main(){ float f=pow(1.0-abs(dot(normalize(-vP),vN)),4.5); gl_FragColor=vec4(c,1.0)*f*0.55; }`,
}

const pointsShader = {
  vertexShader: `
    attribute vec4 orb; attribute float speed; attribute vec3 col;
    uniform float t; uniform float px; varying vec3 vC;
    void main(){
      float r=orb.x, inc=orb.y, raan=orb.z, u=orb.w + t*speed;
      vec3 p=vec3(r*cos(u),0.0,r*sin(u));
      p=vec3(p.x, p.z*sin(inc), p.z*cos(inc));
      p=vec3(p.x*cos(raan)+p.z*sin(raan), p.y, -p.x*sin(raan)+p.z*cos(raan));
      vec4 mv=modelViewMatrix*vec4(p,1.0);
      gl_PointSize=px*(1.6/-mv.z);
      vC=col; gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader: `varying vec3 vC; void main(){ vec2 d=gl_PointCoord-.5; float a=smoothstep(.5,.1,length(d)); gl_FragColor=vec4(vC,a); }`,
}

export default function OrbitGlobe({ mode = 'traffic', className = '', caption = true, links = true }: {
  mode?: Mode; className?: string; caption?: boolean; links?: boolean
}) {
  const host = useRef<HTMLDivElement>(null)
  const [stat, setStat] = useState('')

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch { return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 100)
    const world = new THREE.Group(); scene.add(world)
    const tilt = new THREE.Group(); tilt.rotation.z = 0.41; world.add(tilt)
    const earthSpin = new THREE.Group(); tilt.add(earthSpin)

    // Earth
    const loader = new THREE.TextureLoader()
    const tex = loader.load(mode === 'traffic' ? '/media/tex-earth-night.jpg' : '/media/tex-earth-day.jpg')
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 128, 96),
      mode === 'traffic'
        ? new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.25, 1.25, 1.35) })
        : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }),
    )
    earthSpin.add(earth)
    if (mode === 'fleet') {
      scene.add(new THREE.AmbientLight(0x8fa6d6, 0.55))
      const sun = new THREE.DirectionalLight(0xfff3e0, 2.6); sun.position.set(-4, 1.5, 3); scene.add(sun)
    }
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.035, 64, 48), new THREE.ShaderMaterial({
      ...atmosphereShader, uniforms: { c: { value: new THREE.Color(mode === 'traffic' ? '#3b7bff' : '#6aa8ff') } },
      blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false,
    }))
    tilt.add(atmo)

    const disposables: { dispose: () => void }[] = [tex]
    const updaters: ((t: number) => void)[] = []
    const v = new THREE.Vector3(), w = new THREE.Vector3()

    if (mode === 'traffic') {
      // Population: LEO-heavy, MEO band, GEO ring. Radii compressed for legibility.
      const N = 7000
      const orb = new Float32Array(N * 4), spd = new Float32Array(N), col = new Float32Array(N * 3), pos = new Float32Array(N * 3)
      const C = { pay: new THREE.Color('#cfe2ff'), deb: new THREE.Color('#ff5d5d'), rb: new THREE.Color('#ffb347'), meo: new THREE.Color('#4f8cff'), geo: new THREE.Color('#f2b51d') }
      for (let i = 0; i < N; i++) {
        const k = Math.random()
        let r, inc, c: THREE.Color
        if (k < 0.8) {
          r = 1.04 + Math.pow(Math.random(), 1.8) * 0.28
          const band = Math.random()
          inc = band < 0.35 ? 1.71 + (Math.random() - .5) * 0.04 : band < 0.6 ? 0.93 + (Math.random() - .5) * 0.06 : band < 0.75 ? 0.9 : Math.random() * 1.8
          const q = Math.random(); c = q < 0.62 ? C.pay : q < 0.9 ? C.deb : C.rb
        } else if (k < 0.9) { r = 1.75 + Math.random() * 0.25; inc = 0.96 + (Math.random() - .5) * 0.1; c = C.meo }
        else { r = 2.55 + (Math.random() - .5) * 0.02; inc = (Math.random() - .5) * 0.04; c = C.geo }
        orb.set([r, inc, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2], i * 4)
        spd[i] = 0.55 * Math.pow(r, -1.5)
        col.set([c.r, c.g, c.b], i * 3)
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      g.setAttribute('orb', new THREE.BufferAttribute(orb, 4))
      g.setAttribute('speed', new THREE.BufferAttribute(spd, 1))
      g.setAttribute('col', new THREE.BufferAttribute(col, 3))
      const pm = new THREE.ShaderMaterial({ ...pointsShader, uniforms: { t: { value: 0 }, px: { value: 4.6 * renderer.getPixelRatio() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      const pts = new THREE.Points(g, pm); pts.frustumCulled = false; tilt.add(pts)
      disposables.push(g, pm)
      updaters.push(t => { pm.uniforms.t.value = t })
      setStat(`${N.toLocaleString()} objects · LEO / MEO / GEO`)

      // Tracked pairs with screening lines
      const pairs = [0, 1, 2].map(i => {
        const r = 1.12 + i * 0.05, a = { r, inc: 0.95 + i * 0.3, raan: i * 1.9, u: i }, b = { r: r + 0.004, inc: 1.75 - i * 0.2, raan: i * 1.9 + 0.6, u: i + 0.2 }
        const mk = (color: string) => {
          const pts: THREE.Vector3[] = []
          for (let s = 0; s <= 160; s++) pts.push(new THREE.Vector3())
          const geom = new THREE.BufferGeometry().setFromPoints(pts)
          const line = new THREE.Line(geom, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }))
          tilt.add(line); disposables.push(geom, line.material as THREE.Material)
          const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 12), new THREE.MeshBasicMaterial({ color }))
          tilt.add(dot); disposables.push(dot.geometry, dot.material as THREE.Material)
          return { line, geom, dot }
        }
        const A = mk('#ffffff'), B = mk('#ff6b4a')
        const drawOrbit = (o: typeof a, geom: THREE.BufferGeometry) => {
          const arr = geom.attributes.position as THREE.BufferAttribute
          for (let s = 0; s <= 160; s++) { orbitPos(v, o.r, o.inc, o.raan, s / 160 * Math.PI * 2); arr.setXYZ(s, v.x, v.y, v.z) }
          arr.needsUpdate = true
        }
        drawOrbit(a, A.geom); drawOrbit(b, B.geom)
        const linkGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()])
        const link = new THREE.Line(linkGeom, new THREE.LineBasicMaterial({ color: '#ff6b4a', transparent: true, opacity: 0 }))
        tilt.add(link); disposables.push(linkGeom, link.material as THREE.Material)
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.036, 40), new THREE.MeshBasicMaterial({ color: '#ff6b4a', transparent: true, opacity: 0, side: THREE.DoubleSide }))
        tilt.add(ring); disposables.push(ring.geometry, ring.material as THREE.Material)
        return { a, b, A, B, link, linkGeom, ring }
      })
      updaters.push(t => {
        for (const p of pairs) {
          orbitPos(v, p.a.r, p.a.inc, p.a.raan, p.a.u + t * 0.55 * Math.pow(p.a.r, -1.5)); p.A.dot.position.copy(v)
          orbitPos(w, p.b.r, p.b.inc, p.b.raan, p.b.u + t * 0.55 * Math.pow(p.b.r, -1.5)); p.B.dot.position.copy(w)
          const d = v.distanceTo(w), on = THREE.MathUtils.clamp(1 - (d - 0.05) / 0.35, 0, 1)
          const arr = p.linkGeom.attributes.position as THREE.BufferAttribute
          arr.setXYZ(0, v.x, v.y, v.z); arr.setXYZ(1, w.x, w.y, w.z); arr.needsUpdate = true
          ;(p.link.material as THREE.LineBasicMaterial).opacity = on * 0.9
          p.ring.position.copy(v).lerp(w, 0.5); p.ring.lookAt(camera.position)
          const pulse = 1 + 0.5 * Math.sin(t * 6)
          p.ring.scale.setScalar(pulse); (p.ring.material as THREE.MeshBasicMaterial).opacity = on * 0.85
        }
      })
    } else {
      // Fleet: Walker-style constellation, 3 planes x 6 spacecraft
      const planes = 3, per = 6, r = 1.22, inc = 0.92
      const sats: { raan: number; u: number; mesh: THREE.Mesh; foot: THREE.Mesh }[] = []
      const satGeo = new THREE.BoxGeometry(0.022, 0.012, 0.022)
      const panelGeo = new THREE.BoxGeometry(0.075, 0.002, 0.018)
      const satMat = new THREE.MeshStandardMaterial({ color: '#f2b51d', emissive: '#f2b51d', emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.4 })
      const panelMat = new THREE.MeshStandardMaterial({ color: '#1b2a4a', emissive: '#1f6feb', emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.3 })
      const footGeo = new THREE.CircleGeometry(0.2, 48)
      disposables.push(satGeo, panelGeo, satMat, panelMat, footGeo)
      for (let p = 0; p < planes; p++) {
        const raan = p * (Math.PI * 2 / planes)
        const ringPts: THREE.Vector3[] = []
        for (let s = 0; s <= 200; s++) ringPts.push(orbitPos(new THREE.Vector3(), r, inc, raan, s / 200 * Math.PI * 2))
        const rg = new THREE.BufferGeometry().setFromPoints(ringPts)
        const rm = new THREE.LineBasicMaterial({ color: '#9cc0ff', transparent: true, opacity: 0.22 })
        tilt.add(new THREE.Line(rg, rm)); disposables.push(rg, rm)
        for (let s = 0; s < per; s++) {
          const mesh = new THREE.Mesh(satGeo, satMat)
          const panel = new THREE.Mesh(panelGeo, panelMat); mesh.add(panel)
          const fm = new THREE.MeshBasicMaterial({ color: p === 0 ? '#f2b51d' : p === 1 ? '#4f8cff' : '#7ee0c3', transparent: true, opacity: 0.16, depthWrite: false })
          const foot = new THREE.Mesh(footGeo, fm); disposables.push(fm)
          tilt.add(mesh); earthSpin.parent!.add(foot)
          sats.push({ raan, u: s * (Math.PI * 2 / per) + p * 0.35, mesh, foot })
        }
      }
      // crosslinks
      const maxLinks = 80
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maxLinks * 6), 3))
      const lm = new THREE.LineBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.55 })
      const linkLines = new THREE.LineSegments(lg, lm); linkLines.frustumCulled = false; tilt.add(linkLines); disposables.push(lg, lm)
      // Kigali ground station (rotates with Earth)
      const gs = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' }))
      gs.position.copy(latLon(KIGALI.lat, KIGALI.lon, 1.002)); earthSpin.add(gs); disposables.push(gs.geometry, gs.material as THREE.Material)
      const gsRing = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.026, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide }))
      gsRing.position.copy(gs.position); gsRing.lookAt(gs.position.clone().multiplyScalar(2)); earthSpin.add(gsRing); disposables.push(gsRing.geometry, gsRing.material as THREE.Material)
      const ug = new THREE.BufferGeometry(); ug.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 6), 3))
      const um = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })
      const up = new THREE.LineSegments(ug, um); up.frustumCulled = false; tilt.add(up); disposables.push(ug, um)
      const gsW = new THREE.Vector3(), tmp = new THREE.Vector3(), n = new THREE.Vector3()
      updaters.push(t => {
        for (const s of sats) {
          orbitPos(s.mesh.position, r, inc, s.raan, s.u + t * 0.22)
          s.mesh.lookAt(0, 0, 0)
          n.copy(s.mesh.position).normalize()
          s.foot.position.copy(n).multiplyScalar(1.003)
          s.foot.lookAt(n.clone().multiplyScalar(2))
        }
        // links: nearest neighbours under a range threshold
        const arr = lg.attributes.position as THREE.BufferAttribute
        let k = 0
        for (let i = 0; i < sats.length && k < maxLinks; i++) for (let j = i + 1; j < sats.length && k < maxLinks; j++) {
          const a = sats[i].mesh.position, b = sats[j].mesh.position
          if (a.distanceTo(b) < 0.62 && links) { arr.setXYZ(k * 2, a.x, a.y, a.z); arr.setXYZ(k * 2 + 1, b.x, b.y, b.z); k++ }
        }
        lg.setDrawRange(0, k * 2); arr.needsUpdate = true
        // uplinks from Kigali to spacecraft in view
        gs.getWorldPosition(gsW); tilt.worldToLocal(gsW)
        const ua = ug.attributes.position as THREE.BufferAttribute; let m = 0
        const gsN = gsW.clone().normalize()
        for (const s of sats) {
          tmp.copy(s.mesh.position).sub(gsW)
          if (m < 6 && tmp.normalize().dot(gsN) > 0.25) { ua.setXYZ(m * 2, gsW.x, gsW.y, gsW.z); ua.setXYZ(m * 2 + 1, s.mesh.position.x, s.mesh.position.y, s.mesh.position.z); m++ }
        }
        ug.setDrawRange(0, m * 2); ua.needsUpdate = true
        um.opacity = 0.5 + 0.3 * Math.sin(t * 4)
        gsRing.scale.setScalar(1 + ((t * 0.8) % 1) * 1.5); (gsRing.material as THREE.MeshBasicMaterial).opacity = 1 - ((t * 0.8) % 1)
      })
      setStat(`${planes * per} spacecraft · ${planes} planes · Kigali ground segment`)
    }

    // Starfield
    const sg = new THREE.BufferGeometry(); const sp = new Float32Array(1500 * 3)
    for (let i = 0; i < 1500; i++) { v.randomDirection().multiplyScalar(30 + Math.random() * 20); sp.set([v.x, v.y, v.z], i * 3) }
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
    const sm = new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.6 })
    scene.add(new THREE.Points(sg, sm)); disposables.push(sg, sm)

    // Framing: Africa toward camera
    earthSpin.rotation.y = -0.55
    let yaw = mode === 'fleet' ? 0.2 : 0, pitch = 0.18, dragging = false, lx = 0, ly = 0, idle = 0
    const onDown = (e: PointerEvent) => { dragging = true; lx = e.clientX; ly = e.clientY; idle = 0 }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      yaw += (e.clientX - lx) * 0.005; pitch = THREE.MathUtils.clamp(pitch + (e.clientY - ly) * 0.004, -0.9, 0.9)
      lx = e.clientX; ly = e.clientY
    }
    const onUp = () => { dragging = false }
    renderer.domElement.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    const resize = () => {
      const W = el.clientWidth, H = el.clientHeight
      renderer.setSize(W, H, false); camera.aspect = W / H
      const dist = mode === 'traffic' ? 5.0 : 4.2
      camera.position.set(0, 0, W / H < 1 ? dist * 1.35 : dist); camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()

    let visible = true, raf = 0, t = 0, last = performance.now()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); loop() } }, { rootMargin: '100px' })
    io.observe(el)
    const loop = () => {
      cancelAnimationFrame(raf)
      if (!visible) return
      const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05); last = now
      if (!reduced) { t += dt; idle += dt; if (!dragging && idle > 1.5) yaw += dt * 0.04 }
      earthSpin.rotation.y += reduced ? 0 : dt * 0.02
      world.rotation.y = yaw; world.rotation.x = pitch
      for (const u of updaters) u(t)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp)
      disposables.forEach(d => d.dispose())
      ;(earth.geometry as THREE.BufferGeometry).dispose(); (earth.material as THREE.Material).dispose()
      atmo.geometry.dispose(); (atmo.material as THREE.Material).dispose()
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [mode, links])

  return (
    <div ref={host} className={`relative w-full h-full overflow-hidden bg-[radial-gradient(120%_90%_at_50%_45%,#0c1630_0%,#05070c_70%)] ${className}`} style={{ cursor: 'grab', touchAction: 'pan-y' }}>
      {caption && (
        <div className="pointer-events-none absolute left-4 right-4 bottom-3 z-10 flex items-center justify-between gap-4 mono text-[10.5px] text-white/60">
          <span className="flex items-center gap-2"><span className="live-dot" />{stat}</span>
          <span className="hidden sm:inline">Illustrative · drag to rotate</span>
        </div>
      )}
    </div>
  )
}
