import { readFile } from 'node:fs/promises'
import path from 'node:path'

// The marketing homepage stays a hand-written static file at the repo root
// so it keeps working on GitHub Pages; Next.js just serves it at "/".
export const dynamic = 'force-static'

export async function GET() {
  const html = await readFile(path.join(process.cwd(), 'index.html'), 'utf8')
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
