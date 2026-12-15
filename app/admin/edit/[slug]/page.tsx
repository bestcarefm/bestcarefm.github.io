import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireSession } from '@/lib/auth'
import { getArticle } from '@/lib/articles'
import { AdminShell } from '@/components/admin/admin-shell'
import { ArticleEditor } from '@/components/admin/article-editor'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Edit article — CMS', robots: { index: false, follow: false } }

export default async function EditArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireSession()
  const article = await getArticle((await params).slug)
  if (!article) notFound()

  return (
    <AdminShell user={user}>
      <ArticleEditor mode="edit" initial={article} />
    </AdminShell>
  )
}
