/**
 * The picture the third flight brought home: all of Kigali on the left, and on the right the piece under the frame at full
 * size. The full picture is seventeen million pixels, so it is cut into tiles and only those in view are fetched.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { asset } from '../site'
import { fixed, span } from '../sandbox/format'
import { flight } from '../data/flight'
import './picture.css'

/** The picture as the camera wrote it, 4,096 pixels to a line and 4,235 lines, each pixel about 5.2 m of ground across. The spacecraft flew south and a little west, so north is 11° left of the top. */
const WIDE = 4096, TALL = 4235, TILE = 512, METRES = 5.174, NORTH = -11
const PLACES = [
  { name: 'City centre', x: 1977, y: 1080 },
  { name: 'Airport', x: 3700, y: 1296 },
  { name: 'Amahoro Stadium', x: 3180, y: 1086 },
  { name: 'Nyabarongo river', x: 2232, y: 3555 },
]
const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

export default function Picture() {
  const pane = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 600, h: 600 })
  const [centre, setCentre] = useState({ x: PLACES[1].x, y: PLACES[1].y })
  const drag = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    watch.observe(pane.current!)
    return () => watch.disconnect()
  }, [])

  const x = clamp(Math.round(centre.x - size.w / 2), 0, WIDE - size.w), y = clamp(Math.round(centre.y - size.h / 2), 0, TALL - size.h)
  const look = (cx: number, cy: number) => setCentre({ x: clamp(cx, size.w / 2, WIDE - size.w / 2), y: clamp(cy, size.h / 2, TALL - size.h / 2) })
  const shift = (dx: number, dy: number) => look(x + size.w / 2 + dx, y + size.h / 2 + dy)

  const tiles: [number, number][] = []
  for (let i = Math.floor(x / TILE); i * TILE < x + size.w; i++) for (let k = Math.floor(y / TILE); k * TILE < y + size.h; k++) tiles.push([i, k])

  /** A drag that starts on the full-size pane moves the ground with the hand. */
  const paneDrag = {
    onPointerDown: (e: PointerEvent) => { if (e.button === 0) { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) } },
    onPointerMove: (e: PointerEvent) => {
      if (!drag.current) return
      shift(drag.current.x - e.clientX, drag.current.y - e.clientY)
      drag.current = { x: e.clientX, y: e.clientY }
    },
    onPointerUp: () => { drag.current = null },
    onPointerCancel: () => { drag.current = null },
  }
  /** On the overview, the frame goes to where it is pressed and follows from there. A finger must start on the frame, so the page still scrolls. */
  const jump = (e: PointerEvent) => {
    const box = map.current!.getBoundingClientRect()
    look(((e.clientX - box.left) / box.width) * WIDE, ((e.clientY - box.top) / box.height) * TALL)
  }
  const mapDrag = {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0 || (e.pointerType !== 'mouse' && !(e.target as Element).closest('.frame'))) return
      drag.current = { x: 0, y: 0 }; e.currentTarget.setPointerCapture(e.pointerId); jump(e)
    },
    onPointerMove: (e: PointerEvent) => { if (drag.current) jump(e) },
    onPointerUp: (e: PointerEvent) => { if (!drag.current) jump(e); drag.current = null },
    onPointerCancel: () => { drag.current = null },
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const by = e.shiftKey ? 320 : 64, move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key]
    if (move) { e.preventDefault(); shift(move[0], move[1]) }
  }
  const at = PLACES.find(p => p.x === centre.x && p.y === centre.y)

  return (
    <section className="night band" aria-labelledby="picture">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="picture" className="heading max-w-[14ch]">On the fifth day, Kigali.</h2>
          <p className="lead max-w-[37em]">
            All three flights took this picture, within two seconds of each other. IkirereSim forms it pixel by pixel from the recorded orbit, attitude and camera, over ground that Sentinel-2
            measured, and judges whether it is fit to use. This one is, and the file was in Kigali {span(flight.deliveredAt - flight.pictureAt)} later.
          </p>
        </div>

        <div className="viewer">
          <div ref={map} className="overview" {...mapDrag}>
            <img srcSet={`${asset('/kigali/overview-700.webp')} 700w, ${asset('/kigali/overview-1300.webp')} 1300w`} src={asset('/kigali/overview-1300.webp')}
              sizes="(min-width: 60rem) 38rem, 92vw" width={1300} height={Math.round((1300 * TALL) / WIDE)} loading="lazy" draggable={false}
              alt="A simulated satellite picture of Kigali: the dense city on its ridges, the airport runway to the east and the Nyabarongo river winding along the west and south." />
            <div className="frame" style={{ left: `${(100 * x) / WIDE}%`, top: `${(100 * y) / TALL}%`, width: `${(100 * size.w) / WIDE}%`, height: `${(100 * size.h) / TALL}%` }} />
            <svg className="north" viewBox="0 0 24 40" style={{ rotate: `${NORTH}deg` }} aria-hidden><path d="M12 38V8M12 3l5 9H7z" /></svg>
          </div>
          <div ref={pane} className="full" tabIndex={0} role="group" aria-label="The framed piece at full size. Arrow keys move it." onKeyDown={onKeyDown} {...paneDrag}>
            {tiles.map(([i, k]) => (
              <img key={`${i}-${k}`} src={asset(`/kigali/${i}-${k}.webp`)} alt="" loading="lazy" draggable={false}
                width={Math.min(TILE, WIDE - i * TILE)} height={Math.min(TILE, TALL - k * TILE)} style={{ transform: `translate(${i * TILE - x}px, ${k * TILE - y}px)` }} />
            ))}
            <p className="note scale"><i style={{ width: 1000 / METRES }} />1 km</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3">
          {PLACES.map(p => (
            <button key={p.name} type="button" className="button compact" aria-pressed={at === p} onClick={() => setCentre({ x: p.x, y: p.y })}>{p.name}</button>
          ))}
          <p className="note ml-auto">The arrow points north. Drag the frame, or the picture itself.</p>
        </div>

        <div className="small mt-10 grid gap-x-16 gap-y-4 text-ink-2 lg:grid-cols-[1fr_1.15fr]">
          <p className="max-w-[38em]"><span className="text-ink">Simulated picture made from a historical source. Not an observation of that ground on that day.</span> The application says so on every picture it forms.</p>
          <details className="note">
            <summary className="link w-fit">Sources and licences of the ground data</summary>
            <div className="mt-3 max-w-[60em] space-y-2">
              <p>Contains modified Copernicus Sentinel data 2024 (<a className="link" href="https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice">legal notice</a>), from 15 and 25 July 2024. Its finest detail is 9 m, and one pixel of the camera covers {fixed(flight.pixelMetres)} m.</p>
              <p>
                Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights
                reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
              </p>
              <p>
                © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Zanaga, D., et al., 2022. ESA WorldCover 10 m 2021
                v200. <a className="link" href="https://doi.org/10.5281/zenodo.7254221">doi.org/10.5281/zenodo.7254221</a>. Licensed under <a className="link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>; modified by IkirereSim.
              </p>
              <p>The AlphaEarth Foundations Satellite Embedding dataset is produced by Google and Google DeepMind. Licensed under CC BY 4.0; modified by IkirereSim.</p>
              <p>None of these organisations made, checked or endorses IkirereSim.</p>
            </div>
          </details>
        </div>
      </div>
    </section>
  )
}
