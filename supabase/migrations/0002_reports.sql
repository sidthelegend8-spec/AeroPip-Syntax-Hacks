-- Reports and feedback from learners, plus a heartbeat that keeps the free Supabase project awake.
-- Nobody can read or change these tables through the public API: row-level security is on and there are no
-- policies. The website can only call the two functions below. Read reports in the Supabase Table Editor.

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

create table public.heartbeat (
  id smallint primary key default 1 check (id = 1),
  last_run timestamptz not null default now(),
  runs bigint not null default 0
);
comment on table public.heartbeat is 'Updated a few times a day by /api/keep-awake so Supabase does not pause this project.';
insert into public.heartbeat default values;

alter table public.reports enable row level security;
alter table public.heartbeat enable row level security;
revoke all on public.reports, public.heartbeat from anon, authenticated;

-- Adds one report. Returns 'saved', or 'busy' once the limits below are reached, so a flood can't fill the database.
create function public.submit_report(
  p_kind text, p_reason text, p_note text, p_about text, p_question text, p_question_id text, p_page text, p_device text
) returns text
language plpgsql security definer set search_path = '' as $$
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

-- Records a heartbeat and deletes reports older than 12 months, as the Privacy Policy promises.
create function public.keep_awake() returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  seen timestamptz;
begin
  update public.heartbeat set last_run = now(), runs = runs + 1
    where id = 1 and last_run < now() - interval '1 minute';
  delete from public.reports where sent_at < now() - interval '12 months';
  select last_run into seen from public.heartbeat where id = 1;
  return seen;
end;
$$;

revoke execute on function public.submit_report(text, text, text, text, text, text, text, text) from public, authenticated;
revoke execute on function public.keep_awake() from public, authenticated;
grant execute on function public.submit_report(text, text, text, text, text, text, text, text) to anon;
grant execute on function public.keep_awake() to anon;
