import type { TocItem } from '@/lib/markdown'

export function TableOfContents({ items }: { items: TocItem[] }) {
  return (
    <nav aria-label="Table of contents" className="rounded-lg border border-border bg-card p-5">
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-primary">On this page</p>
      <ol className="flex flex-col gap-2 text-sm">
        {items.map((item) => (
          <li key={item.id} className={item.depth === 3 ? 'pl-4' : undefined}>
            <a
              href={`#${item.id}`}
              className={`block leading-snug transition-colors hover:text-primary ${
                item.depth === 2 ? 'font-bold text-navy' : 'text-muted-foreground'
              }`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
