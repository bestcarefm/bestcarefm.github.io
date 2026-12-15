'use server'

import { redirect } from 'next/navigation'
import { createSession, destroySession, getSessionUser, verifyCredentials } from '@/lib/auth'
import {
  deleteArticle,
  deleteCover,
  getArticle,
  isValidSlug,
  saveArticle,
  uploadCover,
  type ArticleStatus,
} from '@/lib/articles'

export type FormState = { error?: string } | undefined

function field(formData: FormData, name: string, max: number) {
  const value = formData.get(name)
  if (typeof value !== 'string') return ''
  return value.slice(0, max)
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const username = field(formData, 'username', 100).trim()
  const password = field(formData, 'password', 200)
  if (!username || !password || !verifyCredentials(username, password)) {
    await new Promise((resolve) => setTimeout(resolve, 600))
    return { error: 'Incorrect username or password.' }
  }
  await createSession()
  redirect('/admin')
}

export async function logoutAction() {
  await destroySession()
  redirect('/admin/login')
}

export async function saveArticleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await getSessionUser())) redirect('/admin/login')

  const mode = field(formData, 'mode', 10) === 'edit' ? 'edit' : 'new'
  const slug = field(formData, 'slug', 100).trim()
  const title = field(formData, 'title', 200).trim()
  const description = field(formData, 'description', 400).trim()
  const date = field(formData, 'date', 10)
  const status: ArticleStatus = field(formData, 'status', 20) === 'published' ? 'published' : 'draft'
  const body = field(formData, 'body', 200_000)

  if (!title) return { error: 'Please add a title.' }
  if (!isValidSlug(slug)) return { error: 'The URL slug may only contain lowercase letters, numbers and dashes.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return { error: 'Please choose a valid date.' }
  if (!body.trim()) return { error: 'The article body is empty.' }

  const existing = await getArticle(slug)
  if (mode === 'new' && existing) return { error: 'An article with this slug already exists. Choose another slug.' }
  if (mode === 'edit' && !existing) return { error: 'This article no longer exists.' }

  const coverAlt = field(formData, 'coverAlt', 300).trim()
  const removeCover = formData.get('removeCover') === 'on'
  const coverFile = formData.get('cover')
  const hasNewCover = coverFile instanceof File && coverFile.size > 0

  let cover = removeCover ? undefined : existing?.cover
  let uploaded: string | undefined
  try {
    if (hasNewCover) {
      const result = await uploadCover(coverFile)
      if (typeof result !== 'string') return result
      uploaded = result
      cover = result
    }
    if (cover && !coverAlt) {
      await deleteCover(uploaded)
      return { error: 'Please describe the cover image (alt text) for screen readers.' }
    }
    await saveArticle({ slug, title, description, date, status, body, cover, coverAlt: cover ? coverAlt : undefined })
  } catch (error) {
    console.error('Failed to save article', error)
    await deleteCover(uploaded)
    return { error: 'Saving failed. Please try again.' }
  }
  if (existing?.cover && existing.cover !== cover) await deleteCover(existing.cover)
  redirect(`/admin?saved=${encodeURIComponent(slug)}`)
}

export async function deleteArticleAction(formData: FormData) {
  if (!(await getSessionUser())) redirect('/admin/login')
  const slug = field(formData, 'slug', 100)
  if (isValidSlug(slug)) await deleteArticle(slug)
  redirect('/admin')
}
