# Bookd — Project Plan

> Source of truth for the Abstrabit Fullstack Engineer take-home assessment.
> Product: **Bookd** — an AI-powered bookmark workspace for modern developers.
> Stack: Next.js 16 · React 19 · Supabase · Tailwind CSS v4 · shadcn/ui · Motion · TypeScript · Vercel
> Time Budget: 72 Hours

---

# 1. Project Vision

Bookd is a modern bookmark workspace where authenticated users can:

* Save and organize bookmarks
* Search instantly
* Auto-enrich URLs with metadata
* Sync bookmarks in realtime across tabs/devices
* Manage personal knowledge privately via Row Level Security

The app focuses on:

* Fast UX
* Clean product polish
* Production-grade architecture
* Modern Next.js 16 patterns

---

# 2. Goals of the Assessment

This project is intentionally optimized to demonstrate:

### Engineering

* Modern Next.js 16 architecture
* Server Actions
* Supabase RLS
* Realtime subscriptions
* Optimistic UI
* Proper auth boundaries
* Production-ready folder structure

### Product Thinking

* Smooth onboarding
* Instant feedback
* Graceful fallbacks
* Mobile-first responsiveness
* Delightful interactions

### UI/UX

* Minimal aesthetic
* Motion-driven interactions
* Accessible components
* Fast perceived performance

---

# 3. Tech Stack

| Layer            | Technology      | Why                               |
| ---------------- | --------------- | --------------------------------- |
| Framework        | Next.js 16      | Latest App Router architecture    |
| Runtime          | React 19        | Server Components + Actions       |
| Language         | TypeScript      | Type safety                       |
| Auth + DB        | Supabase        | OAuth + Postgres + Realtime + RLS |
| Styling          | Tailwind CSS v4 | Modern utility styling            |
| UI Components    | shadcn/ui       | Accessible, composable            |
| Animations       | Motion          | Lightweight modern motion library |
| Validation       | Zod             | Runtime-safe validation           |
| Metadata Parsing | Cheerio         | HTML parsing for enrichment       |
| Deployment       | Vercel          | Optimized for Next.js             |

---

# 4. Core Features

## Authentication

* Google OAuth only
* Secure session cookies
* Protected dashboard routes

## Bookmark Management

* Add bookmark
* Delete bookmark
* Search bookmarks
* Copy bookmark URL
* Track clicks

## URL Enrichment

Automatically fetch:

* Website title
* Favicon
* Open Graph image (optional stretch goal)

## Realtime Sync

Bookmarks sync instantly across:

* Multiple tabs
* Multiple devices

## Optimistic UI

Bookmark insertion:

* Appears instantly
* Rolls back on failure

---

# 5. Folder Structure

```txt
bookd/
├── public/
│
├── src/
│   ├── app/
│   │   ├── actions/
│   │   │   └── bookmarks.ts
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── callback/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   └── enrich/
│   │   │       └── route.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   │
│   │   ├── bookmarks/
│   │   │   ├── add-bookmark-form.tsx
│   │   │   ├── bookmark-card.tsx
│   │   │   ├── bookmark-list.tsx
│   │   │   ├── delete-dialog.tsx
│   │   │   └── search-bar.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── navbar.tsx
│   │   │   └── user-menu.tsx
│   │   │
│   │   └── shared/
│   │       ├── empty-state.tsx
│   │       ├── loading-state.tsx
│   │       └── section-heading.tsx
│   │
│   ├── hooks/
│   │   ├── use-bookmarks.ts
│   │   ├── use-enrich.ts
│   │   └── use-copy.ts
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── proxy.ts
│   │   │
│   │   ├── constants/
│   │   │   └── app.ts
│   │   │
│   │   ├── validations/
│   │   │   └── bookmark.ts
│   │   │
│   │   └── utils/
│   │       ├── cn.ts
│   │       ├── format-date.ts
│   │       ├── extract-domain.ts
│   │       └── truncate.ts
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   └── middleware/
│       └── auth.ts
│
├── proxy.ts
├── components.json
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── .env.local
├── .env.example
├── package.json
└── README.md
```

# 6. Authentication Architecture

## Flow

1. User clicks “Continue with Google”
2. Supabase OAuth redirect
3. Callback exchanges auth code for session
4. Session stored in cookies
5. `proxy.ts` protects routes

---

# 7. Route Protection (`proxy.ts`)

Bookd uses `proxy.ts` instead of legacy middleware patterns.

Responsibilities:

* Refresh Supabase session
* Redirect unauthenticated users
* Redirect authenticated users away from login

### Protected Routes

```txt
/dashboard/*
```

### Public Routes

```txt
/login
/api/auth/callback
```

---

# 8. Database Schema

```sql
create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  title text not null,
  favicon_url text,
  og_image text,
  clicks integer default 0,
  created_at timestamptz default now()
);
```

Indexes:

```sql
create index bookmarks_user_idx
on public.bookmarks(user_id);

create index bookmarks_created_idx
on public.bookmarks(created_at desc);
```

