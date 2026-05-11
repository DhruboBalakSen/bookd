'use client'

import { BookmarkCard } from '@/components/bookmarks/bookmark-card'
import { SearchModal } from '@/components/bookmarks/search-modal'
import { motion, AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { BookmarkIcon, MousePointerClick, Search } from 'lucide-react'
import type { Bookmark } from '@/lib/bookmarks/types'

function StatChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div
      className="flex items-center gap-2.5 rounded-[14px] px-4 py-3"
      style={{
        background: 'rgba(24,24,27,0.72)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div
        className="flex h-8 w-8 items-center justify-center rounded-[10px]"
        style={{ background: 'rgba(139,92,246,0.1)' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-[18px] font-semibold leading-none text-zinc-100">{value}</p>
        <p className="mt-0.5 text-[11px] text-zinc-600">{label}</p>
      </div>
    </div>
  )
}

export function BookmarkList({
  initialBookmarks,
  userId,
}: {
  initialBookmarks: Bookmark[]
  userId: string
}) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)

  useEffect(() => {
    if (!userId) return
    const supabase = createClient()
    const channel = supabase
      .channel(`realtime:bookmarks:${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bookmarks', filter: `user_id=eq.${userId}` },
        (payload) => {
          setBookmarks((cur) => {
            const next = payload.new as Bookmark
            return cur.some((b) => b.id === next.id) ? cur : [next, ...cur]
          })
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'bookmarks', filter: `user_id=eq.${userId}` },
        (payload) => setBookmarks((cur) => cur.filter((b) => b.id !== payload.old.id))
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'bookmarks', filter: `user_id=eq.${userId}` },
        (payload) =>
          setBookmarks((cur) =>
            cur.map((b) => (b.id === payload.new.id ? (payload.new as Bookmark) : b))
          )
      )
      .subscribe()
    return () => { void supabase.removeChannel(channel) }
  }, [userId])
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)
  const totalClicks = bookmarks.reduce((s, b) => s + (b.clicks ?? 0), 0)
  const todayCount = bookmarks.filter(
    (b) => new Date(b.created_at).toDateString() === new Date().toDateString()
  ).length

  return (
    <div className="space-y-8">
      {/* Cmd+K palette */}
      <SearchModal bookmarks={bookmarks} />

      {/* ── Stats row ── */}
      <div className="grid grid-cols-3 gap-3">
        <StatChip
          icon={<BookmarkIcon className="h-4 w-4 text-violet-400" strokeWidth={2} />}
          value={bookmarks.length}
          label="Saved"
        />
        <StatChip
          icon={<MousePointerClick className="h-4 w-4 text-violet-400" />}
          value={totalClicks}
          label="Total clicks"
        />
        <StatChip
          icon={
            <svg className="h-4 w-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          }
          value={todayCount}
          label="Added today"
        />
      </div>

      {/* ── Section header ── */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[15px] font-semibold text-zinc-100">All Bookmarks</h2>
            {bookmarks.length > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-medium text-zinc-500"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                {bookmarks.length}
              </span>
            )}
          </div>

          <button
            onClick={() => window.dispatchEvent(new CustomEvent('bookd:search'))}
            className="flex items-center gap-2 rounded-[10px] px-3 py-1.5 text-[12px] text-zinc-500 transition-colors hover:text-zinc-300"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd
              className="ml-0.5 rounded px-1.5 py-0.5 text-[10px] text-zinc-700"
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              {isMac ? '⌘ + K' : 'Ctrl + K'}
            </kbd>
          </button>
        </div>
        <div className="mt-4" style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
      </div>

      {/* ── Grid / empty state ── */}
      <AnimatePresence mode="wait">
        {bookmarks.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center justify-center py-28 text-center"
          >
            <div
              className="mb-5 flex h-16 w-16 items-center justify-center rounded-[20px]"
              style={{
                background: 'rgba(139,92,246,0.08)',
                border: '1px solid rgba(139,92,246,0.14)',
                boxShadow: '0 0 32px rgba(139,92,246,0.06)',
              }}
            >
              <BookmarkIcon className="h-7 w-7 text-violet-500" strokeWidth={1.5} />
            </div>
            <p className="text-[16px] font-semibold text-zinc-300">Nothing saved yet</p>
            <p className="mt-2 max-w-70 text-[13px] leading-relaxed text-zinc-600">
              Paste any URL in the bar above. Bookd fetches the title, saves it as a card, and syncs it live across all your tabs.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {bookmarks.map((b) => (
                <BookmarkCard key={b.id} bookmark={b} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
