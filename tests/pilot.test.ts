/** The pilot request: what is asked for, what reaches the team, and what a sender is told when it cannot. */
import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { briefOf, POST, problemsWith, subjectOf, type PilotRequest } from '../api/pilot.ts'

const REQUEST: PilotRequest = {
  interest: 'evaluation',
  need: 'Photograph three places a day and send every picture home.', when: 'Within a month',
  name: 'A. Engineer', email: 'engineer@example.org', organisation: 'Example Space', mission: '',
}
const realFetch = globalThis.fetch, realError = console.error
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; delete process.env.RESEND_API_KEY; delete process.env.PILOT_TO })

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(new Request('https://www.ikirere.com/api/pilot', { method: 'POST', headers: { host: 'www.ikirere.com', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }))

/** Stands in for the mail service and keeps what it was given. */
function mailService(status = 200) {
  const mails: { to: string[]; reply_to: string; subject: string; text: string }[] = []
  process.env.RESEND_API_KEY = 'test'
  console.error = () => {}
  globalThis.fetch = async (_url, init) => { mails.push(JSON.parse(String(init?.body))); return Response.json({}, { status }) }
  return mails
}

test('a complete request has no problems, and each missing answer is named', () => {
  assert.deepEqual(problemsWith(REQUEST), {})
  assert.deepEqual(Object.keys(problemsWith({ ...REQUEST, need: 'yes', name: ' ', email: 'engineer@example', organisation: '' })).sort(), ['email', 'name', 'need', 'organisation'])
  assert.ok(problemsWith({ ...REQUEST, need: 'x'.repeat(4001) }).need)
})

test('a mission from the sandbox can stand in for the need, and leads the message', () => {
  const brought = { ...REQUEST, need: '', mission: 'Picture Kigali in daylight.' }
  assert.deepEqual(problemsWith(brought), {})
  const brief = briefOf({ ...brought, need: REQUEST.need })
  assert.ok(brief.indexOf('Mission from the sandbox') < brief.indexOf('In their words'))
  assert.ok(!briefOf(brought).includes('In their words'))
})

test('a request reaches the team by email, answerable to its sender', async () => {
  const mails = mailService()
  const reply = await post({ ...REQUEST, mission: 'Picture Kigali in daylight.' })
  assert.equal(reply.status, 200)
  assert.deepEqual(await reply.json(), { ok: true })
  assert.equal(mails.length, 1)
  assert.deepEqual(mails[0].to, ['research@ikirere.com'])
  assert.equal(mails[0].reply_to, REQUEST.email)
  assert.equal(mails[0].subject, 'Technical evaluation: Example Space')
  for (const said of ['Request: Technical evaluation', REQUEST.need, 'Within a month', 'Picture Kigali in daylight.']) assert.ok(mails[0].text.includes(said), said)
})

test('an unknown kind of request is read as a demo', async () => {
  const mails = mailService()
  for (const interest of ['', 'toString', 7, undefined]) assert.equal((await post({ ...REQUEST, interest })).status, 200)
  assert.ok(mails.every(m => m.subject === 'Product demo: Example Space'))
})

test('a line break in a name or an organisation cannot start a line of its own', () => {
  const forged = { ...REQUEST, name: 'A\nEmail: other@example.org', organisation: 'Example\r\nBcc: all@example.org' }
  assert.equal(subjectOf(forged).split('\n').length, 1)
  assert.equal(briefOf(forged).split('\n').filter(l => l.startsWith('Email:')).length, 1)
})

test('nothing is sent for a program, another site, or a request that is incomplete, too long or unreadable', async () => {
  const mails = mailService()
  assert.equal((await post({ ...REQUEST, website: 'https://spam.example' })).status, 200)
  assert.equal((await post(REQUEST, { origin: 'https://elsewhere.example' })).status, 403)
  assert.equal((await post({ ...REQUEST, email: 'nobody' })).status, 422)
  assert.equal((await post('x'.repeat(20_001))).status, 413)
  for (const unreadable of ['{', 'null', '"text"']) assert.equal((await post(unreadable)).status, 400)
  assert.equal(mails.length, 0)
  assert.equal((await post(REQUEST, { origin: 'https://www.ikirere.com' })).status, 200)
  assert.equal(mails.length, 1)
})

test('the sender is told when the message did not go out', async () => {
  assert.equal((await post(REQUEST)).status, 503, 'without a key')
  mailService(403)
  assert.equal((await post(REQUEST)).status, 502, 'when the mail service refuses')
  globalThis.fetch = async () => { throw new Error('offline') }
  assert.equal((await post(REQUEST)).status, 502, 'when it cannot be reached')
})
