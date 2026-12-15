import { useEffect, useState } from 'react'

type Ev = { t: string; sat: string; msg: string; tone?: 'warn' | 'ok' | 'info' }

const SCRIPT: Ev[] = [
  { t: 'DETECT', sat: 'IKR-07', msg: 'Conjunction risk 1:3,400 · TCA 41 min', tone: 'warn' },
  { t: 'CONSENSUS', sat: 'MESH', msg: '5/6 nodes agree · plane B manoeuvre', tone: 'info' },
  { t: 'EXECUTE', sat: 'IKR-07', msg: 'Avoidance burn Δv 0.11 m/s · nominal', tone: 'ok' },
  { t: 'DETECT', sat: 'IKR-12', msg: 'Thermal anomaly · Albertine Rift', tone: 'warn' },
  { t: 'TASK', sat: 'MESH', msg: 'Retask IKR-03 via crosslink · 2 hops', tone: 'info' },
  { t: 'CAPTURE', sat: 'IKR-03', msg: 'Imagery acquired · 0.8 m GSD', tone: 'ok' },
  { t: 'DOWNLINK', sat: 'IKR-03', msg: 'Kigali GS pass · 1.4 GB delivered', tone: 'ok' },
  { t: 'FAULT', sat: 'IKR-15', msg: 'Battery SoC 18% · load shed', tone: 'warn' },
  { t: 'REBALANCE', sat: 'MESH', msg: 'IKR-14, IKR-16 cover gap · 0 s outage', tone: 'ok' },
]

const tone = { warn: 'text-solar', ok: 'text-emerald-400', info: 'text-sky-400' }

export default function MeshOps() {
  const [n, setN] = useState(3)
  useEffect(() => {
    const id = setInterval(() => setN((v) => v + 1), 2200)
    return () => clearInterval(id)
  }, [])
  const log = Array.from({ length: Math.min(n, 6) }, (_, i) => {
    const k = n - 1 - i
    return { ...SCRIPT[k % SCRIPT.length], k }
  })
  const clock = new Date(Date.UTC(2027, 2, 14, 9, 12, 0) + n * 47000).toISOString().slice(11, 19)

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 pb-12 md:p-6 md:pb-12 mono text-[10px] md:text-[11px] text-white/85">
      <div className="flex flex-wrap gap-2">
        {[
          ['Demo scenario', 'Illustrative'],
          ['Example ground input', 'none'],
          ['Example decisions', String(1280 + n * 3)],
          ['Sim UTC', clock],
        ].map(([k, v]) => (
          <div key={k} className="rounded-full bg-black/55 backdrop-blur px-3 py-1.5 border border-white/10">
            <span className="text-white/50">{k} </span>
            <span className={k === 'Demo scenario' ? 'text-solar' : ''}>{v}</span>
          </div>
        ))}
      </div>
      <div className="w-full max-w-[420px] rounded-xl bg-black/60 backdrop-blur border border-white/10 overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10 text-white/60">
          <span className="live-dot" /> IkirereMesh · illustrative decision log
        </div>
        <ul className="px-3 py-2 space-y-1.5">
          {log.map((e, i) => (
            <li
              key={e.k}
              className="flex gap-2 transition-opacity duration-700"
              style={{ opacity: 1 - i * 0.15, animation: i === 0 ? 'meshIn .6s ease-out' : undefined }}
            >
              <span className={`w-[74px] shrink-0 ${tone[e.tone ?? 'info']}`}>{e.t}</span>
              <span className="w-[52px] shrink-0 text-white/50">{e.sat}</span>
              <span className="truncate">{e.msg}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
