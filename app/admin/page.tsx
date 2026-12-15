import type { Metadata } from 'next'
import Link from 'next/link'
import { requireSession } from '@/lib/auth'
import { formatDate, getArticles } from '@/lib/articles'
import { AdminShell } from '@/components/admin/admin-shell'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Articles — CMS', robots: { index: false, follow: false } }

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireSession()
  const [{ saved }, articles] = await Promise.all([searchParams, getArticles()])

  return (
    <AdminShell user={user}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-navy">Articles</h1>
          <p className="mt-1 text-muted-foreground">
            {articles.length} {articles.length === 1 ? 'article' : 'articles'}, stored as Markdown.
          </p>
        </div>
        <Link
          href="/admin/new"
          className="rounded-lg bg-primary px-5 py-2.5 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          New article
        </Link>
      </div>

      {saved ? (
        <p role="status" className="mt-6 rounded-lg bg-primary-soft px-4 py-3 text-sm font-semibold text-primary-hover">
          Saved{' '}
          <Link href={`/blog/${saved}`} className="underline">
            /blog/{saved}
          </Link>
        </p>
      ) : null}

      {articles.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border bg-card p-10 text-center">
          <p className="font-bold text-navy">No articles yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Write your first article to start the blog.</p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {articles.map((article) => (
            <li key={article.slug} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${
                      article.status === 'published' ? 'bg-primary-soft text-primary-hover' : 'bg-background text-muted-foreground'
                    }`}
                  >
                    {article.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDate(article.date)}</span>
                </div>
                <p className="mt-1 truncate font-extrabold text-navy">{article.title}</p>
                <p className="truncate text-sm text-muted-foreground">/blog/{article.slug}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {article.status === 'published' ? (
                  <Link href={`/blog/${article.slug}`} className="rounded-lg px-3 py-1.5 text-sm font-bold text-muted-foreground hover:text-navy">
                    View
                  </Link>
                ) : null}
                <Link
                  href={`/admin/edit/${article.slug}`}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-navy hover:border-primary"
                >
                  Edit
                </Link>
                <DeleteButton slug={article.slug} title={article.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  )
}
