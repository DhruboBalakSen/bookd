'use client'

import { useRef, useState, useTransition } from 'react'
import { createBookmark } from '@/app/actions/bookmarks'
import { toast } from 'sonner'
import { Link2, Plus, Loader2, Type } from 'lucide-react'

export function AddBookmarkForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [isPending, startTransition] = useTransition()
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [focused, setFocused] = useState(false)
  const [titleFocused, setTitleFocused] = useState(false)

  const hasUrl = url.trim().length > 0

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!hasUrl) return

    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createBookmark(formData)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Bookmark saved')
        setUrl('')
        formRef.current?.reset()
        setTitle("")
      }
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div className="space-y-3">
        <div
          className="flex items-center gap-3 rounded-[16px] px-4 transition-all duration-150"
          style={{
            background: 'rgba(24,24,27,0.72)',
            border: focused || isPending
              ? '1px solid rgba(139,92,246,0.4)'
              : '1px solid rgba(255,255,255,0.07)',
            boxShadow: focused
              ? '0 0 0 3px rgba(139,92,246,0.08), 0 1px 2px rgba(0,0,0,0.2)'
              : '0 1px 2px rgba(0,0,0,0.2)',
          }}
        >
          <Link2
            className="h-4 w-4 shrink-0 transition-colors"
            style={{ color: isPending ? '#A78BFA' : focused ? '#8B5CF6' : '#52525b' }}
          />

          <input
            type="url"
            name="url"
            placeholder="Paste a URL to save…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            required
            disabled={isPending}
            className="h-14 flex-1 bg-transparent text-[15px] text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isPending || !hasUrl}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-30"
            style={{
              background: hasUrl && !isPending ? 'rgba(139,92,246,0.2)' : 'transparent',
              color: hasUrl && !isPending ? '#A78BFA' : '#52525b',
            }}
            onMouseEnter={(e) => {
              if (hasUrl && !isPending) e.currentTarget.style.background = 'rgba(139,92,246,0.3)'
            }}
            onMouseLeave={(e) => {
              if (hasUrl && !isPending) e.currentTarget.style.background = 'rgba(139,92,246,0.2)'
            }}
          >
            {isPending
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : <Plus className="h-4 w-4" />
            }
          </button>
        </div>

        <div
          className="flex items-center gap-3 rounded-[16px] px-4 transition-all duration-150"
          style={{
            background: 'rgba(18,18,21,0.72)',
            border: titleFocused
              ? '1px solid rgba(139,92,246,0.28)'
              : '1px solid rgba(255,255,255,0.06)',
            boxShadow: titleFocused
              ? '0 0 0 3px rgba(139,92,246,0.05), 0 1px 2px rgba(0,0,0,0.2)'
              : '0 1px 2px rgba(0,0,0,0.14)',
          }}
        >
          <Type
            className="h-4 w-4 shrink-0 transition-colors"
            style={{ color: titleFocused ? '#8B5CF6' : '#52525b' }}
          />

          <input
            type="text"
            name="title"
            placeholder="Custom title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setTitleFocused(true)}
            onBlur={() => setTitleFocused(false)}
            disabled={isPending}
            className="h-12 flex-1 bg-transparent text-[14px] text-zinc-200 placeholder-zinc-600 outline-none disabled:opacity-60"
          />
        </div>
      </div>
    </form>
  )
}
