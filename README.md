# Bookd

Smart bookmark manager built with Next.js App Router, Supabase, Tailwind CSS, and Vercel deployment in mind.

## Submission Links

- Live app: [https://bookd.dhrubo.dev](https://bookd.dhrubo.dev/)
- GitHub repo: [https://github.com/DhruboBalakSen/bookd](https://github.com/DhruboBalakSen/bookd)
- Loom walkthrough: [🔗Link](https://www.loom.com/share/c6c3ecfec6f748369f26482fbd0aca23)

## Stack

- Next.js 16 App Router
- Supabase Auth, Postgres, and Realtime
- Tailwind CSS 4
- Vercel

## Core Features

- Google OAuth login only
- Private per-user bookmarks enforced with Supabase RLS
- Add bookmarks with both URL and optional custom title
- Real-time sync across tabs with Supabase Realtime
- Delete confirmation flow to prevent accidental removal
- Responsive dashboard UI with loading, empty, and success/error states

## Supabase Auth Setup

Google authentication is handled through Supabase Auth using `signInWithOAuth({ provider: 'google' })` from the login page.

Implementation flow:

1. The user clicks the Google sign-in button on the login page.
2. Supabase starts the OAuth flow with Google.
3. Google redirects back to `/api/auth/callback`.
4. The callback route exchanges the auth code for a session.
5. Session cookies are stored through `@supabase/ssr`, and protected routes read the user with `supabase.auth.getUser()`.

Relevant files:

- [src/app/login/page.tsx](/home/turbo/Projects/bookd/src/app/login/page.tsx:109)
- [src/app/api/auth/callback/route.ts](/home/turbo/Projects/bookd/src/app/api/auth/callback/route.ts:1)
- [src/lib/supabase/server.ts](/home/turbo/Projects/bookd/src/lib/supabase/server.ts:1)
- [src/lib/supabase/proxy.ts](/home/turbo/Projects/bookd/src/lib/supabase/proxy.ts:1)

## RLS Setup

Bookmarks are private at the database layer, not just in the UI.

The `bookmarks` table includes a `user_id` column referencing `auth.users(id)`. Row Level Security is enabled, and all access is limited to the currently authenticated user via `auth.uid() = user_id`.

Policies:

- `select`: users can only read their own bookmarks
- `insert`: users can only insert rows where `user_id` equals their auth UID
- `update`: users can only update their own bookmarks
- `delete`: users can only delete their own bookmarks

Why this is correct:

- Even if a malicious client bypasses the frontend, the database will reject access to another user’s rows.
- Server actions also scope mutations by `user_id`, giving an additional application-layer safeguard on top of RLS.

Relevant files:

- [supabase/migrations/20240101000000_init.sql](/home/turbo/Projects/bookd/supabase/migrations/20240101000000_init.sql:18)
- [src/app/actions/bookmarks.ts](/home/turbo/Projects/bookd/src/app/actions/bookmarks.ts:22)

## Real-Time Sync

Real-time sync is implemented with Supabase Realtime `postgres_changes` subscriptions on the `bookmarks` table.

How it works:

- The client opens a channel scoped to the logged-in user.
- It subscribes to `INSERT`, `UPDATE`, and `DELETE` events with `filter: user_id=eq.<current user id>`.
- Incoming events update local React state immediately, so a bookmark added or deleted in one tab appears in another without a refresh.
- On component cleanup, the subscription channel is removed to avoid leaks or duplicate listeners.

Why this approach:

- Filtering by `user_id` keeps the subscription focused on the current user’s rows.
- Handling all three event types keeps the list consistent after creates, click count updates, and deletes.

Relevant file:

- [src/components/bookmarks/bookmark-list.tsx](/home/turbo/Projects/bookd/src/components/bookmarks/bookmark-list.tsx:51)

## Bonus Feature

The bonus feature is the keyboard-first bookmark search modal triggered with `Cmd/Ctrl + K`.

Why I chose it:

- Bookmark products become much more useful when retrieval is fast, not just storage.
- A command-palette style search improves daily usability without adding much friction or complexity.
- It pairs well with the app’s “workspace” positioning and makes the product feel more polished.

Relevant file:

- [src/components/bookmarks/search-modal.tsx](/home/turbo/Projects/bookd/src/components/bookmarks/search-modal.tsx:1)

## Problems I Ran Into

1. OAuth session handoff in App Router
   I needed a reliable way to exchange the Google auth code and persist the session in SSR-safe cookies. I solved this with Supabase SSR helpers plus an auth callback route.

2. Keeping the bookmark list synced across tabs
   The initial server render gave me the starting data, but I still needed live updates after hydration. I solved this by subscribing to Postgres changes and merging `INSERT`, `UPDATE`, and `DELETE` events into local state.

3. Preventing provider image rate limits
   External avatar URLs can return rate limits when loaded directly in the browser. I solved this by proxying avatar requests through an internal route with caching and graceful fallback behavior.

4. Avoiding accidental destructive actions
   Direct delete was too risky for a bookmark manager. I replaced it with a confirmation dialog before deletion.

## One Thing I’d Improve With More Time

I would add bookmark collections or tags for organization. Right now the experience is fast and polished for a flat list, but organization becomes increasingly important as the number of saved bookmarks grows.

## Local Development

1. Install dependencies.
2. Configure Supabase environment variables.
3. Run the dev server:

```bash
npm run dev
```

4. Open `http://localhost:3000`

## Environment Variables

Create a local env file with:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

You will also need to configure the Google OAuth provider and redirect URLs in Supabase for both local development and production.
