/** Every model of IkirereSim as one square, on the rung its evidence has earned. The two rungs that hold no model yet are named under them. */
import { useState } from 'react'
import { Link } from 'react-router'
import { countAt, LEVELS, MODELS, type Model } from '../data/models'
import './ladder.css'

const HELD = LEVELS.filter(l => countAt(l.id)).reverse()

export default function Ladder() {
  const [over, setOver] = useState<Model | null>(null)
  return (
    <div className="ladder" onPointerLeave={() => setOver(null)}>
      <ul className="rows">
        {HELD.map(level => (
          <li key={level.id} data-level={level.id}>
            <p className="name">{level.name}</p>
            <div className="squares" aria-hidden>
              {MODELS.filter(m => m.level === level.id).map(m => <Link key={m.id} to={`/evidence#${m.id}`} tabIndex={-1} data-over={over === m || undefined} onPointerEnter={() => setOver(m)} />)}
            </div>
            <p className="count figure">{countAt(level.id)}<span className="sr-only"> of {MODELS.length} models</span></p>
            <p className="note means">{level.means}</p>
          </li>
        ))}
      </ul>
      <p className="small mt-4 text-ink-2">Two further levels, correlation with hardware tests and with in-orbit data, are defined and hold no models yet.</p>
      <p className="note mt-1.5 min-h-[3em]" aria-hidden>
        {over ? <><span className="text-ink">{over.name}.</span> {over.computes}</> : 'One square is one model. Select one to read its verification record.'}
      </p>
    </div>
  )
}
