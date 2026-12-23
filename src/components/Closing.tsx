/** The last word of a page, above the footer: one line, and what to do next. Asking for a demo comes with the way to a pilot beside it. */
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export default function Closing({ title, children, to = '/contact', action = 'Request a demo' }: { title: string; children: ReactNode; to?: string; action?: string }) {
  return (
    <section className="night band" aria-labelledby="closing">
      <div className="wrap grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <h2 id="closing" className="headline max-w-[14ch]">{title}</h2>
        <div>
          <p className="lead max-w-[32em]">{children}</p>
          <p className="mt-7 flex flex-wrap gap-3">
            <Link to={to} className="button solid">{action}</Link>
            {to === '/contact' && <Link to="/contact?for=evaluation" className="button">Start a pilot</Link>}
          </p>
        </div>
      </div>
    </section>
  )
}
