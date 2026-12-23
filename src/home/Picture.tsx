/**
 * The picture the recorded run brought home: all of Kigali on the left, and on the right the piece under the frame at full
 * size. The full picture is seventeen million pixels, so it is cut into tiles and only those in view are fetched.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { asset } from '../site'
import { clock, whole } from '../sandbox/format'
import { flight } from '../data/flight'
import './picture.css'

/**
 * The page's copy of the picture. The camera wrote it with north to the right and with pixels longer across its track than
 * along it (5.6 m by 4.7 m of ground); here north is at the top and every pixel is 5.6 m each way, so the city keeps its shape.
 */
const WIDE = 3576, TALL = 4096, TILE = 512
const PLACES = [
  { name: 'City centre', x: 1208, y: 1890 },
  { name: 'Airport', x: 2690, y: 2150 },
  { name: 'Amahoro Stadium', x: 2297, y: 1950 },
  { name: 'Nyabarongo river', x: 285, y: 3290 },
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
          <h2 id="picture" className="heading max-w-[14ch]">This is the picture it brought home.</h2>
          <p className="lead max-w-[36em]">
            IkirereSim forms a picture pixel by pixel, from the recorded orbit, attitude and camera, over ground that Sentinel-2 has measured. This one is
            {' '}{whole(flight.pixels.across)} by {whole(flight.pixels.along)} pixels in four bands. It went down the radio link as a 104 MB file, and Kigali had it
            {' '}{Math.floor((flight.deliveredAt - flight.pictureAt) / 60)} minutes and {(flight.deliveredAt - flight.pictureAt) % 60} seconds after the camera closed.
          </p>
        </div>

        <div className="viewer">
          <div ref={map} className="overview" {...mapDrag}>
            <img srcSet={`${asset('/kigali/overview-700.webp')} 700w, ${asset('/kigali/overview-1300.webp')} 1300w`} src={asset('/kigali/overview-1300.webp')}
              sizes="(min-width: 60rem) 38rem, 92vw" width={1300} height={1489} loading="lazy" draggable={false}
              alt="A simulated satellite picture of the whole of Kigali, north up: the dense city on its ridges, the airport runway to the east and the Nyabarongo river winding along the west and south." />
            <div className="frame" style={{ left: `${(100 * x) / WIDE}%`, top: `${(100 * y) / TALL}%`, width: `${(100 * size.w) / WIDE}%`, height: `${(100 * size.h) / TALL}%` }} />
          </div>
          <div ref={pane} className="full" tabIndex={0} role="group" aria-label="The framed piece at full size. Arrow keys move it." onKeyDown={onKeyDown} {...paneDrag}>
            {tiles.map(([i, k]) => (
              <img key={`${i}-${k}`} src={asset(`/kigali/${i}-${k}.webp`)} alt="" loading="lazy" draggable={false}
                width={Math.min(TILE, WIDE - i * TILE)} height={Math.min(TILE, TALL - k * TILE)} style={{ transform: `translate(${i * TILE - x}px, ${k * TILE - y}px)` }} />
            ))}
            <p className="note scale"><i />1 km</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3">
          {PLACES.map(p => (
            <button key={p.name} type="button" className="button compact" aria-pressed={at === p} onClick={() => setCentre({ x: p.x, y: p.y })}>{p.name}</button>
          ))}
          <p className="note ml-auto">North is at the top. Drag the frame, or the picture itself.</p>
        </div>

        <div className="mt-16 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="mark" data-tone="none">Unverified</p>
            <p className="mt-3 max-w-[34em]">Simulated picture made from a historical source. Not an observation of that ground on that day.</p>
            <p className="small mt-3 max-w-[38em] text-ink-2">
              No flight picture exists to check the method against, so IkirereSim marks picture formation as a whole Unverified. It says so with every picture, names the source and
              its date, and burns its own mark into what it exports.
            </p>
          </div>
          <div>
            <dl className="rows small figure">
              {[
                ['Taken', `16 July 2027, 06:26:13 UTC, ${clock(flight.pictureAt)} into the mission`],
                ['Judged', 'Usable, on all eight checks, from cloud and noise to smear and the height of the Sun'],
                ['Bands', 'Blue, green, red and near infrared'],
                ['Finest detail', '9 m, which is the source’s limit. The camera resolves 5.6 m'],
                ['Ground', 'Sentinel-2, 15 and 25 July 2024'],
              ].map(([term, value]) => (
                <div key={term} className="grid grid-cols-[8rem_1fr] gap-4 py-2.5"><dt className="text-ink-3">{term}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <details className="note mt-4">
              <summary className="link w-fit">Sources and licences of the ground data</summary>
              <div className="mt-3 max-w-[60em] space-y-2">
                <p>Contains modified Copernicus Sentinel data 2024 (<a className="link" href="https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice">legal notice</a>).</p>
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
      </div>
    </section>
  )
}
