/** A face in a circle, cropped so that all four stand at one size. */
import type { Person } from '../data/team'
import { asset } from '../site'

export default function Portrait({ person: p, className }: { person: Person; className: string }) {
  return (
    <div className={`aspect-square self-start overflow-hidden rounded-full bg-raised-2 ${className}`}>
      <img src={asset(p.photo)} width={p.size[0]} height={p.size[1]} alt={p.name} loading="lazy" className={`h-full w-full object-cover ${p.crop}`} />
    </div>
  )
}
