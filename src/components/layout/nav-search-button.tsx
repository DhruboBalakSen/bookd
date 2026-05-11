'use client'

import { Search } from 'lucide-react'

export function NavSearchButton() {
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)

  return (
    <button
      onClick={() => window.dispatchEvent(new CustomEvent('bookd:search'))}
      className="flex items-center gap-2 rounded-[10px] px-3 py-1.5 text-[13px] text-zinc-500 transition-all duration-150 hover:text-zinc-300"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.07)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.11)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
      }}
    >
      <Search className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Search bookmarks</span>
      <kbd
        className="ml-1 rounded px-1.5 py-0.5 text-[10px] text-zinc-600"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {isMac ? '⌘K' : 'Ctrl K'}
      </kbd>
    </button>
  )
}
