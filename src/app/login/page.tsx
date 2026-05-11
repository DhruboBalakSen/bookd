'use client'

import { motion } from 'motion/react'
import { createClient } from '@/lib/supabase/client'
import { BookmarkIcon, Copy, MousePointerClick, Trash2 } from 'lucide-react'

/* ─── Bookmark data for the card fan ─── */
const CARDS = [
  { title: 'Next.js App Router — Caching Deep Dive', domain: 'nextjs.org', favicon: 'https://www.google.com/s2/favicons?domain=nextjs.org&sz=64', clicks: 24, time: '2h ago' },
  { title: 'Supabase Realtime: Postgres Changes', domain: 'supabase.com', favicon: 'https://www.google.com/s2/favicons?domain=supabase.com&sz=64', clicks: 11, time: '1d ago' },
  { title: 'Tailwind CSS v4 — What\'s New', domain: 'tailwindcss.com', favicon: 'https://www.google.com/s2/favicons?domain=tailwindcss.com&sz=64', clicks: 38, time: '3d ago' },
  { title: 'shadcn/ui New Components Guide', domain: 'ui.shadcn.com', favicon: 'https://www.google.com/s2/favicons?domain=ui.shadcn.com&sz=64', clicks: 52, time: '5d ago' },
]

/* ─── Fan config: 4 cards, each with a z-rotation and opacity ─── */
const FAN = [
  { rotate: -14, x: -10, y: 14, z: 1, opacity: 0.28, scale: 0.93 },
  { rotate: -7,  x: -4,  y: 6,  z: 2, opacity: 0.55, scale: 0.96 },
  { rotate:  7,  x:  4,  y: 6,  z: 2, opacity: 0.55, scale: 0.96 },
  { rotate:  0,  x:  0,  y: 0,  z: 5, opacity: 1,    scale: 1    }, // front card — last in DOM = on top
]

