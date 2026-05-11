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

create index bookmarks_user_idx
on public.bookmarks(user_id);

create index bookmarks_created_idx
on public.bookmarks(created_at desc);

-- Enable RLS
alter table public.bookmarks enable row level security;

-- Policies
create policy "Users can view own bookmarks"
on public.bookmarks
for select
using (auth.uid() = user_id);

create policy "Users can insert own bookmarks"
on public.bookmarks
for insert
with check (auth.uid() = user_id);

create policy "Users can update own bookmarks"
on public.bookmarks
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
on public.bookmarks
for delete
using (auth.uid() = user_id);

-- Enable Realtime
alter publication supabase_realtime add table public.bookmarks;

-- Set replica identity to full so that realtime receives the full old record on DELETE
alter table public.bookmarks replica identity full;
