import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { briefOf, LONGEST, PILOT_ADDRESS, problemsWith, subjectOf, type Field, type PilotRequest } from '../../api/pilot'
import PageHead from '../components/PageHead'
import { PILOT } from '../data/pilot'
import { deadline, fixed, whole } from '../sandbox/format'
import { forgetMission, missionFromQuery, missionToQuery, rememberedMission } from '../sandbox/link'
import { SITE_URL } from '../site'
import './contact.css'

const EMPTY: PilotRequest = { decision: '', today: '', when: 'No date yet', name: '', email: '', organisation: '', mission: '' }
const WHEN = ['No date yet', 'Within a month', 'Within three months', 'Within a year']
const OTHERS: [string, string, string][] = [
  ['Customers and pilot projects', 'Evaluate IkirereSim against a representative spacecraft mission, with agreed scope and review criteria.', 'research@ikirere.com'],
  ['Research collaboration', 'Orbital mechanics, spacecraft systems, simulation and autonomy.', 'research@ikirere.com'],
  ['Technical and industry partnerships', 'Mission software, ground infrastructure, aerospace engineering or flight integration.', 'research@ikirere.com'],
  ['Government and strategic', 'Sovereign space capability, mission systems, orbital intelligence and long-term programmes.', 'research@ikirere.com'],
  ['Investment', 'Mission validation software and our longer-term research in autonomous spacecraft.', 'jason@ikirere.com'],
  ['Anything else', 'Questions about the company or this site.', 'contact@ikirere.com'],
]

function Labelled({ label, hint, problem, children }: { label: string; hint?: string; problem?: string; children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}</label>
      {hint && <p id={`${id}-hint`} className="small mt-0.5 text-ink-3">{hint}</p>}
      <div className="mt-2">{children({ id, 'aria-describedby': [problem && `${id}-problem`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined, 'aria-invalid': problem ? true : undefined })}</div>
      {problem && <p id={`${id}-problem`} className="small mt-1.5 text-fail">{problem}</p>}
    </div>
  )
}