function PreviewCard({
  card,
  isFront,
}: {
  card: (typeof CARDS)[0]
  isFront: boolean
}) {
  return (
    <div
      className="w-75 overflow-hidden rounded-[20px]"
      style={{
        background: isFront ? 'rgba(22,22,26,0.98)' : 'rgba(20,20,24,0.85)',
        border: isFront
          ? '1px solid rgba(255,255,255,0.1)'
          : '1px solid rgba(255,255,255,0.06)',
        boxShadow: isFront
          ? '0 24px 60px rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04) inset'
          : '0 8px 24px rgba(0,0,0,0.4)',
      }}
    >
      {/* Body */}
      <div className="p-5">
        <div className="flex items-start gap-3.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px]"
            style={{ background: 'rgba(39,39,42,0.9)' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={card.favicon} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="line-clamp-2 text-[14px] font-medium leading-snug"
              style={{ color: isFront ? '#F4F4F5' : '#A1A1AA' }}
            >
              {card.title}
            </p>
            <p className="mt-1 text-[12px] text-zinc-500">{card.domain}</p>
          </div>
        </div>
      </div>

      {/* Footer — only render fully on front card */}
      <div
        className="flex items-center gap-3 px-5 py-3"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        <span className="text-[11px] text-zinc-600">{card.time}</span>
        <span className="flex items-center gap-1 text-[11px] text-zinc-600">
          <MousePointerClick className="h-3 w-3" />
          {card.clicks}
        </span>
        {isFront && (
          <div className="ml-auto flex items-center gap-1">
            <div
              className="flex h-6 w-6 items-center justify-center rounded-[7px]"
              style={{ background: 'rgba(255,255,255,0.06)' }}
            >
              <Copy className="h-3 w-3 text-zinc-500" />
            </div>
            <div
              className="flex h-6 w-6 items-center justify-center rounded-[7px]"
              style={{ background: 'rgba(255,255,255,0.06)' }}
            >
              <Trash2 className="h-3 w-3 text-zinc-500" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Google icon ─── */
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

/* ─── Page ─── */
export default function LoginPage() {
  const supabase = createClient()

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/api/auth/callback` },
    })
  }

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: '#09090B' }}
    >

      {/* ══════════════════════════════════════════════
          LEFT — card fan showcase
      ══════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative hidden flex-1 flex-col items-center justify-center overflow-hidden lg:flex"
      >
        {/* Background gradient — violet bloom behind cards */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% 48%, rgba(109,40,217,0.18) 0%, transparent 70%)',
          }}
        />

        {/* Subtle grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Right-edge fade into auth panel */}
        <div
          className="pointer-events-none absolute right-0 top-0 z-10 h-full w-40"
          style={{ background: 'linear-gradient(to right, transparent, #09090B)' }}
        />
        {/* Bottom fade */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 z-10 h-40 w-full"
          style={{ background: 'linear-gradient(to bottom, transparent, #09090B)' }}
        />
        {/* Top fade */}
        <div
          className="pointer-events-none absolute left-0 top-0 z-10 h-40 w-full"
          style={{ background: 'linear-gradient(to top, transparent, #09090B)' }}
        />

        <div className="relative flex flex-col items-center gap-12">
          {/* Section label */}
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-600"
          >
            Your bookmark workspace
          </motion.p>

          {/* ── Card fan ── */}
          <div className="relative flex h-52.5 w-85 items-center justify-center">
            {FAN.map((config, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30, rotate: config.rotate * 0.5 }}
                animate={{ opacity: config.opacity, y: config.y, rotate: config.rotate }}
                transition={{
                  delay: 0.15 + i * 0.08,
                  duration: 0.55,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute"
                style={{
                  zIndex: config.z,
                  scale: config.scale,
                  x: config.x,
                }}
              >
                <PreviewCard card={CARDS[i]} isFront={i === FAN.length - 1} />
              </motion.div>
            ))}
          </div>

          {/* Tagline below the fan */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.45 }}
            className="text-center"
          >
            <p className="text-[18px] font-semibold leading-snug tracking-tight text-zinc-300">
              Every link you save.
              <br />
              <span className="text-zinc-600">Instant when you need it.</span>
            </p>
          </motion.div>

          {/* Feature chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75, duration: 0.4 }}
            className="flex items-center gap-2"
          >
            {[
              { dot: 'bg-emerald-400', label: 'Live sync' },
              { dot: 'bg-violet-400', label: '⌘K search' },
              { dot: 'bg-blue-400', label: 'Auto metadata' },
            ].map(({ dot, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                <span className="text-[11px] font-medium text-zinc-500">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* ══════════════════════════════════════════════
          RIGHT — auth panel
      ══════════════════════════════════════════════ */}
      <div
        className="relative z-20 flex w-full flex-col items-center justify-center px-8 lg:w-110 lg:shrink-0"
      >
        {/* Hairline separator */}
        <div
          className="pointer-events-none absolute left-0 top-0 hidden h-full w-px lg:block"
          style={{
            background:
              'linear-gradient(to bottom, transparent 8%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0.06) 70%, transparent 92%)',
          }}
        />

        {/* Small violet glow behind the right panel */}
        <div
          className="pointer-events-none absolute right-0 top-1/2 h-100 w-100 -translate-y-1/2 translate-x-1/2 rounded-full opacity-[0.06] blur-[80px]"
          style={{ background: 'radial-gradient(circle, #8B5CF6, transparent 65%)' }}
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="relative w-full max-w-85"
        >
          {/* Logo */}
          <div className="mb-10 flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-[12px]"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
                boxShadow: '0 0 0 1px rgba(139,92,246,0.3), 0 4px 16px rgba(139,92,246,0.25)',
              }}
            >
              <BookmarkIcon className="h-4.5 w-4.5 text-white" strokeWidth={2.2} />
            </div>
            <span className="text-[17px] font-semibold tracking-tight text-zinc-100">Bookd</span>
          </div>

          {/* Headline */}
          <div className="mb-10">
            <h1
              className="mb-3 text-[30px] font-semibold leading-[1.15] tracking-tight text-zinc-50"
              style={{ letterSpacing: '-0.02em' }}
            >
              Save links.
              <br />
              Find them fast.
            </h1>
            <p className="text-[14px] leading-relaxed text-zinc-500">
              Sign in to your workspace. Your bookmarks sync live across every tab and device.
            </p>
          </div>

          {/* Google button */}
          <button
            onClick={handleLogin}
            className="mb-4 flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-5 py-3.75 text-[15px] font-medium text-zinc-100 outline-none transition-all duration-120"
            style={{
              background: 'rgba(24,24,27,0.9)',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow:
                '0 1px 2px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.025) inset',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(39,39,42,0.95)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.16)'
              e.currentTarget.style.transform = 'translateY(-1px)'
              e.currentTarget.style.boxShadow =
                '0 8px 28px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(24,24,27,0.9)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow =
                '0 1px 2px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.025) inset'
            }}
          >
            <GoogleIcon />
            <span className="flex-1 text-left">Continue with Google</span>
            <span
              className="text-[13px] text-zinc-600"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              →
            </span>
          </button>

          {/* No-password note */}
          <p className="mb-10 text-center text-[12px] text-zinc-600">
            No password needed — one click and you&apos;re in.
          </p>

          {/* Divider */}
          <div
            className="mb-6"
            style={{ height: 1, background: 'rgba(255,255,255,0.05)' }}
          />

          {/* Trust row */}
          <div className="flex items-center justify-between">
            {[
              ['🔒', 'Private by default'],
              ['⚡', 'Realtime sync'],
              ['🛡️', 'RLS secured'],
            ].map(([icon, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="text-[11px]">{icon}</span>
                <span className="text-[11px] text-zinc-600">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
