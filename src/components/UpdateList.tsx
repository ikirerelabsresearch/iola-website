/** Dated entries from the company's record, newest first, each a link to its place on the updates page. */
import { Link } from 'react-router'
import { updates, when } from '../data/updates'
import Unbroken from './Unbroken'

export default function UpdateList({ limit }: { limit?: number }) {
  return (
    <ul className="rows">
      {updates.slice(0, limit).map(u => (
        <li key={u.slug}>
          <Link to={`/updates#${u.slug}`} className="group grid gap-x-8 gap-y-1 py-5 md:grid-cols-[9rem_1fr_9rem] md:items-baseline">
            <span className="small figure text-ink-3">{when(u.date)}</span>
            <span className="title underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-line-2"><Unbroken>{u.title}</Unbroken></span>
            <span className="small text-ink-3 md:text-right">{u.source}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
