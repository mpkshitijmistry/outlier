import test from 'node:test'
import assert from 'node:assert/strict'
import { handleContact } from '../api/contact.js'

const origin = 'https://outlier.example'
const valid = { name: 'Test visitor', email: 'visitor@example.com', website: 'https://example.com', message: 'Interested in analytics.', companyFax: '' }
const env = { RESEND_API_KEY: 'mock-only', CONTACT_FROM_EMAIL: 'sender@example.com', CONTACT_TO_EMAIL: 'owner@example.com', UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 'mock-only', VERCEL_ENV: 'production' }
function req(body = valid, opts = {}) {
  const { headers, method = 'POST', raw = false } = opts
  return new Request(origin + '/api/contact', {
    method,
    headers: { 'Origin': origin, 'Content-Type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.1', ...headers },
    ...(method === 'POST' ? { body: raw ? body : JSON.stringify(body) } : {}),
  })
}
const forbiddenFetch = () => { assert.fail('Unexpected provider call') }
const mock = ({ limit = 1, resendStatus = 200, receipt = {id:'mock-id'}, redisStatus = 200 } = {}) => {
  const calls = []
  return { calls, fetcher: async (url, options) => {
    calls.push({ url, ...options })
    return url === env.UPSTASH_REDIS_REST_URL
      ? Response.json({ result: limit }, { status: redisStatus })
      : Response.json(receipt, { status: resendStatus })
  } }
}
test('accepts only provider-confirmed message, fixed recipient and visitor reply-to', async () => {
  const { calls, fetcher } = mock()
  const response = await handleContact(req({...valid, to:'attacker@example.com', from:'attacker@example.com'}), env, fetcher)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { accepted: true })
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(calls.length, 2)
  const redis = JSON.parse(calls[0].body)
  assert.equal(redis[0], 'EVAL')
  assert.ok(!redis[3].includes('192.0.2.1'))
  const email = JSON.parse(calls[1].body)
  assert.deepEqual(email.to, [env.CONTACT_TO_EMAIL])
  assert.equal(email.from, env.CONTACT_FROM_EMAIL)
  assert.equal(email.reply_to, valid.email)
  assert.equal(email.html, undefined)
})
for (const [name, request, status] of [
  ['wrong method', req(valid,{method:'GET'}), 405],
  ['cross-origin', req(valid,{headers:{Origin:'https://foreign.example'}}), 403],
  ['non-json', req(valid,{headers:{'Content-Type':'text/plain'}}), 415],
  ['malformed JSON', req('{',{raw:true}), 400],
  ['empty name', req({...valid,name:'   '}), 400],
  ['bad email', req({...valid,email:'not-an-email'}), 400],
  ['multiple addresses', req({...valid,email:'visitor@example.com,other@example.com'}), 400],
  ['header injection', req({...valid,email:'visitor@example.com\r\nBcc: x@example.com'}), 400],
  ['invalid website', req({...valid,website:'javascript:alert(1)'}), 400],
  ['filled honeypot', req({...valid,companyFax:'bot'}), 400],
  ['too long', req({...valid,message:'a'.repeat(3001)}), 400],
  ['oversized body', req(' '.repeat(17000),{raw:true}), 413],
  ['no trusted IP', req(valid,{headers:{'x-vercel-forwarded-for':'unknown'}}), 503],
]) {
  test(name, async () => {
    const response = await handleContact(request, env, forbiddenFetch)
    assert.equal(response.status,status)
    assert.equal((await response.json()).accepted,false)
  })
}
test('missing credentials fails closed', async () => {
  assert.equal((await handleContact(req(), {}, forbiddenFetch)).status, 503)
})

const memoryEnv = { ...env, UPSTASH_REDIS_REST_URL: undefined, UPSTASH_REDIS_REST_TOKEN: undefined }

test('missing or incomplete Redis settings use memory and only contact Resend', async () => {
  const { handleContact: send } = await import('../api/contact.js?optional')
  const { calls, fetcher } = mock()
  for (const settings of [memoryEnv, {...env, UPSTASH_REDIS_REST_URL: ' '}, {...env, UPSTASH_REDIS_REST_TOKEN: undefined}]) {
    assert.equal((await send(req(), settings, fetcher)).status, 200)
  }
  assert.equal(calls.length, 3)
  assert.ok(calls.every(call => call.url === 'https://api.resend.com/emails'))
})

test('memory counts simultaneous attempts including provider failures and expires per IP', async t => {
  const { handleContact: send } = await import('../api/contact.js?ip')
  let now = 0
  t.mock.method(Date, 'now', () => now)
  const { calls, fetcher } = mock({ resendStatus: 403 })
  const attempt = () => send(req(), memoryEnv, fetcher)
  const responses = await Promise.all(Array.from({length: 6}, attempt))
  assert.equal(responses.filter(r => r.status === 502).length, 5)
  assert.equal(responses.filter(r => r.status === 429).length, 1)
  now = 599_999
  assert.equal((await attempt()).status, 429)
  assert.equal(calls.length, 5)
  now++
  assert.equal((await attempt()).status, 502)
})

test('memory enforces a daily total across IPs and separates preview from production', async t => {
  const { handleContact: send } = await import('../api/contact.js?daily')
  let now = 0
  t.mock.method(Date, 'now', () => now)
  const { calls, fetcher } = mock()
  const attempt = (n, settings = memoryEnv) => send(req(valid, {
    headers: { 'x-vercel-forwarded-for': '192.0.2.' + n },
  }), settings, fetcher)
  for (let i = 1; i <= 20; i++) assert.equal((await attempt(i)).status, 200)
  assert.equal((await attempt(21)).status, 429)
  assert.equal(calls.length, 20)
  assert.equal((await attempt(21, {...memoryEnv, VERCEL_ENV: 'preview'})).status, 200)
  now = 86_399_999
  assert.equal((await attempt(21)).status, 429)
  now++
  assert.equal((await attempt(21)).status, 200)
})
test('rate limit blocks sending', async () => {
  const { calls, fetcher } = mock({limit:0})
  assert.equal((await handleContact(req(),env,fetcher)).status,429)
  assert.equal(calls.length,1)
})
test('rate limiter unavailable fails closed', async () => {
  const { calls, fetcher } = mock({redisStatus:503})
  assert.equal((await handleContact(req(),env,fetcher)).status,503)
  assert.equal(calls.length,1)
})
test('Resend rejection never claims success', async () => {
  const {fetcher} = mock({resendStatus:403})
  const response = await handleContact(req(),env,fetcher)
  assert.equal(response.status,502)
  assert.equal((await response.json()).accepted,false)
})
test('missing provider receipt never claims success', async () => {
  const {fetcher} = mock({receipt:{}})
  assert.equal((await handleContact(req(),env,fetcher)).status,502)
})
test('network error never claims success', async () => {
  const fetcher = async url => {
    if (url === env.UPSTASH_REDIS_REST_URL) return Response.json({result:1})
    throw new Error('Network error')
  }
  assert.equal((await handleContact(req(),env,fetcher)).status,502)
})
