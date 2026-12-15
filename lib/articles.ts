import 'server-only'
import { del, get, list, put } from '@vercel/blob'
import matter from 'gray-matter'

const PREFIX = 'articles/'
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type ArticleStatus = 'draft' | 'published'

export type ArticleMeta = {
  slug: string
  title: string
  description: string
  date: string
  status: ArticleStatus
  cover?: string
  coverAlt?: string
}

export type Article = ArticleMeta & { body: string }

const COVER_PREFIX = 'covers/'
export const COVER_NAME_PATTERN = /^[a-f0-9-]{36}\.(jpg|png|webp)$/
export const COVER_MAX_BYTES = 4 * 1024 * 1024

const COVER_TYPES: Record<string, { ext: 'jpg' | 'png' | 'webp'; magic: (b: Uint8Array) => boolean }> = {
  'image/jpeg': { ext: 'jpg', magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: 'png', magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  'image/webp': {
    ext: 'webp',
    magic: (b) =>
      String.fromCharCode(b[0], b[1], b[2], b[3]) === 'RIFF' && String.fromCharCode(b[8], b[9], b[10], b[11]) === 'WEBP',
  },
}

export const COVER_CONTENT_TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

export function coverUrl(name: string) {
  return `/media/covers/${name}`
}

export async function uploadCover(file: File): Promise<string | { error: string }> {
  const type = COVER_TYPES[file.type]
  if (!type) return { error: 'Cover images must be JPEG, PNG or WebP.' }
  if (file.size === 0 || file.size > COVER_MAX_BYTES) return { error: 'Cover images must be 4 MB or smaller.' }
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!type.magic(bytes)) return { error: 'That file does not look like a valid image.' }

  const name = `${crypto.randomUUID()}.${type.ext}`
  await put(`${COVER_PREFIX}${name}`, Buffer.from(bytes), {
    access: 'private',
    contentType: file.type,
    addRandomSuffix: false,
    allowOverwrite: false,
  })
  return name
}

export async function deleteCover(name: string | undefined) {
  if (!name || !COVER_NAME_PATTERN.test(name)) return
  try {
    await del(`${COVER_PREFIX}${name}`)
  } catch (error) {
    console.error('Failed to delete cover', error)
  }
}

export async function getCover(name: string, ifNoneMatch?: string) {
  if (!COVER_NAME_PATTERN.test(name)) return null
  return get(`${COVER_PREFIX}${name}`, { access: 'private', ifNoneMatch })
}

const matterOptions = {
  engines: {
    javascript: () => {
      throw new Error('JavaScript front matter is not allowed')
    },
  },
}

export function isValidSlug(slug: string) {
  return slug.length > 0 && slug.length <= 80 && SLUG_PATTERN.test(slug)
}

function pathFor(slug: string) {
  return `${PREFIX}${slug}.md`
}

function normalizeDate(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  return new Date().toISOString().slice(0, 10)
}

function parse(slug: string, source: string): Article {
  const { data, content } = matter(source, matterOptions)
  return {
    slug,
    title: typeof data.title === 'string' && data.title ? data.title : slug,
    description: typeof data.description === 'string' ? data.description : '',
    date: normalizeDate(data.date),
    status: data.status === 'published' ? 'published' : 'draft',
    cover: typeof data.cover === 'string' && COVER_NAME_PATTERN.test(data.cover) ? data.cover : undefined,
    coverAlt: typeof data.coverAlt === 'string' ? data.coverAlt : undefined,
    body: content.replace(/^\n+/, ''),
  }
}

async function readText(pathname: string) {
  const result = await get(pathname, { access: 'private', useCache: false })
  if (!result || result.statusCode !== 200) return null
  return new Response(result.stream).text()
}

export async function getArticle(slug: string): Promise<Article | null> {
  if (!isValidSlug(slug)) return null
  const text = await readText(pathFor(slug))
  return text === null ? null : parse(slug, text)
}

export async function getArticles(): Promise<Article[]> {
  const pathnames: string[] = []
  let cursor: string | undefined
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 })
    pathnames.push(...page.blobs.map((b) => b.pathname))
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)

  const articles = await Promise.all(
    pathnames
      .filter((p) => p.endsWith('.md'))
      .map(async (p) => {
        const slug = p.slice(PREFIX.length, -3)
        if (!isValidSlug(slug)) return null
        const text = await readText(p)
        return text === null ? null : parse(slug, text)
      }),
  )

  return articles
    .filter((a): a is Article => a !== null)
    .sort((a, b) => (a.date === b.date ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date)))
}

export async function getPublishedArticles() {
  return (await getArticles()).filter((a) => a.status === 'published')
}

export async function saveArticle(article: Article) {
  const { body, slug, cover, coverAlt, ...rest } = article
  const meta = { ...rest, ...(cover ? { cover, coverAlt: coverAlt ?? '' } : {}) }
  const source = matter.stringify(body.endsWith('\n') ? body : `${body}\n`, meta)
  await put(pathFor(slug), source, {
    access: 'private',
    contentType: 'text/markdown; charset=utf-8',
    addRandomSuffix: false,
    allowOverwrite: true,
  })
}

export async function deleteArticle(slug: string) {
  if (!isValidSlug(slug)) return
  const existing = await getArticle(slug)
  await del(pathFor(slug))
  await deleteCover(existing?.cover)
}

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
