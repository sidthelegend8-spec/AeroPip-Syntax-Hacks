-- PilotPip on Neon: learners' progress, plus reports and feedback.
--
-- Only our own server reaches these tables (src/lib/server). Row security is on with no policies, so if Neon's Data API
-- is ever switched on, nothing here can be read or changed through it.
-- Accounts live in neon_auth."user", which Neon manages. Deleting one deletes that learner's rows below.

create table public.profiles (
  user_id uuid primary key references neon_auth."user" (id) on delete cascade,
  profile jsonb not null check (jsonb_typeof(profile) = 'object' and octet_length(profile::text) <= 2000),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Settings of each signed-in learner: display name, daily goal, time zone, reminders.';

-- One row for each answer, finished lesson and practice session. XP, streaks and mastery are worked out from these.
create table public.progress_events (
  user_id uuid not null references neon_auth."user" (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 80),
  seq bigint generated always as identity,
  event jsonb not null check (
    jsonb_typeof(event) = 'object'
    and octet_length(event::text) <= 8000
    and event ->> 'type' in ('answer.recorded', 'lesson.completed', 'practice.completed')
    and coalesce((event ->> 'xp')::numeric, 0) between 0 and 25
  ),
  primary key (user_id, id)
);
comment on column public.progress_events.seq is 'Order of arrival, so a device can ask only for what it has not seen.';
create index progress_events_arrival on public.progress_events (user_id, seq);

create table public.lesson_drafts (
  user_id uuid not null references neon_auth."user" (id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) between 1 and 80),
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and octet_length(draft::text) <= 8000),
  updated_at timestamptz not null,
  primary key (user_id, lesson_id)
);
comment on table public.lesson_drafts is 'Lessons a learner has started but not finished.';

create table public.reports (
  id bigint generated always as identity primary key,
  sent_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'fixing', 'done')),
  kind text not null check (kind in ('question', 'bug', 'idea')),
  reason text not null check (char_length(reason) between 1 and 60),
  note text not null default '' check (char_length(note) <= 500),
  about text not null check (char_length(about) between 1 and 160),
  question text check (char_length(question) <= 600),
  question_id text check (char_length(question_id) <= 120),
  page text not null check (char_length(page) between 1 and 200),
  device text not null default '' check (char_length(device) <= 120)
);
comment on table public.reports is 'Reports and feedback from PilotPip. Set status to fixing or done as you go. Deleted after 12 months.';
create index reports_sent_at on public.reports (sent_at);

alter table public.profiles enable row level security;
alter table public.progress_events enable row level security;
alter table public.lesson_drafts enable row level security;
alter table public.reports enable row level security;

-- Adds one report. Returns 'saved', or 'busy' once the limits below are reached, so a flood can't fill the database.
create function public.submit_report(
  p_kind text, p_reason text, p_note text, p_about text, p_question text, p_question_id text, p_page text, p_device text
) returns text
language plpgsql set search_path = '' as $$
declare
  last_ten_minutes integer;
  last_day integer;
begin
  perform pg_advisory_xact_lock(20261223);
  select count(*) filter (where sent_at > now() - interval '10 minutes'), count(*)
    into last_ten_minutes, last_day
    from public.reports where sent_at > now() - interval '1 day';
  if last_ten_minutes >= 60 or last_day >= 500 then
    return 'busy';
  end if;
  insert into public.reports (kind, reason, note, about, question, question_id, page, device)
    values (p_kind, p_reason, coalesce(p_note, ''), p_about, p_question, p_question_id, p_page, coalesce(p_device, ''));
  return 'saved';
end;
$$;
revoke execute on function public.submit_report(text, text, text, text, text, text, text, text) from public;
