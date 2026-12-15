import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { coverUrl, formatDate, getPublishedArticles, type Article } from '@/lib/articles'
import { readingMinutes } from '@/lib/markdown'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Articles on facility management, building maintenance, cleaning, security and more from the Bestcare FM team in Nairobi.',
  alternates: { canonical: '/blog' },
}

function groupByYear(articles: Article[]) {
  const groups = new Map<string, Article[]>()
  for (const article of articles) {
    const year = article.date.slice(0, 4)
    groups.set(year, [...(groups.get(year) ?? []), article])
  }
  return [...groups.entries()]
}

export default async function BlogArchivePage() {
  const articles = await getPublishedArticles()
  const years = groupByYear(articles)

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-navy">
          <div className="mx-auto max-w-3xl px-5 pb-14 pt-16">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-primary">The Bestcare FM Blog</p>
            <h1 className="text-balance text-4xl font-black leading-tight text-navy-foreground md:text-5xl">
              Notes on keeping buildings clean, safe and running
            </h1>
            <p className="mt-4 max-w-xl text-pretty leading-relaxed text-navy-foreground/70">
              Practical guides and field notes from our facility management teams across Nairobi and Kenya.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-5 py-12">
          {years.length === 0 ? (
            <p className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
              No articles have been published yet. Check back soon.
            </p>
          ) : (
            <div className="flex flex-col gap-12">
              {years.map(([year, items]) => (
                <section key={year} aria-labelledby={`year-${year}`} className="flex flex-col gap-4 md:flex-row md:gap-10">
                  <h2
                    id={`year-${year}`}
                    className="text-2xl font-black text-primary md:sticky md:top-24 md:w-20 md:shrink-0 md:self-start"
                  >
                    {year}
                  </h2>
                  <ol className="flex flex-1 flex-col divide-y divide-border border-y border-border">
                    {items.map((article) => (
                      <li key={article.slug}>
                        <Link
                          href={`/blog/${article.slug}`}
                          className="group flex flex-col gap-4 py-6 sm:flex-row-reverse sm:items-start sm:gap-6"
                        >
                          {article.cover ? (
                            <div className="overflow-hidden rounded-lg bg-muted sm:w-44 sm:shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element -- served by the cover media route */}
                              <img
                                src={coverUrl(article.cover)}
                                alt=""
                                loading="lazy"
                                className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                          ) : null}
                          <span className="flex flex-1 flex-col gap-1.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            <time dateTime={article.date}>{formatDate(article.date)}</time>
                            {' · '}
                            {readingMinutes(article.body)} min read
                          </span>
                          <span className="text-pretty text-xl font-extrabold leading-snug text-navy transition-colors group-hover:text-primary">
                            {article.title}
                          </span>
                          {article.description ? (
                            <span className="text-pretty leading-relaxed text-muted-foreground">{article.description}</span>
                          ) : null}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
