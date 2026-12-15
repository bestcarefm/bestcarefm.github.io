import { Marked } from 'marked'

export type TocItem = { id: string; text: string; depth: 2 | 3 }

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripTags(value: string) {
  return value.replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/gi, (m) => {
    const map: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
    return map[m] ?? m
  })
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section'
  )
}

function safeUrl(href: string) {
  const trimmed = href.trim()
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed) || !/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return trimmed
  }
  return '#'
}

export function renderMarkdown(markdown: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = []
  const used = new Map<string, number>()

  const marked = new Marked({ gfm: true })
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens)
        const text = stripTags(inner)
        const base = slugify(text)
        const count = used.get(base) ?? 0
        used.set(base, count + 1)
        const id = count === 0 ? base : `${base}-${count}`
        if (depth === 2 || depth === 3) toc.push({ id, text, depth })
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`
      },
      // Raw HTML in articles is shown as text rather than executed.
      html({ text }) {
        return escapeHtml(text)
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens)
        const url = safeUrl(href)
        const external = /^https?:/i.test(url)
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : ''
        const rel = external ? ' rel="noopener noreferrer" target="_blank"' : ''
        return `<a href="${escapeHtml(url)}"${titleAttr}${rel}>${inner}</a>`
      },
      image({ href, title, text }) {
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : ''
        return `<img src="${escapeHtml(safeUrl(href))}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy" />`
      },
    },
  })

  const html = marked.parse(markdown, { async: false }) as string
  return { html, toc }
}

export function readingMinutes(markdown: string) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}
