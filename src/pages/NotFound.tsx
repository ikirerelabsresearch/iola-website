import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="night flex min-h-[72vh] items-center" aria-labelledby="page">
      <div className="wrap py-24">
        <h1 id="page" className="headline">Loss of signal.</h1>
        <p className="lead mt-6 max-w-[34em]">There is no page at this address. It may have moved, or the link may be wrong.</p>
        <p className="mt-9 flex flex-wrap gap-3">
          <Link to="/" className="button solid">Go to the start</Link>
          <Link to="/systems" className="button">Explore IkirereSim</Link>
        </p>
      </div>
    </section>
  )
}
