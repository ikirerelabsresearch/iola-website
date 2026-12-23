/** One day of the mission, laid out hour by hour: light, views of the target, ground contact and battery. */
import type { ReactNode, RefObject } from 'react'
import { MISSION_START, SECONDS_PER_DAY } from './constants.ts'
import { clock, whole } from './format.ts'
import type { Day, Interval } from './mission.ts'

const percent = (seconds: number) => `${((100 * seconds) / SECONDS_PER_DAY).toFixed(3)}%`
const Block = ({ span, tone }: { span: Interval; tone: string }) =>
  <i data-tone={tone} style={{ left: percent(span.start), width: percent(span.end - span.start) }} />

function Lane({ name, children, tall = false }: { name: string; children: ReactNode; tall?: boolean }) {
  return <div className="lane" data-tall={tall || undefined}><span>{name}</span><div>{children}</div></div>
}

/** The battery as a filled outline, the lowest sample of every twelve minutes, so no dip is smoothed away. */
function batteryPath(samples: Float32Array) {
  const every = 36, points: string[] = []
  for (let i = 0; i < samples.length - 1; i += every) {
    let low = 100
    for (let k = i; k < Math.min(samples.length, i + every); k++) low = Math.min(low, samples[k])
    points.push(`${((1000 * i) / (samples.length - 1)).toFixed(0)} ${(100 - low).toFixed(1)}`)
  }
  return `M${points.join('L')}L1000 ${(100 - samples[samples.length - 1]).toFixed(1)}`
}

export default function Timeline({ result, day, scrubber, time, doing, playing, onPlay, onScrub }: {
  result: Day
  day: RefObject<HTMLDivElement | null>
  scrubber: RefObject<HTMLInputElement | null>
  time: RefObject<HTMLSpanElement | null>
  doing: RefObject<HTMLSpanElement | null>
  playing: boolean
  onPlay: (on: boolean) => void
  onScrub: (seconds: number) => void
}) {
  const { before, eclipses, views, contacts, picture, deliveredAt, mission } = result
  const lit: Interval[] = []
  let from = 0
  for (const e of eclipses) { if (e.start > from) lit.push({ start: from, end: e.start }); from = e.end }
  if (from < SECONDS_PER_DAY) lit.push({ start: from, end: SECONDS_PER_DAY })
  const path = batteryPath(result.batteryPercent)

  return (
    <div className="day">
      <div className="day-head">
        <button type="button" className="play" onClick={() => onPlay(!playing)} aria-label={playing ? 'Pause the flight' : 'Fly the mission'}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
            {playing ? <path d="M3 2h3v10H3zM8 2h3v10H8z" /> : <path d="M3.5 1.8v10.4L12 7z" />}
          </svg>
        </button>
        <p className="figure"><span ref={time} className="font-mono text-ink">{clock(before * SECONDS_PER_DAY)}</span> <span ref={doing} className="text-ink-2">In sunlight, battery 100 %</span></p>
        <p className="note ml-auto max-sm:hidden">{before ? `Day ${before + 1}, the day of the picture` : 'First 24 hours'}, from {new Date(MISSION_START).getUTCDate() + before} July 2027 at 06:00 UTC</p>
      </div>
      <div className="lanes" ref={day}>
        <Lane name="Sunlight">{lit.map(s => <Block key={s.start} span={s} tone="light" />)}</Lane>
        <Lane name={`${mission.target.name} in view`}>{views.map(v => <Block key={v.start} span={v} tone={v.daylight ? 'ok' : 'dark'} />)}</Lane>
        <Lane name="Ground contact">
          {contacts.map(c => <Block key={c.start} span={c} tone={picture && deliveredAt && c.end > picture.best && c.start < deliveredAt ? 'signal' : 'faint'} />)}
        </Lane>
        <Lane name="Battery" tall>
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
            <path d={`${path}V100H0Z`} fill="var(--signal)" opacity=".16" />
            <path d={path} fill="none" stroke="var(--signal)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d={`M0 ${100 - mission.needs.batteryFloorPercent}H1000`} stroke="var(--fail)" strokeWidth="1" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" opacity=".8" />
          </svg>
          <b style={{ bottom: `${mission.needs.batteryFloorPercent}%` }}>{whole(mission.needs.batteryFloorPercent)} % floor</b>
        </Lane>
        <div className="hours" aria-hidden>{[0, 6, 12, 18, 24].map(h => <span key={h}>{before * 24 + h} h</span>)}</div>
        <div className="head-track"><div className="playhead" /></div>
        <input ref={scrubber} type="range" min={0} max={SECONDS_PER_DAY - 1} step={60} defaultValue={0} aria-label={before ? `Moment of day ${before + 1} of the mission, seconds from the start of that day` : 'Moment of the mission, seconds from the start'}
          onInput={e => onScrub(Number(e.currentTarget.value))} onPointerDown={() => onPlay(false)} onKeyDown={() => onPlay(false)} />
      </div>
    </div>
  )
}
