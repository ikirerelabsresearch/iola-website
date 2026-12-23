/** Every model of IkirereSim as one square, on the rung its evidence has earned. The two highest rungs are empty, and shown. */
import { useState } from 'react'
import { Link } from 'react-router'
import { countAt, LEVELS, MODELS, type Model } from '../data/models'
import './ladder.css'

export default function Ladder() {
  const [over, setOver] = useState<Model | null>(null)
  return (
    <div className="ladder" onPointerLeave={() => setOver(null)}>
      <ul className="rows">
        {[...LEVELS].reverse().map(level => (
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
      <p className="note mt-4 min-h-[3em]" aria-hidden>
        {over ? <><span className="text-ink">{over.name}.</span> {over.computes}</> : 'One square is one model. Select one to read how it was checked.'}
      </p>
    </div>
  )
}
