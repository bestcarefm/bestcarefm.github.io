import 'server-only'
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const CMS_USERNAME = 'Wachira'
// scrypt(N=16384, r=8, p=1) hash of the CMS password, stored as "salt:hash".
// The plain password is never kept in source because this repository is public.
const CMS_PASSWORD_HASH =
  'e98ed020d9dc13078b00cdd78b814fc0:7f00106b240f8a9d7eea9b12a25ce3842a2553be412b9c1fb70510ca55c9bc3cd7ab71eac73179bc9c03e84a090eaef806dc6c9fee70860453c3c44652ba2954'

const SESSION_COOKIE = 'bcfm_cms_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12

function sessionKey(): Buffer | null {
  // Derived from the server-only Blob token so no extra secret needs configuring.
  const root = process.env.BLOB_READ_WRITE_TOKEN
  if (!root) return null
  return createHmac('sha256', root).update('bestcarefm-cms-session-v1').digest()
}

function sign(payload: string, key: Buffer) {
  return createHmac('sha256', key).update(payload).digest('base64url')
}

function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b)
}

export function verifyCredentials(username: string, password: string) {
  const [salt, expected] = CMS_PASSWORD_HASH.split(':')
  const actual = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 })
  const passwordOk = safeEqual(actual, Buffer.from(expected, 'hex'))
  const userOk = safeEqual(Buffer.from(username), Buffer.from(CMS_USERNAME))
  return passwordOk && userOk
}

export async function createSession() {
  const key = sessionKey()
  if (!key) throw new Error('CMS is not configured: BLOB_READ_WRITE_TOKEN is missing.')
  const payload = Buffer.from(
    JSON.stringify({ u: CMS_USERNAME, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  ).toString('base64url')
  const jar = await cookies()
  jar.set(SESSION_COOKIE, `${payload}.${sign(payload, key)}`, {
    httpOnly: true,
    secure: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'none',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function destroySession() {
  const jar = await cookies()
  jar.delete(SESSION_COOKIE)
}

export async function getSessionUser(): Promise<string | null> {
  const key = sessionKey()
  if (!key) return null
  const raw = (await cookies()).get(SESSION_COOKIE)?.value
  if (!raw) return null
  const [payload, signature] = raw.split('.')
  if (!payload || !signature) return null
  if (!safeEqual(Buffer.from(signature), Buffer.from(sign(payload, key)))) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (data.u !== CMS_USERNAME || typeof data.exp !== 'number') return null
    if (data.exp < Math.floor(Date.now() / 1000)) return null
    return data.u
  } catch {
    return null
  }
}

export async function requireSession() {
  const user = await getSessionUser()
  if (!user) redirect('/admin/login')
  return user
}
