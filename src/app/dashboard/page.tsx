import { createClient } from '@/lib/supabase/server'
import { BookmarkList } from '@/components/bookmarks/bookmark-list'
import { AddBookmarkForm } from '@/components/bookmarks/add-bookmark-form'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('*')
    .order('created_at', { ascending: false })

  const bookmarksKey = (bookmarks ?? []).map((b) => b.id).join(':')
  const firstName = user?.email?.split('@')[0] ?? 'there'

  return (
    <div className="space-y-10">
      {/* ── Page heading ── */}
      <div className="flex items-end justify-between">
        <div>
          <p className="mb-1 text-[13px] text-zinc-600">{getGreeting()},&nbsp;{firstName}</p>
          <h1 className="text-[26px] font-semibold tracking-tight text-zinc-100">
            My Workspace
          </h1>
        </div>

        {/* Realtime indicator */}
        <div
          className="flex items-center gap-2 rounded-full px-3 py-1.5"
          style={{
            background: 'rgba(16,185,129,0.07)',
            border: '1px solid rgba(16,185,129,0.15)',
          }}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-[11px] font-medium text-emerald-600">Live sync</span>
        </div>
      </div>

      {/* ── Add bookmark ── */}
      <div>
        <p className="mb-2.5 text-[12px] font-medium text-zinc-600">
          Save a bookmark
        </p>
        <AddBookmarkForm />
      </div>

      {/* ── List with stats ── */}
      <BookmarkList
        key={bookmarksKey}
        initialBookmarks={bookmarks ?? []}
        userId={user?.id ?? ''}
      />
    </div>
  )
}
