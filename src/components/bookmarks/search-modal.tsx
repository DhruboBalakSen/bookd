'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Search, ExternalLink, Clock, MousePointerClick } from 'lucide-react'
import { incrementClicks } from '@/app/actions/bookmarks'
import type { Bookmark } from '@/lib/bookmarks/types'

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

export function SearchModal({ bookmarks }: { bookmarks: Bookmark[] }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const filtered = query.trim()
    ? bookmarks.filter((b) => {
        const q = query.toLowerCase()
        return b.title?.toLowerCase().includes(q) || b.url.toLowerCase().includes(q)
      })
    : bookmarks.slice(0, 8)

  const openBookmark = useCallback(async (bookmark: Bookmark) => {
    setOpen(false)
    setQuery('')
    await incrementClicks(bookmark.id)
    window.open(bookmark.url, '_blank', 'noopener,noreferrer')
  }, [])

  // Global Cmd+K and custom event listener
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    const handleCustom = () => setOpen(true)
    window.addEventListener('keydown', handleKey)
    window.addEventListener('bookd:search', handleCustom)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('bookd:search', handleCustom)
    }
  }, [])

  // Focus input on open, reset on close
  useEffect(() => {
    if (open) {
      setSelected(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    } else {
      setQuery('')
    }
  }, [open])

  // Arrow key + Enter + Escape navigation inside modal
  useEffect(() => {
    if (!open) return
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelected((s) => Math.min(s + 1, filtered.length - 1))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelected((s) => Math.max(s - 1, 0))
      }
      if (e.key === 'Enter' && filtered[selected]) {
        openBookmark(filtered[selected])
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [open, filtered, selected, openBookmark])

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[selected] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)' }}
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-[14%] z-50 w-full max-w-[580px] -translate-x-1/2 overflow-hidden"
            style={{
              borderRadius: 22,
              background: 'rgba(15,15,18,0.98)',
              border: '1px solid rgba(255,255,255,0.09)',
              boxShadow:
                '0 0 0 1px rgba(255,255,255,0.03) inset, 0 40px 100px rgba(0,0,0,0.8), 0 8px 32px rgba(0,0,0,0.5)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* Search input row */}
            <div
              className="flex items-center gap-3.5 px-5 py-4"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              <Search className="h-[18px] w-[18px] shrink-0 text-zinc-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelected(0) }}
                placeholder="Search bookmarks…"
                className="flex-1 bg-transparent text-[15px] text-zinc-100 placeholder-zinc-600 outline-none"
              />
              <div className="flex items-center gap-2">
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="text-[11px] text-zinc-600 transition-colors hover:text-zinc-300"
                  >
                    Clear
                  </button>
                )}
                <kbd
                  className="rounded-[6px] px-2 py-1 text-[11px] text-zinc-600"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  Esc
                </kbd>
              </div>
            </div>

            {/* Results list */}
            {filtered.length > 0 ? (
              <div ref={listRef} className="max-h-[380px] overflow-y-auto">
                {/* Section label */}
                <p className="px-5 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
                  {query ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''}` : 'Recent bookmarks'}
                </p>

                {filtered.map((b, i) => {
                  const domain = (() => { try { return new URL(b.url).hostname.replace('www.', '') } catch { return b.url } })()
                  const isSelected = i === selected

                  return (
                    <button
                      key={b.id}
                      onClick={() => openBookmark(b)}
                      onMouseEnter={() => setSelected(i)}
                      className="flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors"
                      style={{
                        background: isSelected ? 'rgba(139,92,246,0.1)' : 'transparent',
                        borderLeft: isSelected ? '2px solid #8B5CF6' : '2px solid transparent',
                      }}
                    >
                      {/* Favicon */}
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px]"
                        style={{ background: 'rgba(39,39,42,0.8)' }}
                      >
                        {b.favicon_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={b.favicon_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-[13px] font-semibold text-zinc-400">
                            {domain[0]?.toUpperCase()}
                          </span>
                        )}
                      </div>

                      {/* Text */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-zinc-100">
                          {b.title || domain}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-zinc-500">{domain}</p>
                      </div>

                      {/* Meta */}
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="flex items-center gap-1 text-[11px] text-zinc-600">
                          <MousePointerClick className="h-3 w-3" />
                          {b.clicks}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-zinc-700">
                          <Clock className="h-2.5 w-2.5" />
                          {timeAgo(b.created_at)}
                        </span>
                      </div>

                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-violet-400 transition-opacity"
                        style={{ opacity: isSelected ? 1 : 0 }}
                      />
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-14">
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-full"
                  style={{ background: 'rgba(255,255,255,0.04)' }}
                >
                  <Search className="h-5 w-5 text-zinc-600" />
                </div>
                <p className="text-[14px] font-medium text-zinc-500">No results for</p>
                <p className="mt-0.5 text-[14px] text-zinc-400">&ldquo;{query}&rdquo;</p>
              </div>
            )}

            {/* Footer keyboard hints */}
            <div
              className="flex items-center gap-5 px-5 py-3"
              style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
            >
              {[
                { key: '↑↓', label: 'Navigate' },
                { key: '↵', label: 'Open' },
                { key: 'Esc', label: 'Dismiss' },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center gap-1.5">
                  <kbd
                    className="rounded px-1.5 py-0.5 text-[10px] text-zinc-500"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    {key}
                  </kbd>
                  <span className="text-[11px] text-zinc-600">{label}</span>
                </div>
              ))}
              <span className="ml-auto text-[11px] text-zinc-700">
                {bookmarks.length} saved
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
