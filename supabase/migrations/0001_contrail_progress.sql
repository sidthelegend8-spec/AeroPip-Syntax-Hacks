-- Contrail progress schema for Supabase (Postgres).
-- Guests sign in with Supabase anonymous auth; every row belongs to auth.uid() and is protected by RLS.
-- Only the publishable (anon) key is used by the app. No service-role key is needed.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 40),
  daily_goal smallint not null default 20 check (daily_goal in (10, 20, 30, 50)),
  time_zone text not null default 'UTC' check (char_length(time_zone) <= 64),
  reminders jsonb not null default '{"dailyGoal": true, "streak": true}'::jsonb,
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Immutable activity log. All XP, streaks, mastery and achievements are derived from it.
create table if not exists public.progress_events (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null check (type in ('answer.recorded', 'lesson.completed', 'practice.completed')),
  occurred_at timestamptz not null,
  day date not null,
  xp integer not null default 0 check (xp between 0 and 25),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists progress_events_user_time on public.progress_events (user_id, occurred_at);

create table if not exists public.lesson_drafts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) <= 80),
  draft jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.profiles enable row level security;
alter table public.progress_events enable row level security;
alter table public.lesson_drafts enable row level security;

create policy "profiles: owner reads" on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "profiles: owner inserts" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "profiles: owner updates" on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Events can be read, added and (for a full reset) deleted by their owner, never edited.
create policy "events: owner reads" on public.progress_events for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "events: owner inserts" on public.progress_events for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "events: owner deletes" on public.progress_events for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "drafts: owner manages" on public.lesson_drafts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
