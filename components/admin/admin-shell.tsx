import Link from 'next/link'
import { logoutAction } from '@/app/admin/actions'

export function AdminShell({ user, children }: { user: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="bg-navy">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-black text-navy-foreground">
              Bestcare <span className="text-primary">FM</span>
              <span className="ml-2 rounded bg-navy-foreground/10 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-navy-foreground/80">
                CMS
              </span>
            </Link>
            <Link href="/blog" className="hidden text-sm font-semibold text-navy-foreground/75 hover:text-navy-foreground sm:inline">
              View blog
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-navy-foreground/70 sm:inline">Signed in as {user}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg border border-navy-foreground/30 px-3 py-1.5 text-sm font-bold text-navy-foreground transition-colors hover:bg-navy-foreground/10"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
    </div>
  )
}
