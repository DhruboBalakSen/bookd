import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Toaster } from '@/components/ui/sonner'
import { UserMenu } from '@/components/layout/user-menu'
import { BookmarkIcon } from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const userMetadata = user.user_metadata as Record<string, unknown> | undefined
  const avatarUrl =
    typeof userMetadata?.avatar_url === 'string'
      ? userMetadata.avatar_url
      : typeof userMetadata?.picture === 'string'
        ? userMetadata.picture
        : undefined

  return (
    <div className="flex min-h-screen flex-col" style={{ background: '#09090B' }}>
      {/* ── Navbar ── */}
      <header
        className="sticky top-0 z-40 w-full"
        style={{
          background: 'rgba(9,9,11,0.88)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-[9px]"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
                boxShadow: '0 0 0 1px rgba(139,92,246,0.3), 0 2px 8px rgba(139,92,246,0.2)',
              }}
            >
              <BookmarkIcon className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-100">Bookd</span>
          </div>

          {/* User menu */}
          <UserMenu email={user.email!} avatarUrl={avatarUrl} />
        </div>
      </header>

      {/* ── Page content ── */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        {children}
      </main>

      <footer
        className="mx-auto flex w-full max-w-5xl items-center justify-center px-5 pb-8 text-sm text-zinc-500"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
      >
        <p className="pt-6">
          Created by{' '}
          <a
            href="https://dhrubo.dev"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-300 transition-colors hover:text-white"
          >
            dhrubo
          </a>
        </p>
      </footer>

      <Toaster />
    </div>
  )
}