function PilotForm() {
  const { search } = useLocation()
  const [values, setValues] = useState(EMPTY)
  const [problems, setProblems] = useState<Partial<Record<Field, string>>>({})
  const [state, setState] = useState<'writing' | 'sending' | 'sent' | 'failed'>('writing')
  const [copied, setCopied] = useState(false)
  // Until the page is live the browser checks the form, and sends it through the visitor's own email.
  const [live, setLive] = useState(false)
  useEffect(() => setLive(true), [])
  const form = useRef<HTMLFormElement>(null), after = useRef<HTMLDivElement>(null)

  // A mission made in the sandbox comes along: from the address, or from earlier in the visit.
  useEffect(() => {
    const m = missionFromQuery(search) ?? rememberedMission()
    if (m) setValues(v => ({ ...v, mission: `Picture ${m.target.name} in daylight and bring the file home to ${m.station.name} within ${deadline(m.needs.deadlineHours)}. ${whole(m.design.altitudeKm)} km, ${fixed(m.design.inclinationDeg)}° inclination, ${whole(m.design.arrayW)} W array, ${whole(m.design.batteryWh)} Wh battery. ${SITE_URL}/?${missionToQuery(m)}` }))
  }, [search])
  useEffect(() => { if (state === 'sent' || state === 'failed') after.current?.focus() }, [state])

  const field = (name: Field) => ({
    name, value: values[name], className: 'field',
    onChange: (e: { target: { value: string } }) => {
      setValues({ ...values, [name]: e.target.value })
      if (problems[name]) setProblems({ ...problems, [name]: undefined })
    },
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found = problemsWith(values)
    setProblems(found)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus())
      return
    }
    setState('sending')
    const website = new FormData(form.current!).get('website')
    try {
      const reply = await fetch('/api/pilot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, website }) })
      setState(reply.ok && reply.headers.get('content-type')?.includes('json') && (await reply.json()).ok ? 'sent' : 'failed')
    } catch { setState('failed') }
  }

  if (state === 'sent') return (
    <div ref={after} tabIndex={-1} className="border-t border-line pt-8 outline-none">
      <span className="mark" data-tone="ok">Received</span>
      <h2 className="heading mt-3">Your request is with us.</h2>
      <p className="lead mt-5 max-w-[32em]">The founding team reads every request. Replies go to {values.email.trim()}.</p>
    </div>
  )

  const [mission, link] = values.mission.split(/ (?=https:)/), cut = mission.search(/ \d+ km,/), job = mission.slice(0, cut), design = mission.slice(cut + 1)
  return (
    <form ref={form} onSubmit={submit} noValidate={live} action={`mailto:${PILOT_ADDRESS}?subject=IkirereSim%20pilot%20request`} method="post" encType="text/plain" className="grid gap-7" aria-label="Pilot request">
      {mission && (
        <div className="rounded-xl border border-line-2 bg-raised px-5 py-4">
          <h2 className="small text-ink-3">Your mission from the sandbox</h2>
          <p className="title mt-1.5">{job}</p>
          <p className="figure mt-1 text-ink-2">{design}</p>
          <p className="small mt-3 flex gap-5">
            {link && <a href={link.replace(SITE_URL, '')} className="link">Open it</a>}
            <button type="button" className="link" onClick={() => { forgetMission(); setValues({ ...values, mission: '' }) }}>Leave it out</button>
          </p>
        </div>
      )}
      <Labelled label={mission ? 'What do you need to decide about it?' : 'What decision do you need to make?'} problem={problems.decision}
        hint={mission ? 'Optional. Your mission is enough to start from.' : 'For example, whether a 6U with a 30 W array can picture three sites a day and bring every file down.'}>
        {p => <textarea {...p} {...field('decision')} rows={mission ? 3 : 5} required={!mission} maxLength={LONGEST.decision} />}
      </Labelled>
      <Labelled label="How do you answer it today?" hint="Optional. Spreadsheets, other tools, a supplier’s word, or not at all.">
        {p => <textarea {...p} {...field('today')} rows={3} maxLength={LONGEST.today} />}
      </Labelled>
      <div className="grid gap-7 sm:grid-cols-2">
        <Labelled label="Your name" problem={problems.name}>{p => <input {...p} {...field('name')} autoComplete="name" required maxLength={LONGEST.name} />}</Labelled>
        <Labelled label="Work email" problem={problems.email}>{p => <input {...p} {...field('email')} type="email" autoComplete="email" required maxLength={LONGEST.email} />}</Labelled>
        <Labelled label="Organisation" problem={problems.organisation}>{p => <input {...p} {...field('organisation')} autoComplete="organization" required maxLength={LONGEST.organisation} />}</Labelled>
        <Labelled label="When do you need the answer?">{p => <select {...p} {...field('when')}>{WHEN.map(w => <option key={w}>{w}</option>)}</select>}</Labelled>
      </div>
      <div className="unseen" aria-hidden><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" className="button solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send the request'}</button>
        <p className="small text-ink-3">It goes to the founding team by email.</p>
      </div>
      <noscript><p className="small text-ink-2">Without JavaScript the button hands your answers to your own email program. You can also write to {PILOT_ADDRESS}.</p></noscript>

      {state === 'failed' && (
        <div ref={after} tabIndex={-1} role="alert" className="rounded-xl border border-line-2 bg-raised p-6 outline-none">
          <p className="title">The form could not send this.</p>
          <p className="mt-1.5 text-ink-2">Your words are safe here. Send them to {PILOT_ADDRESS} instead.</p>
          <textarea readOnly rows={7} className="field small mt-4" aria-label="Your request" value={briefOf(values)} />
          <p className="mt-4 flex flex-wrap gap-3">
            <a className="button solid compact" href={`mailto:${PILOT_ADDRESS}?subject=${encodeURIComponent(subjectOf(values))}&body=${encodeURIComponent(briefOf(values))}`}>Open in your email</a>
            <button type="button" className="button compact" onClick={async () => { try { await navigator.clipboard.writeText(briefOf(values)); setCopied(true) } catch { setCopied(false) } }}>{copied ? 'Copied' : 'Copy the text'}</button>
          </p>
        </div>
      )}
    </form>
  )
}

export default function Contact() {
  return (
    <>
      <section className="bench" aria-label="Request a pilot">
        <PageHead title="Request an IkirereSim pilot.">Bring your mission objectives, constraints or spacecraft configuration for a scoped technical evaluation.</PageHead>
        <div className="wrap grid gap-x-20 gap-y-16 pb-[clamp(4.5rem,9vw,8.5rem)] lg:grid-cols-[1.6fr_1fr]">
          <PilotForm />
          <aside aria-labelledby="exchange">
            <h2 id="exchange" className="title">What a pilot is</h2>
            <dl className="rows mt-5">
              {PILOT.map(([name, text]) => <div key={name} className="py-5"><dt className="font-medium">{name}</dt><dd className="mt-1 text-ink-2">{text}</dd></div>)}
            </dl>
          </aside>
        </div>
      </section>

      <section className="bench sheet band" aria-labelledby="others">
        <div className="wrap">
          <h2 id="others" className="heading">Other ways to reach us</h2>
          <p className="lead mt-4 max-w-[38em]">Technical, commercial, government and investment inquiries are read directly by the founding team.</p>
          <ul className="rows mt-10">
            {OTHERS.map(([name, text, address]) => (
              <li key={name} className="grid gap-x-10 gap-y-1 py-5 lg:grid-cols-[1fr_1.7fr_12rem] lg:items-baseline">
                <h3 className="title">{name}</h3>
                <p className="text-ink-2">{text}</p>
                <a className="link justify-self-start" href={`mailto:${address}?subject=${encodeURIComponent(name === 'Anything else' ? 'Question for Ikirere' : name)}`}>{address}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
