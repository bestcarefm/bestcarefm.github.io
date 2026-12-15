import type { Metadata } from 'next'
import { requireSession } from '@/lib/auth'
import { AdminShell } from '@/components/admin/admin-shell'
import { ArticleEditor } from '@/components/admin/article-editor'

export const metadata: Metadata = { title: 'New article — CMS', robots: { index: false, follow: false } }

export default async function NewArticlePage() {
  const user = await requireSession()
  return (
    <AdminShell user={user}>
      <ArticleEditor
        mode="new"
        initial={{
          slug: '',
          title: '',
          description: '',
          date: new Date().toISOString().slice(0, 10),
          status: 'draft',
          body: '',
        }}
      />
    </AdminShell>
  )
}
