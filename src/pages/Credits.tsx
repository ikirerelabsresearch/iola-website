/** Whose music, pictures and data the site and its films use, in the words their licences ask for. */
import type { ReactNode } from 'react'
import PageHead from '../components/PageHead'

const A = ({ href, children }: { href: string; children: ReactNode }) => <a className="link" href={href}>{children}</a>
const BY = <A href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</A>

const CREDITS: { name: string; body: ReactNode }[] = [
  { name: 'Launch film', body: <>
    <p>Music: ‘Supernova’ by Scott Buckley, released under {BY}. <A href="https://www.scottbuckley.com.au">www.scottbuckley.com.au</A>. Edited, played about 5% faster, and mixed with voice and sound effects.</p>
    <p>The narration is a synthetic voice. The image of Kigali in the film is the simulated image credited below.</p>
  </> },
  { name: 'Simulated image of Kigali', body: <>
    <p>Contains modified Copernicus Sentinel data 2024 (<A href="https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice">legal notice</A>), from 15 and 25 July 2024.</p>
    <p>
      Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The
      organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
    </p>
    <p>
      © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Zanaga, D., et al., 2022. ESA WorldCover 10 m 2021 v200.{' '}
      <A href="https://doi.org/10.5281/zenodo.7254221">doi.org/10.5281/zenodo.7254221</A>. Licensed under {BY}; modified by IkirereSim.
    </p>
    <p>The AlphaEarth Foundations Satellite Embedding dataset is produced by Google and Google DeepMind. Licensed under {BY}; modified by IkirereSim.</p>
  </> },
  { name: 'The Earth', body: <p>NASA Earth Observatory, Blue Marble Next Generation and Black Marble 2016. Clouds: Reto Stöckli, NASA Goddard Space Flight Center.</p> },
]

export default function Credits() {
  return (
    <section className="bench" aria-label="Credits">
      <PageHead title="Credits">The music, imagery and data used on this website and in our films.</PageHead>
      <div className="wrap pb-[clamp(3rem,6vw,5rem)]">
        {CREDITS.map(({ name, body }) => (
          <div key={name} className="grid gap-x-16 gap-y-4 border-t border-line py-10 lg:grid-cols-[1fr_1.7fr]">
            <h2 className="title">{name}</h2>
            <div className="small max-w-[46em] space-y-3 text-ink-2">{body}</div>
          </div>
        ))}
        <p className="small border-t border-line pt-10 text-ink-2">None of the organisations named here made, checked or endorses IkirereSim.</p>
      </div>
    </section>
  )
}
