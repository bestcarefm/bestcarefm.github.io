import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-navy-deep text-navy-foreground/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm md:flex-row">
        <p>
          {'© '}
          {new Date().getFullYear()} Bestcare FM. Mpaka Plaza, Westlands, Nairobi.
        </p>
        <div className="flex gap-5">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <Link href="/blog" className="hover:text-primary">
            Blog
          </Link>
          <Link href="/#contact" className="hover:text-primary">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  )
}
