/**
 * A request for a demo, an evaluation, a licence or a partnership: what it must contain, how it reads, and the function that sends it to the team by email.
 * The form on /contact uses the first two, so the page and the server hold a request to the same rules.
 *
 * Sending goes through Resend and is off until the project has a key. Without one the form says plainly that it could not
 * send, and hands visitors their own words to send by email.
 *   RESEND_API_KEY  the key
 *   PILOT_FROM      a sender on a domain verified with Resend, by default pilot@ikirere.com
 *   PILOT_TO        where requests go, by default research@ikirere.com
 */
declare const process: { env: Record<string, string | undefined> }

export const PILOT_ADDRESS = 'research@ikirere.com'

/** What a visitor can ask for, and the words the page and the email use for it. */
export const INTERESTS = { demo: 'Product demo', evaluation: 'Technical evaluation', licensing: 'Enterprise licensing', partnership: 'Partnership' } as const
export type Interest = keyof typeof INTERESTS
export const isInterest = (text: unknown): text is Interest => typeof text === 'string' && Object.hasOwn(INTERESTS, text)

export interface PilotRequest {
  interest: Interest

  /** The mission in a sentence or two, or what the sender needs to know about the one they brought. */
  need: string
  when: string
  name: string
  email: string
  organisation: string
  /** The mission carried over from the sandbox, in words, or nothing. It can stand in for the need. */
  mission: string
}
/** The answers in the sender's own words. */
export type Field = Exclude<keyof PilotRequest, 'interest'>

export const LONGEST: Record<Field, number> = {
  need: 4000, when: 60, name: 120, email: 200, organisation: 160, mission: 700,
}

/** What is wrong with a request, field by field, in words for the person who wrote it. Empty when it can be sent. */
export function problemsWith(r: PilotRequest) {
  const problems: Partial<Record<Field, string>> = {}
  if (r.need.trim().length < 10 && !r.mission.trim()) problems.need = 'Give us a sentence to start from.'
  if (!r.name.trim()) problems.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email.trim())) problems.email = 'Enter an email address we can answer.'
  if (!r.organisation.trim()) problems.organisation = 'Enter the organisation this is for.'
  for (const field of Object.keys(LONGEST) as Field[]) {
    if (r[field].length > LONGEST[field]) problems[field] = `Shorten this to ${LONGEST[field].toLocaleString('en')} characters.`
  }
  return problems
}

/** One line, so that nothing typed into a field can pass for a line of its own. */
const line = (text: string) => text.replace(/\s+/g, ' ').trim()

export const subjectOf = (r: PilotRequest) => `${INTERESTS[r.interest]}: ${line(r.organisation) || line(r.name) || 'no name given'}`
export const briefOf = (r: PilotRequest) => [
  `Request: ${INTERESTS[r.interest]}`,
  `From: ${line(r.name)}, ${line(r.organisation)}`,
  `Email: ${line(r.email)}`,
  `Timeline: ${line(r.when)}`,
  r.mission.trim() && `\nMission from the sandbox\n${line(r.mission)}`,
  r.need.trim() && `\nIn their words\n${r.need.trim()}`,
].filter(Boolean).join('\n')

const answer = (status: number, body: object) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request) {
  const origin = request.headers.get('origin'), host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (origin && URL.canParse(origin) && new URL(origin).host !== host) return answer(403, { error: 'Other sites cannot send this form.' })

  const text = await request.text()
  if (text.length > 20_000) return answer(413, { error: 'The request is too long.' })
  let sent: unknown
  try { sent = JSON.parse(text) } catch { return answer(400, { error: 'The request could not be read.' }) }
  if (typeof sent !== 'object' || sent === null) return answer(400, { error: 'The request could not be read.' })
  const values = sent as Record<string, unknown>

  // A field no person can see. Only a program fills it in, and it is told that all went well.
  if (values.website) return answer(200, { ok: true })

  const pilot = { interest: isInterest(values.interest) ? values.interest : 'demo', ...Object.fromEntries(Object.keys(LONGEST).map(f => [f, typeof values[f] === 'string' ? values[f] : ''])) } as PilotRequest
  const problems = problemsWith(pilot)
  if (Object.keys(problems).length) return answer(422, { problems })

  const key = process.env.RESEND_API_KEY
  if (!key) return answer(503, { error: 'Sending is not set up.' })
  try {
    const mail = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.PILOT_FROM ?? 'Ikirere website <pilot@ikirere.com>', to: [process.env.PILOT_TO ?? PILOT_ADDRESS],
        reply_to: pilot.email.trim(), subject: subjectOf(pilot), text: briefOf(pilot),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (mail.ok) return answer(200, { ok: true })
    console.error('Resend refused a pilot request', mail.status, await mail.text())
  } catch (error) { console.error('Resend could not be reached', error) }
  return answer(502, { error: 'The mail service did not accept the request.' })
}
