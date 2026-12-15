import Link from 'next/link'

const links = [
  { href: '/#about', label: 'About' },
  { href: '/#services', label: 'Services' },
  { href: '/#industries', label: 'Industries' },
  { href: '/#process', label: 'Process' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#faqs', label: 'FAQs' },
  { href: '/blog', label: 'Blog' },
  { href: '/#contact', label: 'Contact' },
]

export function SiteHeader({ active = 'Blog' }: { active?: string }) {
  return (
    <header className="sticky top-0 z-50 bg-navy/95 backdrop-blur">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="text-xl font-black tracking-tight text-navy-foreground">
          Bestcare <span className="text-primary">FM</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.label === active ? 'page' : undefined}
              className="border-b-2 border-transparent py-1 text-sm font-semibold text-navy-foreground/80 transition-colors hover:border-primary hover:text-navy-foreground aria-[current=page]:border-primary aria-[current=page]:text-navy-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="tel:+254709004600"
            className="hidden rounded-lg bg-destructive px-5 py-2.5 text-sm font-bold text-destructive-foreground transition-colors hover:opacity-90 md:inline-flex"
          >
            Call Now
          </a>
          <details className="group relative md:hidden">
            <summary className="flex cursor-pointer list-none flex-col gap-1.5 p-1 [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Open menu</span>
              <span className="block h-0.5 w-6 rounded bg-navy-foreground" />
              <span className="block h-0.5 w-6 rounded bg-navy-foreground" />
              <span className="block h-0.5 w-6 rounded bg-navy-foreground" />
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="fixed inset-x-0 top-15 flex flex-col border-t border-navy-foreground/10 bg-navy-deep px-5 py-3"
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border-b border-navy-foreground/5 py-2.5 font-semibold text-navy-foreground/85 last:border-b-0 hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
              <a
                href="tel:+254709004600"
                className="mt-3 rounded-lg bg-destructive py-2.5 text-center font-bold text-destructive-foreground"
              >
                Call Now
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
