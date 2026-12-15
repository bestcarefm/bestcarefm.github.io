'use client'

import Link from 'next/link'
import { useActionState, useMemo, useState } from 'react'
import { saveArticleAction } from '@/app/admin/actions'
import { renderMarkdown } from '@/lib/markdown'
import { CoverField } from '@/components/admin/cover-field'

type Initial = {
  slug: string
  title: string
  description: string
  date: string
  status: 'draft' | 'published'
  body: string
  cover?: string
  coverAlt?: string
}

const inputClass =
  'w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-foreground outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/20'

function toSlug(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function ArticleEditor({ mode, initial }: { mode: 'new' | 'edit'; initial: Initial }) {
  const [state, action, pending] = useActionState(saveArticleAction, undefined)
  const [title, setTitle] = useState(initial.title)
  const [slug, setSlug] = useState(initial.slug)
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [body, setBody] = useState(initial.body)
  const [tab, setTab] = useState<'write' | 'preview'>('write')

  const preview = useMemo(() => (tab === 'preview' ? renderMarkdown(body).html : ''), [tab, body])

  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="hidden" name="mode" value={mode} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm font-semibold text-muted-foreground hover:text-primary">
            {'← All articles'}
          </Link>
          <h1 className="mt-1 text-3xl font-black text-navy">{mode === 'new' ? 'New article' : 'Edit article'}</h1>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-primary px-6 py-2.5 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save article'}
        </button>
      </div>

      {state?.error ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="title" className="text-sm font-bold text-navy">
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={200}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (!slugTouched) setSlug(toSlug(e.target.value))
              }}
              className={`${inputClass} text-lg font-bold`}
            />
          </div>

          <CoverField initialCover={initial.cover} initialAlt={initial.coverAlt ?? ''} />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="description" className="text-sm font-bold text-navy">
              Summary <span className="font-normal text-muted-foreground">(shown in the archive)</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              maxLength={400}
              defaultValue={initial.description}
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span id="body-label" className="text-sm font-bold text-navy">
                Content <span className="font-normal text-muted-foreground">(Markdown — use ## and ### for the table of contents)</span>
              </span>
              <div role="tablist" aria-label="Editor mode" className="flex rounded-lg border border-border bg-card p-0.5 text-sm font-bold">
                {(['write', 'preview'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={tab === value}
                    onClick={() => setTab(value)}
                    className="rounded-md px-3 py-1 capitalize text-muted-foreground aria-selected:bg-navy aria-selected:text-navy-foreground"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              name="body"
              aria-labelledby="body-label"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={24}
              hidden={tab !== 'write'}
              className={`${inputClass} min-h-[28rem] resize-y font-mono text-sm leading-relaxed`}
              placeholder={'## Introduction\n\nStart writing your article…'}
            />
            {tab === 'preview' ? (
              <div
                className="article-body prose min-h-[28rem] max-w-none rounded-lg border border-border bg-card p-6"
                dangerouslySetInnerHTML={{ __html: preview || '<p>Nothing to preview yet.</p>' }}
              />
            ) : null}
          </div>
        </div>

        <aside className="flex flex-col gap-5 self-start rounded-lg border border-border bg-card p-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="status" className="text-sm font-bold text-navy">
              Status
            </label>
            <select id="status" name="status" defaultValue={initial.status} className={inputClass}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="date" className="text-sm font-bold text-navy">
              Publish date
            </label>
            <input id="date" name="date" type="date" required defaultValue={initial.date} className={inputClass} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="slug" className="text-sm font-bold text-navy">
              URL slug
            </label>
            <input
              id="slug"
              name="slug"
              required
              readOnly={mode === 'edit'}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={80}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(toSlug(e.target.value))
              }}
              className={`${inputClass} font-mono text-sm read-only:bg-background read-only:text-muted-foreground`}
            />
            <p className="break-all text-xs text-muted-foreground">/blog/{slug || '…'}</p>
          </div>
        </aside>
      </div>
    </form>
  )
}
