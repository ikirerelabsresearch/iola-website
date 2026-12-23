/** The last word of a page, above the footer: one line, one thing to do. */
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export default function Closing({ title, children, to = '/contact', action = 'Request a pilot' }: { title: string; children: ReactNode; to?: string; action?: string }) {
  return (
    <section className="night band" aria-labelledby="closing">
      <div className="wrap grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <h2 id="closing" className="headline max-w-[14ch]">{title}</h2>
        <div>
          <p className="lead max-w-[32em]">{children}</p>
          <Link to={to} className="button solid mt-7">{action}</Link>
        </div>
      </div>
    </section>
  )
}
