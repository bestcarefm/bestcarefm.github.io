import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Breadcrumbs } from '@/components/blog/breadcrumbs'
import { TableOfContents } from '@/components/blog/table-of-contents'
import { coverUrl, formatDate, getArticle } from '@/lib/articles'
import { readingMinutes, renderMarkdown } from '@/lib/markdown'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function getPublished(slug: string) {
  const article = await getArticle(slug)
  return article && article.status === 'published' ? article : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getPublished((await params).slug)
  if (!article) return { title: 'Article not found' }
  return {
    title: article.title,
    description: article.description || undefined,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.description,
      publishedTime: article.date,
      images: article.cover ? [{ url: coverUrl(article.cover), alt: article.coverAlt }] : undefined,
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const article = await getPublished((await params).slug)
  if (!article) notFound()

  const { html, toc } = renderMarkdown(article.body)

  return (
    <>
      <SiteHeader />
      <main className="px-5 pt-10">
        <div className="mx-auto grid max-w-2xl gap-10 xl:max-w-6xl xl:grid-cols-[1fr_42rem_1fr]">
          <article className="min-w-0 xl:col-start-2">
            <Breadcrumbs
              items={[
                { href: '/', label: 'Home' },
                { href: '/blog', label: 'Blog' },
                { label: article.title },
              ]}
            />

            <header className="mt-8 border-b border-border pb-8">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                <time dateTime={article.date}>{formatDate(article.date)}</time>
                {' · '}
                {readingMinutes(article.body)} min read
              </p>
              <h1 className="mt-3 text-balance text-3xl font-black leading-tight text-navy md:text-4xl">{article.title}</h1>
              {article.description ? (
                <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">{article.description}</p>
              ) : null}
              {article.cover ? (
                <figure className="mt-8 overflow-hidden rounded-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- served by the cover media route */}
                  <img
                    src={coverUrl(article.cover)}
                    alt={article.coverAlt ?? ''}
                    fetchPriority="high"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </figure>
              ) : null}
            </header>

            {toc.length > 0 ? (
              <div className="mt-8 xl:hidden">
                <TableOfContents items={toc} />
              </div>
            ) : null}

            <div
              className="article-body prose prose-lg mt-8 max-w-none prose-headings:font-extrabold prose-a:font-semibold prose-img:rounded-lg"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            <div className="mt-14 flex flex-col items-start gap-4 rounded-lg bg-navy p-6 text-navy-foreground sm:flex-row sm:items-center sm:justify-between">
              <p className="font-bold">Need help with your facility? Talk to the Bestcare FM team.</p>
              <Link
                href="/#contact"
                className="shrink-0 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Get a quote
              </Link>
            </div>
          </article>

          {toc.length > 0 ? (
            <aside className="hidden xl:block">
              <div className="sticky top-24">
                <TableOfContents items={toc} />
              </div>
            </aside>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