---

# 9. Row Level Security (RLS)

RLS is the primary security layer.

Users:

* Can only access their own bookmarks
* Cannot spoof `user_id`
* Cannot query other users' data

Policies:

```sql
create policy "Users can view own bookmarks"
on public.bookmarks
for select
using (auth.uid() = user_id);

create policy "Users can insert own bookmarks"
on public.bookmarks
for insert
with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
on public.bookmarks
for delete
using (auth.uid() = user_id);
```

---

# 10. Server Actions

Bookd uses Server Actions instead of client-side CRUD calls.

## Why

* Smaller client bundle
* Better security boundaries
* Cleaner architecture
* More modern Next.js approach

## Example Actions

```txt
createBookmark()
deleteBookmark()
incrementClicks()
```

---

# 11. Optimistic UI

When adding a bookmark:

1. Bookmark appears instantly
2. Background request executes
3. If request fails → rollback

This creates:

* Faster perceived performance
* More native/product-quality UX

Uses:

```tsx
useOptimistic()
```

---

# 12. Realtime Architecture

Supabase Realtime listens to Postgres changes.

Bookd subscribes to:

* INSERT
* DELETE

Filtered by:

```txt
user_id
```

Realtime updates:

* New bookmark appears instantly across tabs
* Deleted bookmark disappears everywhere

Cleanup:

```tsx
supabase.removeChannel(channel)
```

Prevents:

* Memory leaks
* Duplicate websocket subscriptions

---

# 13. URL Auto-Enrichment

When a user pastes a URL:

* Fetch metadata server-side
* Extract title
* Generate favicon URL
* Optionally fetch OG image

Fallback behavior:

* Bookmark creation never fails
* User can manually edit title

---

# 14. UI Philosophy

## Design Goals

* Fast
* Minimal
* Calm
* Product-focused

## Visual Style

* Neutral backgrounds
* Violet accent color
* Subtle motion
* Soft shadows
* High readability

---

# 15. Motion Strategy

Bookd uses Motion for:

* Page transitions
* List animations
* Hover feedback
* Dialog entrances
* Empty state animations

Example:

```tsx
import { motion, AnimatePresence } from 'motion/react'
```

---

# 16. Components

## Dashboard

* Search bar
* Add bookmark form
* Bookmark list
* User menu

## Bookmark Card

Displays:

* Favicon
* Title
* Domain
* Click count
* Delete action
* Copy URL action

## Empty State

* Illustrated empty dashboard
* CTA to add first bookmark

---

# 17. Additional Product Features

## Keyboard Shortcut

```txt
Cmd + K
```

Quick focus search input.

## Copy URL Button

One-click copy interaction.

## Recently Added

Small section showing latest bookmarks.

## Open Graph Preview (Stretch Goal)

Rich preview cards using OG image.

---

# 18. Responsive Design

## Mobile

* Stacked forms
* Large tap targets
* Full-width layout

## Tablet

* Centered layout
* Comfortable spacing

## Desktop

* Maximum width container
* Spacious dashboard

---

# 19. Error Handling

## Validation

Zod schemas validate:

* URLs
* Titles

## Auth Errors

Redirect:

```txt
/login?error=auth_failed
```

## Enrichment Failures

Graceful degradation:

* No blocking UI
* No hard errors

---

# 20. Performance Considerations

## Server Components

Used wherever interactivity is unnecessary.

## Partial Prerendering Ready

Architecture is compatible with future Next.js PPR patterns.

## Reduced Client JS

Server Actions reduce hydration overhead.

## Optimistic Rendering

Improves perceived speed.

---

# 21. Deployment

## Platform

Vercel

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_APP_URL=
```

## Production Checklist

* OAuth works
* Realtime works
* RLS verified
* Mobile tested
* No console errors
* Lighthouse pass

---

# 22. README Requirements

README will include:

* Live URL
* Setup instructions
* Architecture explanation
* RLS explanation
* Realtime explanation
* Tradeoffs
* Challenges faced
* Future improvements

---

# 23. Loom Walkthrough Plan

## Demo

* Login flow
* Add bookmark
* Realtime sync
* Search
* Delete flow

## Technical Explanation

* `proxy.ts`
* Server Actions
* RLS
* Realtime subscriptions
* Optimistic UI

---

# 24. Future Improvements

| Feature               | Improvement                     |
| --------------------- | ------------------------------- |
| Search                | Full-text Postgres search       |
| Offline support       | IndexedDB sync                  |
| Bookmark organization | Tags + folders                  |
| AI                    | AI-generated bookmark summaries |
| Collaboration         | Shared collections              |
| Performance           | Cursor pagination               |
| Metadata              | Background enrichment queue     |

---

# 25. Why This Architecture

This architecture prioritizes:

* Modern Next.js patterns
* Strong security boundaries
* Product-quality UX
* Maintainability
* Fast perceived performance
* Production realism

The goal is not just to complete the assessment, but to demonstrate how a real SaaS product would be architected using current frontend/fullstack best practices.
