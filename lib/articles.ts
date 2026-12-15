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
}

export type Article = ArticleMeta & { body: string }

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
  const { body, slug, ...meta } = article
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
  await del(pathFor(slug))
}

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
