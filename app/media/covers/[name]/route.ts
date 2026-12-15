import { COVER_CONTENT_TYPES, getCover } from '@/lib/articles'

const CACHE = 'public, max-age=31536000, immutable'

export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  try {
    const result = await getCover(name, request.headers.get('if-none-match') ?? undefined)
    if (!result) return new Response('Not found', { status: 404 })

    if (result.statusCode === 304) {
      return new Response(null, { status: 304, headers: { ETag: result.blob.etag, 'Cache-Control': CACHE } })
    }

    const ext = name.split('.').pop() ?? ''
    return new Response(result.stream, {
      headers: {
        'Content-Type': COVER_CONTENT_TYPES[ext] ?? 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        ETag: result.blob.etag,
        'Cache-Control': CACHE,
      },
    })
  } catch (error) {
    console.error('Failed to serve cover', error)
    return new Response('Not found', { status: 404 })
  }
}
