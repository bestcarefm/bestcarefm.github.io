'use client'

import { useEffect, useRef, useState } from 'react'

const MAX_BYTES = 4 * 1024 * 1024
const inputClass =
  'w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-foreground outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/20'

export function CoverField({ initialCover, initialAlt }: { initialCover?: string; initialAlt: string }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [removed, setRemoved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const src = previewUrl ?? (initialCover && !removed ? `/media/covers/${initialCover}` : null)

  function onFile(file: File | undefined) {
    setError('')
    if (!file) return setPreviewUrl(null)
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > MAX_BYTES) {
      setError('Choose a JPEG, PNG or WebP image up to 4 MB.')
      if (fileRef.current) fileRef.current.value = ''
      return setPreviewUrl(null)
    }
    setRemoved(false)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function clear() {
    if (fileRef.current) fileRef.current.value = ''
    setPreviewUrl(null)
    setRemoved(true)
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1.5 text-sm font-bold text-navy">
        Cover image <span className="font-normal text-muted-foreground">(optional, wide images work best)</span>
      </legend>

      {src ? (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview or authenticated media route */}
          <img src={src} alt="" className="aspect-[16/9] w-full object-cover" />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold text-navy transition-colors hover:border-primary focus-within:ring-3 focus-within:ring-primary/20">
          {src ? 'Replace image' : 'Upload image'}
          <input
            ref={fileRef}
            type="file"
            name="cover"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
        {src ? (
          <button type="button" onClick={clear} className="text-sm font-bold text-destructive hover:underline">
            Remove cover
          </button>
        ) : null}
      </div>
      {removed ? <input type="hidden" name="removeCover" value="on" /> : null}
      {error ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}

      {src ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="coverAlt" className="text-sm font-bold text-navy">
            Image description <span className="font-normal text-muted-foreground">(alt text for screen readers)</span>
          </label>
          <input
            id="coverAlt"
            name="coverAlt"
            required
            maxLength={300}
            defaultValue={initialAlt}
            placeholder="e.g. Technician inspecting a backup generator"
            className={inputClass}
          />
        </div>
      ) : null}
    </fieldset>
  )
}
