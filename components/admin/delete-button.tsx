'use client'

import { deleteArticleAction } from '@/app/admin/actions'

export function DeleteButton({ slug, title }: { slug: string; title: string }) {
  return (
    <form
      action={deleteArticleAction}
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) event.preventDefault()
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <button type="submit" className="rounded-lg px-3 py-1.5 text-sm font-bold text-destructive hover:bg-destructive/10">
        Delete
      </button>
    </form>
  )
}
