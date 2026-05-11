'use client'

import { motion } from 'motion/react'
import Image from 'next/image'
import { Trash2, Copy, ExternalLink, MousePointerClick, Check } from 'lucide-react'
import { deleteBookmark, incrementClicks } from '@/app/actions/bookmarks'
import { toast } from 'sonner'
import { useTransition, useState } from 'react'
import type { Bookmark } from '@/lib/bookmarks/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const m = Math.floor(seconds / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(dateStr).toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

export function BookmarkCard({ bookmark }: { bookmark: Bookmark }) {
  const [isPending, startTransition] = useTransition()
  const [copied, setCopied] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const domain = (() => {
    try { return new URL(bookmark.url).hostname.replace('www.', '') }
    catch { return bookmark.url }
  })()

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    startTransition(async () => {
      const result = await deleteBookmark(bookmark.id)
      if (result.error) {
        toast.error(result.error)
        return
      }

      setIsDeleteDialogOpen(false)
      toast.success('Deleted')
    })
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(bookmark.url).then(() => {
      setCopied(true)
      toast.success('URL copied')
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => toast.error('Failed to copy'))
  }

  const handleOpen = () => {
    startTransition(async () => { await incrementClicks(bookmark.id) })
    window.open(bookmark.url, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px]"
        style={{
          background: 'rgba(20,20,23,0.9)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
          transition: 'border-color 150ms, box-shadow 150ms, transform 150ms',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 12px 36px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.2)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.3)'
        }}
        onClick={handleOpen}
      >
        {/* ── Body ── */}
        <div className="flex flex-1 flex-col gap-3 p-5">
          {/* Favicon + domain row */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px]"
              style={{ background: 'rgba(39,39,42,0.9)' }}
            >
              {bookmark.favicon_url ? (
                <Image
                  src={bookmark.favicon_url}
                  alt=""
                  width={36}
                  height={36}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <ExternalLink className="h-3.5 w-3.5 text-zinc-600" />
              )}
            </div>
            <span
              className="truncate rounded-full px-2.5 py-1 text-[11px] font-medium text-zinc-500"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              {domain}
            </span>
          </div>

          {/* Title */}
          <h3 className="line-clamp-2 text-[14px] font-medium leading-snug text-zinc-100">
            {bookmark.title || domain}
          </h3>
        </div>

        {/* ── Footer ── */}
        <div
          className="flex items-center gap-3 px-5 py-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          {/* Meta left */}
          <div className="flex flex-1 items-center gap-3">
            <span className="text-[11px] text-zinc-600">{timeAgo(bookmark.created_at)}</span>
            <span className="flex items-center gap-1 text-[11px] text-zinc-600">
              <MousePointerClick className="h-3 w-3" />
              {bookmark.clicks}
            </span>
          </div>

          {/* Actions right — always visible in footer, never overlap */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleCopy}
              title={copied ? 'Copied!' : 'Copy URL'}
              className="flex h-7 w-7 items-center justify-center rounded-[8px] transition-all duration-150"
              style={{ background: copied ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.05)' }}
              onMouseEnter={(e) => {
                if (!copied) e.currentTarget.style.background = 'rgba(255,255,255,0.09)'
              }}
              onMouseLeave={(e) => {
                if (!copied) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
              }}
            >
              {copied
                ? <Check className="h-3.5 w-3.5 text-violet-400" />
                : <Copy className="h-3.5 w-3.5 text-zinc-500" />
              }
            </button>

            <button
              onClick={handleDelete}
              title="Delete"
              disabled={isPending}
              className="flex h-7 w-7 items-center justify-center rounded-[8px] transition-all duration-150 disabled:opacity-40"
              style={{ background: 'rgba(255,255,255,0.05)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
            >
              <Trash2 className="h-3.5 w-3.5 text-zinc-500 transition-colors" />
            </button>
          </div>
        </div>
      </motion.div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent
          className="max-w-md border-white/10 bg-[#111114] text-zinc-100"
          showCloseButton={false}
        >
          <DialogHeader>
            <DialogTitle className="text-zinc-100">Delete bookmark?</DialogTitle>
            <DialogDescription className="text-zinc-400">
              This will permanently remove <span className="text-zinc-200">{bookmark.title || domain}</span> from your workspace.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-white/8 bg-white/2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="border-white/10 bg-transparent text-zinc-200 hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              disabled={isPending}
              className="bg-red-500 text-white hover:bg-red-400 disabled:opacity-50"
            >
              {isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
