/** The top of a page: its one heading, and a sentence or two under it. */
import type { ReactNode } from 'react'

export default function PageHead({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="wrap pt-[clamp(3.5rem,7vw,6.5rem)] pb-[clamp(3.5rem,6vw,5.5rem)]">
      <h1 className="headline max-w-[17ch]">{title}</h1>
      <div className="lead mt-7 max-w-[38em]">{children}</div>
    </div>
  )
}
