import { createHmac, randomBytes } from 'node:crypto'
import { isIP } from 'node:net'
import process from 'node:process'

const MAX_BYTES = 16 * 1024
const LIMIT_SCRIPT = `
local ip = tonumber(redis.call('GET', KEYS[1]) or '0')
local total = tonumber(redis.call('GET', KEYS[2]) or '0')
if ip >= 5 or total >= 20 then return 0 end
if redis.call('INCR', KEYS[1]) == 1 then redis.call('EXPIRE', KEYS[1], 600) end
if redis.call('INCR', KEYS[2]) == 1 then redis.call('EXPIRE', KEYS[2], 86400) end
return 1`

function result(status, code, headers = {}) {
  return Response.json({ accepted: status === 200, ...(code ? { code } : {}) }, {
    status, headers: { 'Cache-Control': 'no-store', ...headers },
  })
}

async function readJson(request) {
  const reader = request.body?.getReader()
  if (!reader) throw new SyntaxError('Missing body')
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let bytes = 0
  let raw = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_BYTES) {
        await reader.cancel()
        throw new RangeError('Body too large')
      }
      raw += decoder.decode(value, { stream: true })
    }
    return JSON.parse(raw + decoder.decode())
  } finally {
    reader.releaseLock()
  }
}

function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const fields = { name: 120, email: 254, website: 500, message: 3000, companyFax: 200 }
  const clean = {}
  for (const [key, max] of Object.entries(fields)) {
    const value = data[key] ?? ''
    if (typeof value !== 'string' || value.length > max) return null
    clean[key] = value.trim()
  }
  if (!clean.name || !clean.message || clean.companyFax) return null
  if (!/^[A-Za-z0-9.!#$%&'*+_=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(clean.email) || [...clean.email].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) return null
  if ([...clean.name].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) return null
  if (clean.website) {
    try {
      const url = new URL(clean.website)
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
    } catch { return null }
  }
  return clean
}

const memoryKey = randomBytes(32)
const counters = new Map()

// Synchronous check and increment before any network I/O. The daily quota
// bounds the number of active IPs, so pruning on demand needs no timer.
function allowInMemory(ipKey, totalKey) {
  const now = Date.now()
  for (const [key, counter] of counters) {
    if (counter.expires <= now) counters.delete(key)
  }
  const local = counters.get(ipKey) ?? { count: 0, expires: now + 600_000 }
  const total = counters.get(totalKey) ?? { count: 0, expires: now + 86_400_000 }
  if (local.count >= 5 || total.count >= 20) return false
  local.count++
  total.count++
  counters.set(ipKey, local)
  counters.set(totalKey, total)
  return true
}

async function allowSend(env, ip, fetcher) {
  const persistent = Boolean(env.UPSTASH_REDIS_REST_URL?.trim() && env.UPSTASH_REDIS_REST_TOKEN?.trim())
  const digest = createHmac('sha256', persistent ? env.UPSTASH_REDIS_REST_TOKEN : memoryKey).update(ip).digest('hex')
  const namespace = `outlier:contact:${env.VERCEL_ENV === 'production' ? 'production' : 'preview'}`
  const ipKey = `${namespace}:ip:${digest}`
  const totalKey = `${namespace}:all`
  if (!persistent) return allowInMemory(ipKey, totalKey)
  const response = await fetcher(env.UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', LIMIT_SCRIPT, 2, ipKey, totalKey]),
    signal: AbortSignal.timeout(3000),
  })
  if (!response.ok) throw new Error('Rate limiter unavailable')
  const { result: count } = await response.json()
  if (count !== 0 && count !== 1) throw new Error('Rate limiter invalid response')
  return count === 1
}

export async function handleContact(request, env = process.env, fetcher = fetch) {
  if (request.method !== 'POST') return result(405, 'method_not_allowed', { Allow: 'POST' })
  if (request.headers.get('origin') !== new URL(request.url).origin) return result(403, 'origin_not_allowed')
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return result(415, 'unsupported_media_type')
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return result(413, 'body_too_large')
  let data
  try { data = validate(await readJson(request)) } catch (error) {
    return result(error instanceof RangeError ? 413 : 400, 'invalid_body')
  }
  if (!data) return result(400, 'invalid_fields')
  const required = ['RESEND_API_KEY', 'CONTACT_FROM_EMAIL', 'CONTACT_TO_EMAIL']
  if (required.some(key => !env[key]?.trim())) return result(503, 'delivery_unavailable')
  // Use Vercel's protected client-IP header, rather than an arbitrary visitor-supplied header.
  const ip = request.headers.get('x-vercel-forwarded-for')?.trim()
  if (!ip || !isIP(ip)) return result(503, 'delivery_unavailable')
  try {
    if (!await allowSend(env, ip, fetcher)) return result(429, 'rate_limited')
  } catch { return result(503, 'delivery_unavailable') }
  try {
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: data.email,
        subject: 'OUTLIER — New project inquiry',
        text: `Name: ${data.name}\nEmail: ${data.email}\nWebsite: ${data.website || 'Not provided'}\n\nMessage:\n${data.message}`,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return result(502, 'delivery_not_accepted')
    const receipt = await response.json()
    if (typeof receipt.id !== 'string' || !receipt.id) return result(502, 'delivery_unconfirmed')
    return result(200)
  } catch { return result(502, 'delivery_unconfirmed') }
}

export default { fetch: request => handleContact(request) }
