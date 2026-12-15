import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth'
import { LoginForm } from '@/components/admin/login-form'

export const metadata: Metadata = { title: 'CMS sign in', robots: { index: false, follow: false } }

export default async function LoginPage() {
  if (await getSessionUser()) redirect('/admin')

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy px-5 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 block text-center text-2xl font-black text-navy-foreground">
          Bestcare <span className="text-primary">FM</span>
        </Link>
        <div className="rounded-lg bg-card p-8 shadow-xl">
          <h1 className="text-xl font-black text-navy">Sign in to the blog CMS</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Write and publish articles for the Bestcare FM blog.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
